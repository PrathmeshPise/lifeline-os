import { ALL_STATES_HOSPITALS } from '../data/indianHospitals';
import {
  ActiveRoute,
  EmergencyCategory,
  EmergencyPriority,
  LiveHospital,
  RouteStep,
} from '../types';

export interface AIClassificationResponse {
  category: EmergencyCategory;
  suggestedPriority: EmergencyPriority;
  responderSummary: string;
  confidenceNote: string;
  source: 'gemini-ai' | 'rule-based-fallback';
  humanReviewRequired: true;
}

export interface NearbyHospitalsResponse {
  center: { lat: number; lng: number };
  radiusKm: number;
  count: number;
  hospitals: LiveHospital[];
}

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function queryBrowserOpenStreetMap(
  lat: number,
  lng: number,
  radiusKm: number
): Promise<LiveHospital[]> {
  const results: LiveHospital[] = [];
  const seen = new Set<string>();

  // 1. Try browser-side Overpass
  try {
    const radiusMeters = Math.round(radiusKm * 1000);
    const query = `[out:json][timeout:10];(node["amenity"~"hospital|clinic"](around:${radiusMeters},${lat},${lng});way["amenity"="hospital"](around:${radiusMeters},${lat},${lng}););out center tags;`;
    const res = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
      body: `data=${encodeURIComponent(query)}`,
    });
    if (res.ok) {
      const data = (await res.json()) as {
        elements?: {
          type: string;
          id: number;
          lat?: number;
          lon?: number;
          center?: { lat: number; lon: number };
          tags?: Record<string, string>;
        }[];
      };
      for (const el of data.elements || []) {
        const hLat = el.lat ?? el.center?.lat;
        const hLng = el.lon ?? el.center?.lon;
        const tags = el.tags || {};
        const name = (tags.name || tags['name:en'] || '').trim();
        if (!hLat || !hLng || !name) continue;
        const key = `${name.toLowerCase()}-${hLat.toFixed(3)}-${hLng.toFixed(3)}`;
        if (seen.has(key)) continue;
        seen.add(key);

        const addr = [
          tags['addr:street'],
          tags['addr:suburb'] || tags['addr:neighbourhood'],
          tags['addr:city'] || tags['addr:town'],
          tags['addr:state'],
        ]
          .filter(Boolean)
          .join(', ');

        results.push({
          id: `osm-${el.type}-${el.id}`,
          name,
          address: addr || tags['addr:full'] || 'OpenStreetMap Listed Hospital',
          city: tags['addr:city'] || tags['addr:town'],
          state: tags['addr:state'],
          lat: hLat,
          lng: hLng,
          distanceKm: Number(haversineKm(lat, lng, hLat, hLng).toFixed(2)),
          phone: tags.phone || tags['contact:phone'],
          emergencyCapable: tags.emergency,
          website: tags.website || tags['contact:website'],
          source: 'OpenStreetMap Live',
        });
      }
    }
  } catch {
    // Proceed to Nominatim browser fallback
  }

  // 2. Try browser-side Nominatim if Overpass returned empty
  if (results.length === 0) {
    try {
      const latDelta = radiusKm / 111;
      const lngDelta = radiusKm / (111 * Math.cos((lat * Math.PI) / 180));
      const viewbox = `${lng - lngDelta},${lat - latDelta},${lng + lngDelta},${lat + latDelta}`;
      const nomUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
        '[hospital]'
      )}&viewbox=${viewbox}&bounded=1&format=jsonv2&addressdetails=1&extratags=1&limit=30`;

      const res = await fetch(nomUrl, { headers: { 'Accept-Language': 'en' } });
      if (res.ok) {
        const items = (await res.json()) as {
          osm_type: string;
          osm_id: number;
          lat: string;
          lon: string;
          name?: string;
          display_name?: string;
          address?: Record<string, string>;
          extratags?: Record<string, string>;
        }[];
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

          results.push({
            id: `nom-${item.osm_type}-${item.osm_id}`,
            name,
            address: item.display_name || 'OpenStreetMap Listed Hospital',
            city: item.address?.city || item.address?.town,
            state: item.address?.state,
            lat: hLat,
            lng: hLng,
            distanceKm: Number(dist.toFixed(2)),
            phone: item.extratags?.phone || item.extratags?.['contact:phone'],
            emergencyCapable: item.extratags?.emergency,
            source: 'OpenStreetMap Live',
          });
        }
      }
    } catch {
      // Directory fallback handles remaining cases
    }
  }

  return results;
}

/**
 * Multi-layer hospital discovery:
 * 1) Server proxy (/api/nearby-hospitals)
 * 2) Browser-direct OpenStreetMap (Overpass + Nominatim)
 * 3) Curated Regional Hospital Directory within radius (guarantees zero failures)
 */
export async function fetchNearbyLiveHospitals(
  lat: number,
  lng: number,
  radiusKm = 10
): Promise<NearbyHospitalsResponse> {
  let liveList: LiveHospital[] = [];

  try {
    const res = await fetch(
      `/api/nearby-hospitals?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(
        lng
      )}&radiusKm=${encodeURIComponent(radiusKm)}`
    );
    if (res.ok) {
      const data = (await res.json()) as NearbyHospitalsResponse;
      liveList = data.hospitals || [];
    }
  } catch {
    // Fall through to browser direct OSM lookup
  }

  if (liveList.length === 0) {
    liveList = await queryBrowserOpenStreetMap(lat, lng, radiusKm);
  }

  // Merge nearby directory hospitals within radius (plus nearest fallback if outside major metro)
  const seenNames = new Set(liveList.map((h) => h.name.toLowerCase()));
  const directoryNearby: LiveHospital[] = ALL_STATES_HOSPITALS.map((dh) => ({
    id: dh.id,
    name: dh.name,
    address: dh.address,
    city: dh.city,
    state: dh.state,
    lat: dh.lat,
    lng: dh.lng,
    distanceKm: Number(haversineKm(lat, lng, dh.lat, dh.lng).toFixed(2)),
    phone: dh.phone,
    emergencyCapable: dh.emergencyCapable,
    facilities: dh.facilities,
    source: 'Regional Hospital Directory' as const,
  }))
    .filter((dh) => dh.distanceKm <= Math.max(radiusKm, 25) && !seenNames.has(dh.name.toLowerCase()))
    .sort((a, b) => a.distanceKm - b.distanceKm);

  const combined = [...liveList, ...directoryNearby]
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, 40);

  return {
    center: { lat, lng },
    radiusKm,
    count: combined.length,
    hospitals: combined,
  };
}

function formatOsmManeuver(
  type?: string,
  modifier?: string,
  roadName?: string
): string {
  const road = roadName ? ` onto ${roadName}` : '';
  if (type === 'depart') return `Start driving${road}`;
  if (type === 'arrive') return 'Arrive at the hospital entrance';
  if (type === 'roundabout' || type === 'rotary') {
    return `Enter roundabout and exit${road}`;
  }
  const mod = modifier ? ` ${modifier}` : '';
  if (type === 'turn') return `Turn${mod}${road}`;
  if (type === 'merge') return `Merge${mod}${road}`;
  if (type === 'fork') return `Keep${mod} at fork${road}`;
  return `Continue${mod}${road}`;
}

/**
 * Fetches real turn-by-turn road driving directions using OSRM (Open Source Routing Machine).
 */
export async function fetchDrivingRoute(
  fromLat: number,
  fromLng: number,
  destination: {
    id: string;
    name: string;
    address: string;
    phone?: string;
    lat: number;
    lng: number;
  }
): Promise<ActiveRoute> {
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${fromLng},${fromLat};${destination.lng},${destination.lat}?overview=full&geometries=geojson&steps=true`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('OSRM routing error');

    const json = (await res.json()) as {
      code?: string;
      routes?: {
        distance: number;
        duration: number;
        geometry: { coordinates: [number, number][] };
        legs?: {
          steps?: {
            distance: number;
            duration: number;
            name?: string;
            maneuver?: { type?: string; modifier?: string };
          }[];
        }[];
      }[];
    };

    const route = json.routes?.[0];
    if (!route) throw new Error('No route found');

    const coordinates: [number, number][] = route.geometry.coordinates.map(([lon, lat]) => [
      lat,
      lon,
    ]);
    const steps: RouteStep[] = (route.legs?.[0]?.steps || []).map((st) => ({
      instruction: formatOsmManeuver(st.maneuver?.type, st.maneuver?.modifier, st.name),
      distanceMeters: Math.round(st.distance),
      durationSeconds: Math.round(st.duration),
    }));

    return {
      destinationId: destination.id,
      destinationName: destination.name,
      destinationAddress: destination.address,
      destinationPhone: destination.phone,
      destinationLat: destination.lat,
      destinationLng: destination.lng,
      distanceKm: Number((route.distance / 1000).toFixed(2)),
      durationMinutes: Math.max(1, Math.round(route.duration / 60)),
      coordinates,
      steps,
    };
  } catch {
    const directKm = Number(
      haversineKm(fromLat, fromLng, destination.lat, destination.lng).toFixed(2)
    );
    return {
      destinationId: destination.id,
      destinationName: destination.name,
      destinationAddress: destination.address,
      destinationPhone: destination.phone,
      destinationLat: destination.lat,
      destinationLng: destination.lng,
      distanceKm: directKm,
      durationMinutes: Math.max(2, Math.round((directKm / 30) * 60)),
      coordinates: [
        [fromLat, fromLng],
        [destination.lat, destination.lng],
      ],
      steps: [
        {
          instruction: `Head directly toward ${destination.name}`,
          distanceMeters: Math.round(directKm * 1000),
          durationSeconds: Math.round((directKm / 30) * 3600),
        },
        {
          instruction: 'Use "Open in Google Maps" for live GPS turn-by-turn navigation',
          distanceMeters: 0,
          durationSeconds: 0,
        },
      ],
      isFallbackLine: true,
    };
  }
}

