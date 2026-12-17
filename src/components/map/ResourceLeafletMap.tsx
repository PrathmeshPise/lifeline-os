import React from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import { Ambulance, BloodDonor, Hospital, Volunteer } from '../../types';

export type ResourceFilter = 'All' | 'Hospital' | 'Ambulance' | 'Donor' | 'Volunteer';

interface ResourceLeafletMapProps {
  hospitals: Hospital[];
  ambulances: Ambulance[];
  donors: BloodDonor[];
  volunteers: Volunteer[];
  filter: ResourceFilter;
  searchQuery: string;
}

export const ResourceLeafletMap: React.FC<ResourceLeafletMapProps> = ({
  hospitals,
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

  return (
    <div className="h-[480px] w-full rounded-2xl overflow-hidden border border-navy-700/80 shadow-xl">
      <MapContainer
        center={[19.076, 72.8777]}
        zoom={12}
        scrollWheelZoom={true}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {showHospitals &&
          hospitals
            .filter((h) => matches(`${h.name} ${h.location}`))
            .map((h) => (
              <CircleMarker
                key={h.id}
                center={[h.lat, h.lng]}
                radius={11}
                pathOptions={{ color: '#38BDF8', fillColor: '#0284C7', fillOpacity: 0.9 }}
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
                      Status: {h.availabilityStatus} (Simulated Location)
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
                    <p className="text-slate-600">{d.location} (Simulated)</p>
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
                    <p className="text-slate-600">{v.location} (Simulated)</p>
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
