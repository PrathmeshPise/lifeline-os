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
    [out:json][timeout:15];
    (
      node["amenity"="hospital"](around:${radiusMeters},${lat},${lng});
      way["amenity"="hospital"](around:${radiusMeters},${lat},${lng});
      relation["amenity"="hospital"](around:${radiusMeters},${lat},${lng});
    );
    out center tags;
  `;

  const endpoints = [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter',
  ];

  let elements: OverpassElement[] = [];
  let lastErr: unknown;

  for (const endpoint of endpoints) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          'User-Agent': 'LifeLine-OS-Emergency-Coordination/1.0',
        },
        body: `data=${encodeURIComponent(query)}`,
      });
      if (!response.ok) throw new Error(`Overpass status ${response.status}`);
      const json = (await response.json()) as { elements?: OverpassElement[] };
      elements = json.elements || [];
      lastErr = null;
      break;
    } catch (err) {
      lastErr = err;
    }
  }

  if (lastErr) {
    console.error('Nearby hospitals lookup failed:', lastErr);
    res.status(502).json({
      error: 'Unable to fetch live hospital data from OpenStreetMap right now. Please try again.',
    });
    return;
  }

  const seenNames = new Set<string>();
  const hospitals = elements
    .map((el) => {
      const hLat = el.lat ?? el.center?.lat;
      const hLng = el.lon ?? el.center?.lon;
      const tags = el.tags || {};
      const name = (tags.name || tags['name:en'] || '').trim();
      if (!hLat || !hLng || !name) return null;

      const dedupeKey = `${name.toLowerCase()}-${hLat.toFixed(3)}-${hLng.toFixed(3)}`;
      if (seenNames.has(dedupeKey)) return null;
      seenNames.add(dedupeKey);

      const addressParts = [
        tags['addr:housenumber'],
        tags['addr:street'],
        tags['addr:suburb'] || tags['addr:neighbourhood'],
        tags['addr:city'] || tags['addr:town'] || tags['addr:district'],
      ].filter(Boolean);

      return {
        id: `osm-${el.type}-${el.id}`,
        name,
        address:
          addressParts.length > 0
            ? addressParts.join(', ')
            : tags['addr:full'] || 'Address listed on OpenStreetMap',
        lat: hLat,
        lng: hLng,
        distanceKm: Number(haversineKm(lat, lng, hLat, hLng).toFixed(2)),
        phone: tags.phone || tags['contact:phone'] || undefined,
        emergencyCapable: tags.emergency || undefined,
        website: tags.website || tags['contact:website'] || undefined,
        source: 'OpenStreetMap Live' as const,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, 40);

  res.json({
    center: { lat, lng },
    radiusKm,
    count: hospitals.length,
    hospitals,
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
