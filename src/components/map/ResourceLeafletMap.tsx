import React, { useEffect } from 'react';
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Circle,
  Polyline,
  Popup,
  useMap,
} from 'react-leaflet';
import { DirectoryHospital } from '../../data/indianHospitals';
import {
  ActiveRoute,
  Ambulance,
  BloodDonor,
  Hospital,
  LiveHospital,
  Volunteer,
} from '../../types';

export type ResourceFilter = 'All' | 'Hospital' | 'Ambulance' | 'Donor' | 'Volunteer';

export interface RouteDestinationInput {
  id: string;
  name: string;
  address: string;
  phone?: string;
  lat: number;
  lng: number;
}

interface ResourceLeafletMapProps {
  hospitals: Hospital[];
  liveHospitals: LiveHospital[];
  directoryHospitals: DirectoryHospital[];
  userLocation: { lat: number; lng: number } | null;
  mapFocus: { lat: number; lng: number; zoom?: number } | null;
  activeRoute: ActiveRoute | null;
  radiusKm: number;
  ambulances: Ambulance[];
  donors: BloodDonor[];
  volunteers: Volunteer[];
  filter: ResourceFilter;
  searchQuery: string;
  onSelectDirections: (dest: RouteDestinationInput) => void;
}

const MapController: React.FC<{
  mapFocus: { lat: number; lng: number; zoom?: number } | null;
  activeRoute: ActiveRoute | null;
}> = ({ mapFocus, activeRoute }) => {
  const map = useMap();

  useEffect(() => {
    if (activeRoute && activeRoute.coordinates.length >= 2) {
      map.fitBounds(activeRoute.coordinates, { padding: [48, 48] });
      return;
    }
    if (mapFocus) {
      map.flyTo([mapFocus.lat, mapFocus.lng], mapFocus.zoom ?? 12, { duration: 1.0 });
    }
  }, [map, mapFocus, activeRoute]);

  return null;
};

