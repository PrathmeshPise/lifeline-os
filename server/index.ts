import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { classifyEmergencyWithGemini } from './geminiClassifier.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3001;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '../dist');

app.use(cors());
app.use(express.json({ limit: '1mb' }));

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

app.get('/api/health', (_req, res) => {
  const hasGeminiKey = Boolean(
    process.env.GEMINI_API_KEY &&
      process.env.GEMINI_API_KEY.trim() !== '' &&
      process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here'
  );
  res.json({
    status: 'ok',
    service: 'LifeLine OS API Proxy',
    geminiConfigured: hasGeminiKey,
  });
});

app.post('/api/classify', async (req, res) => {
  const { description, location, bloodGroup } = req.body as {
    description?: string;
    location?: string;
    bloodGroup?: string;
  };

  if (!description || typeof description !== 'string' || description.trim().length < 5) {
    res.status(400).json({
      error: 'Please provide an emergency description of at least 5 characters.',
    });
    return;
  }

  const result = await classifyEmergencyWithGemini(description, location, bloodGroup);
  res.json(result);
});

interface OverpassElement {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

interface NominatimItem {
  osm_type: string;
  osm_id: number;
  lat: string;
  lon: string;
  name?: string;
  display_name?: string;
  address?: Record<string, string>;
  extratags?: Record<string, string>;
}

app.get('/api/nearby-hospitals', async (req, res) => {
  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);
  const radiusKm = Math.min(30, Math.max(1, Number(req.query.radiusKm) || 10));

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    res.status(400).json({ error: 'Valid lat and lng query parameters are required.' });
    return;
  }

  const radiusMeters = Math.round(radiusKm * 1000);
  const query = `
    [out:json][timeout:10];
    (
      node["amenity"~"hospital|clinic"](around:${radiusMeters},${lat},${lng});
      way["amenity"="hospital"](around:${radiusMeters},${lat},${lng});
    );
    out center tags;
  `;

  const overpassMirrors = [
    'https://overpass-api.de/api/interpreter',
    'https://lz4.overpass-api.de/api/interpreter',
    'https://z.overpass-api.de/api/interpreter',
    'https://overpass.private.coffee/api/interpreter',
  ];

  const collected: {
    id: string;
    name: string;
    address: string;
    city?: string;
    state?: string;
    lat: number;
    lng: number;
    distanceKm: number;
    phone?: string;
    emergencyCapable?: string;
    website?: string;
    source: 'OpenStreetMap Live';
  }[] = [];
  const seen = new Set<string>();

  for (const endpoint of overpassMirrors) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 7000);
      const response = await fetch(endpoint, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          'User-Agent': 'LifeLine-OS-Emergency-Coordination/1.0',
        },
        body: `data=${encodeURIComponent(query)}`,
      });
      clearTimeout(timer);
      if (!response.ok) continue;

      const json = (await response.json()) as { elements?: OverpassElement[] };
      const elements = json.elements || [];
      for (const el of elements) {
        const hLat = el.lat ?? el.center?.lat;
        const hLng = el.lon ?? el.center?.lon;
        const tags = el.tags || {};
        const name = (tags.name || tags['name:en'] || '').trim();
        if (!hLat || !hLng || !name) continue;

        const key = `${name.toLowerCase()}-${hLat.toFixed(3)}-${hLng.toFixed(3)}`;
        if (seen.has(key)) continue;
        seen.add(key);

        const addressParts = [
          tags['addr:housenumber'],
          tags['addr:street'],
          tags['addr:suburb'] || tags['addr:neighbourhood'],
          tags['addr:city'] || tags['addr:town'] || tags['addr:district'],
          tags['addr:state'],
        ].filter(Boolean);

        collected.push({
          id: `osm-${el.type}-${el.id}`,
          name,
          address:
            addressParts.length > 0
              ? addressParts.join(', ')
              : tags['addr:full'] || 'Listed on OpenStreetMap',
          city: tags['addr:city'] || tags['addr:town'] || tags['addr:district'],
          state: tags['addr:state'],
          lat: hLat,
          lng: hLng,
          distanceKm: Number(haversineKm(lat, lng, hLat, hLng).toFixed(2)),
          phone: tags.phone || tags['contact:phone'] || undefined,
          emergencyCapable: tags.emergency || undefined,
          website: tags.website || tags['contact:website'] || undefined,
          source: 'OpenStreetMap Live',
        });
      }
      if (collected.length > 0) break;
    } catch {
      // Try next mirror
    }
  }

  // Fallback to Nominatim if Overpass mirrors were rate-limited or empty
  if (collected.length === 0) {
    try {
      const latDelta = radiusKm / 111;
      const lngDelta = radiusKm / (111 * Math.cos((lat * Math.PI) / 180));
      const viewbox = `${lng - lngDelta},${lat - latDelta},${lng + lngDelta},${lat + latDelta}`;
      const nomUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
        '[hospital]'
      )}&viewbox=${viewbox}&bounded=1&format=jsonv2&addressdetails=1&extratags=1&limit=35`;

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 7000);
      const nomRes = await fetch(nomUrl, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'LifeLine-OS-Emergency-Coordination/1.0',
          'Accept-Language': 'en',
        },
      });
      clearTimeout(timer);

      if (nomRes.ok) {
        const items = (await nomRes.json()) as NominatimItem[];
        for (const item of items) {
          const hLat = Number(item.lat);
          const hLng = Number(item.lon);
          const name = (item.name || item.display_name?.split(',')[0] || '').trim();
          if (!Number.isFinite(hLat) || !Number.isFinite(hLng) || !name) continue;

          const dist = haversineKm(lat, lng, hLat, hLng);
          if (dist > radiusKm) continue;

          const key = `${name.toLowerCase()}-${hLat.toFixed(3)}-${hLng.toFixed(3)}`;
          if (seen.has(key)) continue;
          seen.add(key);

          collected.push({
            id: `nom-${item.osm_type}-${item.osm_id}`,
            name,
            address: item.display_name || 'Listed on OpenStreetMap',
            city: item.address?.city || item.address?.town || item.address?.county,
            state: item.address?.state,
            lat: hLat,
            lng: hLng,
            distanceKm: Number(dist.toFixed(2)),
            phone: item.extratags?.phone || item.extratags?.['contact:phone'],
            emergencyCapable: item.extratags?.emergency,
            website: item.extratags?.website || item.extratags?.['contact:website'],
            source: 'OpenStreetMap Live',
          });
        }
      }
    } catch {
      // Browser fallback + regional directory will handle it cleanly
    }
  }

  collected.sort((a, b) => a.distanceKm - b.distanceKm);

  res.json({
    center: { lat, lng },
    radiusKm,
    count: collected.length,
    hospitals: collected.slice(0, 40),
  });
});

// Serve built React app in production (e.g., when hosted on Render/Railway for a fixed URL)
if (fs.existsSync(path.join(distDir, 'index.html'))) {
  app.use(express.static(distDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`[LifeLine OS API] Server running on http://localhost:${PORT}`);
});
