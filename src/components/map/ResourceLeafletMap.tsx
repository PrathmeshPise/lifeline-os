import React, { useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Circle, Popup, useMap } from 'react-leaflet';
import { Ambulance, BloodDonor, Hospital, LiveHospital, Volunteer } from '../../types';

export type ResourceFilter = 'All' | 'Hospital' | 'Ambulance' | 'Donor' | 'Volunteer';

interface ResourceLeafletMapProps {
  hospitals: Hospital[];
  liveHospitals: LiveHospital[];
  userLocation: { lat: number; lng: number } | null;
  radiusKm: number;
  ambulances: Ambulance[];
  donors: BloodDonor[];
  volunteers: Volunteer[];
  filter: ResourceFilter;
  searchQuery: string;
}

const RecenterOnLocation: React.FC<{ userLocation: { lat: number; lng: number } | null }> = ({
  userLocation,
}) => {
  const map = useMap();

  useEffect(() => {
    if (userLocation) {
      map.flyTo([userLocation.lat, userLocation.lng], 13, { duration: 1.2 });
    }
  }, [map, userLocation]);

  return null;
};

export const ResourceLeafletMap: React.FC<ResourceLeafletMapProps> = ({
  hospitals,
  liveHospitals,
  userLocation,
  radiusKm,
  ambulances,
  donors,
  volunteers,
  filter,
  searchQuery,
}) => {
  const q = searchQuery.trim().toLowerCase();
  const matches = (text: string) => !q || text.toLowerCase().includes(q);

  const showHospitals = filter === 'All' || filter === 'Hospital';
  const showAmbulances = filter === 'All' || filter === 'Ambulance';
  const showDonors = filter === 'All' || filter === 'Donor';
  const showVolunteers = filter === 'All' || filter === 'Volunteer';

  const initialCenter: [number, number] = userLocation
    ? [userLocation.lat, userLocation.lng]
    : [19.076, 72.8777];

  return (
    <div className="h-[500px] w-full rounded-2xl overflow-hidden border border-navy-700/80 shadow-xl">
      <MapContainer
        center={initialCenter}
        zoom={userLocation ? 13 : 12}
        scrollWheelZoom={true}
        className="h-full w-full"
      >
        <RecenterOnLocation userLocation={userLocation} />

        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {userLocation && (
          <>
            <Circle
              center={[userLocation.lat, userLocation.lng]}
              radius={radiusKm * 1000}
              pathOptions={{
                color: '#38BDF8',
                fillColor: '#38BDF8',
                fillOpacity: 0.07,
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

        {/* Real OpenStreetMap Hospitals near user's live location */}
        {showHospitals &&
          liveHospitals
            .filter((lh) => matches(`${lh.name} ${lh.address}`))
            .map((lh) => (
              <CircleMarker
                key={lh.id}
                center={[lh.lat, lh.lng]}
                radius={10}
                pathOptions={{ color: '#BAE6FD', fillColor: '#0284C7', fillOpacity: 0.95 }}
              >
                <Popup>
                  <div className="text-slate-900 text-xs space-y-1 max-w-[220px]">
                    <p className="font-bold text-sm">{lh.name}</p>
                    <p className="text-slate-600">{lh.address}</p>
                    <p className="font-semibold text-sky-700">{lh.distanceKm} km away (Live OSM)</p>
                    {lh.phone && <p>Phone: {lh.phone}</p>}
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${lh.lat},${lh.lng}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-block text-blue-600 underline font-semibold pt-1"
                    >
                      Open Directions →
                    </a>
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
                radius={11}
                pathOptions={{ color: '#38BDF8', fillColor: '#0369A1', fillOpacity: 0.85 }}
              >
                <Popup>
                  <div className="text-slate-900 text-xs space-y-1">
                    <p className="font-bold text-sm">{h.name}</p>
                    <p className="text-slate-600">{h.location}</p>
                    <p>
                      Beds: <strong>{h.availableBeds}/{h.totalBeds}</strong> | ICU:{' '}
                      <strong>{h.icuAvailable}/{h.icuTotal}</strong>
                    </p>
                    <p className="text-[11px] font-semibold text-sky-700">
                      Status: {h.availabilityStatus}
                    </p>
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