export const ResourceLeafletMap: React.FC<ResourceLeafletMapProps> = ({
  hospitals,
  liveHospitals,
  directoryHospitals,
  userLocation,
  mapFocus,
  activeRoute,
  radiusKm,
  ambulances,
  donors,
  volunteers,
  filter,
  searchQuery,
  onSelectDirections,
}) => {
  const q = searchQuery.trim().toLowerCase();
  const matches = (text: string) => !q || text.toLowerCase().includes(q);

  const showHospitals = filter === 'All' || filter === 'Hospital';
  const showAmbulances = filter === 'All' || filter === 'Ambulance';
  const showDonors = filter === 'All' || filter === 'Donor';
  const showVolunteers = filter === 'All' || filter === 'Volunteer';

  const initialCenter: [number, number] = userLocation
    ? [userLocation.lat, userLocation.lng]
    : mapFocus
    ? [mapFocus.lat, mapFocus.lng]
    : [20.5937, 78.9629];

  const liveNames = new Set(liveHospitals.map((lh) => lh.name.toLowerCase()));

  return (
    <div className="h-[520px] w-full rounded-2xl overflow-hidden border border-navy-700/80 shadow-xl">
      <MapContainer
        center={initialCenter}
        zoom={userLocation ? 13 : 5}
        scrollWheelZoom={true}
        className="h-full w-full"
      >
        <MapController mapFocus={mapFocus} activeRoute={activeRoute} />

        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Active Driving Route Polyline */}
        {activeRoute && activeRoute.coordinates.length >= 2 && (
          <Polyline
            positions={activeRoute.coordinates}
            pathOptions={{
              color: '#2563EB',
              weight: 6,
              opacity: 0.9,
            }}
          />
        )}

        {/* User Live GPS Location */}
        {userLocation && (
          <>
            <Circle
              center={[userLocation.lat, userLocation.lng]}
              radius={radiusKm * 1000}
              pathOptions={{
                color: '#38BDF8',
                fillColor: '#38BDF8',
                fillOpacity: 0.06,
                weight: 1.5,
                dashArray: '6 6',
              }}
            />
            <CircleMarker
              center={[userLocation.lat, userLocation.lng]}
              radius={10}
              pathOptions={{ color: '#FFFFFF', fillColor: '#2563EB', fillOpacity: 1, weight: 3 }}
            >
              <Popup>
                <div className="text-slate-900 text-xs">
                  <p className="font-bold text-sm">Your Live GPS Location</p>
                  <p>
                    {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}
                  </p>
                  <p className="text-sky-700 font-semibold mt-0.5">
                    Scanning {radiusKm} km radius
                  </p>
                </div>
              </Popup>
            </CircleMarker>
          </>
        )}

        {/* Live Nearby Hospitals (OpenStreetMap / Merged) */}
        {showHospitals &&
          liveHospitals
            .filter((lh) => matches(`${lh.name} ${lh.address} ${lh.city || ''} ${lh.state || ''}`))
            .map((lh) => (
              <CircleMarker
                key={lh.id}
                center={[lh.lat, lh.lng]}
                radius={10}
                pathOptions={{ color: '#BAE6FD', fillColor: '#0284C7', fillOpacity: 0.95 }}
              >
                <Popup>
                  <div className="text-slate-900 text-xs space-y-1.5 max-w-[240px]">
                    <p className="font-bold text-sm">{lh.name}</p>
                    <p className="text-slate-600">{lh.address}</p>
                    <p className="font-semibold text-sky-700">
                      {lh.distanceKm} km away · {lh.source}
                    </p>
                    {lh.phone && <p>Phone: {lh.phone}</p>}
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          onSelectDirections({
                            id: lh.id,
                            name: lh.name,
                            address: lh.address,
                            phone: lh.phone,
                            lat: lh.lat,
                            lng: lh.lng,
                          })
                        }
                        className="px-2.5 py-1 rounded bg-blue-600 text-white font-semibold"
                      >
                        Show Route Here
                      </button>
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${lh.lat},${lh.lng}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2.5 py-1 rounded bg-slate-200 text-slate-900 font-semibold"
                      >
                        Google Maps
                      </a>
                    </div>
                  </div>
                </Popup>
              </CircleMarker>
            ))}

        {/* All-States Hospital Directory Markers */}
        {showHospitals &&
          directoryHospitals
            .filter(
              (dh) =>
                !liveNames.has(dh.name.toLowerCase()) &&
                matches(`${dh.name} ${dh.city} ${dh.state} ${dh.address} ${dh.facilities.join(' ')}`)
            )
            .map((dh) => (
              <CircleMarker
                key={dh.id}
                center={[dh.lat, dh.lng]}
                radius={9}
                pathOptions={{ color: '#7DD3FC', fillColor: '#0EA5E9', fillOpacity: 0.9 }}
              >
                <Popup>
                  <div className="text-slate-900 text-xs space-y-1.5 max-w-[240px]">
                    <p className="font-bold text-sm">{dh.name}</p>
                    <p className="text-slate-600">
                      {dh.city}, {dh.state}
                    </p>
                    <p className="text-slate-700">{dh.address}</p>
                    <p>Phone: {dh.phone}</p>
                    <p className="text-[11px] text-sky-700 font-medium">
                      {dh.facilities.join(' · ')}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          onSelectDirections({
                            id: dh.id,
                            name: dh.name,
                            address: dh.address,
                            phone: dh.phone,
                            lat: dh.lat,
                            lng: dh.lng,
                          })
                        }
                        className="px-2.5 py-1 rounded bg-blue-600 text-white font-semibold"
                      >
                        Show Route Here
                      </button>
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${dh.lat},${dh.lng}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2.5 py-1 rounded bg-slate-200 text-slate-900 font-semibold"
                      >
                        Google Maps
                      </a>
                    </div>
                  </div>
                </Popup>
              </CircleMarker>
            ))}

        {/* Network Capacity Hospitals */}
        {showHospitals &&
          hospitals
            .filter((h) => matches(`${h.name} ${h.location}`))
            .map((h) => (
              <CircleMarker
                key={h.id}
                center={[h.lat, h.lng]}
                radius={10}
                pathOptions={{ color: '#38BDF8', fillColor: '#0369A1', fillOpacity: 0.85 }}
              >
                <Popup>
                  <div className="text-slate-900 text-xs space-y-1.5">
                    <p className="font-bold text-sm">{h.name}</p>
                    <p className="text-slate-600">{h.location}</p>
                    <p>
                      Beds: <strong>{h.availableBeds}/{h.totalBeds}</strong> | ICU:{' '}
                      <strong>{h.icuAvailable}/{h.icuTotal}</strong>
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        onSelectDirections({
                          id: h.id,
                          name: h.name,
                          address: h.location,
                          phone: h.phone,
                          lat: h.lat,
                          lng: h.lng,
                        })
                      }
                      className="px-2.5 py-1 rounded bg-blue-600 text-white font-semibold"
                    >
                      Show Route Here
                    </button>
                  </div>
                </Popup>
              </CircleMarker>
            ))}

        {showAmbulances &&
          ambulances
            .filter((a) => matches(`${a.unitCode} ${a.location} ${a.type}`))
            .map((a) => (
              <CircleMarker
                key={a.id}
                center={[a.lat, a.lng]}
                radius={9}
                pathOptions={{ color: '#FCA5A5', fillColor: '#DC2626', fillOpacity: 0.95 }}
              >
                <Popup>
                  <div className="text-slate-900 text-xs space-y-1">
                    <p className="font-bold text-sm">{a.unitCode}</p>
                    <p>{a.type}</p>
                    <p className="text-slate-600">{a.location}</p>
                    <p>
                      Status: <strong>{a.status}</strong>
                      {a.etaMinutes ? ` (ETA ~${a.etaMinutes}m)` : ''}
                    </p>
                  </div>
                </Popup>
              </CircleMarker>
            ))}

        {showDonors &&
          donors
            .filter((d) => matches(`${d.name} ${d.location} ${d.bloodGroup}`))
            .map((d) => (
              <CircleMarker
                key={d.id}
                center={[d.lat, d.lng]}
                radius={8}
                pathOptions={{ color: '#FDE047', fillColor: '#E11D48', fillOpacity: 0.85 }}
              >
                <Popup>
                  <div className="text-slate-900 text-xs space-y-1">
                    <p className="font-bold text-sm">
                      {d.name} — {d.bloodGroup}
                    </p>
                    <p className="text-slate-600">{d.location}</p>
                    <p>Status: {d.available ? 'Available' : 'Unavailable'}</p>
                    <p className="text-[11px] text-rose-700">
                      Requires blood bank cross-match verification.
                    </p>
                  </div>
                </Popup>
              </CircleMarker>
            ))}

        {showVolunteers &&
          volunteers
            .filter((v) => matches(`${v.name} ${v.location} ${v.skills.join(' ')}`))
            .map((v) => (
              <CircleMarker
                key={v.id}
                center={[v.lat, v.lng]}
                radius={8}
                pathOptions={{ color: '#6EE7B7', fillColor: '#059669', fillOpacity: 0.9 }}
              >
                <Popup>
                  <div className="text-slate-900 text-xs space-y-1">
                    <p className="font-bold text-sm">{v.name}</p>
                    <p className="text-slate-600">{v.location}</p>
                    <p>Skills: {v.skills.join(', ')}</p>
                    <p>Task: {v.taskStatus}</p>
                  </div>
                </Popup>
              </CircleMarker>
            ))}
      </MapContainer>
    </div>
  );
};