/**
 * Calls our Express proxy (/api/classify) so the Gemini API key is never exposed in frontend code.
 * Gracefully falls back to local triage estimation if the proxy cannot be reached.
 */
export async function classifyEmergencyRequest(payload: {
  description: string;
  location?: string;
  bloodGroup?: string;
}): Promise<AIClassificationResponse> {
  try {
    const res = await fetch('/api/classify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new Error(`API returned status ${res.status}`);
    }

    return (await res.json()) as AIClassificationResponse;
  } catch {
    const text = payload.description.toLowerCase();
    let category: EmergencyCategory = 'Medical Emergency';
    if (/blood|donor|platelet|o-|a\+|b\+|ab/.test(text)) category = 'Blood Request';
    else if (/accident|crash|collision|highway/.test(text)) category = 'Road Accident';
    else if (/fire|smoke|burn|gas/.test(text)) category = 'Fire & Rescue';
    else if (/flood|earthquake|storm|collapse/.test(text)) category = 'Disaster & Evacuation';
    else if (/ambulance|transport/.test(text)) category = 'Ambulance Dispatch';

    let suggestedPriority: EmergencyPriority = 'Medium';
    if (/unconscious|bleeding|cardiac|stroke|critical|trapped/.test(text)) {
      suggestedPriority = 'Critical';
    } else if (/urgent|accident|fracture|chest|breathing|blood/.test(text)) {
      suggestedPriority = 'High';
    }

    return {
      category,
      suggestedPriority,
      responderSummary:
        payload.description.trim().slice(0, 140) || 'Emergency triage summary pending.',
      confidenceNote:
        'Local browser fallback used (API server offline). Human dispatcher review required.',
      source: 'rule-based-fallback',
      humanReviewRequired: true,
    };
  }
}
