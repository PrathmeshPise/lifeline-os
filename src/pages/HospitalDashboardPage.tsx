import React, { useState } from 'react';
import {
  Building2,
  BedDouble,
  HeartPulse,
  Clock,
  Phone,
  RefreshCw,
  Navigation,
  LocateFixed,
  Loader2,
  ExternalLink,
  MapPin,
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export const HospitalDashboardPage: React.FC = () => {
  const {
    hospitals,
    updateHospitalBeds,
    userLocation,
    liveHospitals,
    liveLoading,
    liveError,
    liveRadiusKm,
    detectNearbyHospitals,
  } = useAppContext();
  const [statusFilter, setStatusFilter] = useState<'All' | 'Available' | 'Limited' | 'Full'>('All');

  const filtered = hospitals.filter(
    (h) => statusFilter === 'All' || h.availabilityStatus === statusFilter
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      {/* Real-Time Live Location Hospitals Section */}
      <section className="space-y-4">
        <div className="bg-navy-900 border border-sky-500/40 rounded-2xl p-6 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-sky-500/15 border border-sky-500/30 text-sky-300 text-[11px] font-semibold mb-2">
                <LocateFixed className="w-3.5 h-3.5" /> Live GPS + OpenStreetMap Discovery
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white">
                Nearby Real-Time Hospitals & Capacity Dashboard
              </h1>
              <p className="text-sm text-slate-400 mt-1">
                Detect your current GPS location to list all real hospitals around you, sorted by
                distance.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <select
                value={liveRadiusKm}
                onChange={(e) => detectNearbyHospitals(Number(e.target.value))}
                aria-label="Search radius in kilometers"
                className="px-3 py-2.5 rounded-xl bg-navy-800 border border-navy-600 text-xs font-semibold text-white"
              >
                <option value={5}>Within 5 km</option>
                <option value={10}>Within 10 km</option>
                <option value={20}>Within 20 km</option>
              </select>

              <button
                type="button"
                onClick={() => detectNearbyHospitals(liveRadiusKm)}
                disabled={liveLoading}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emergency-600 hover:bg-emergency-500 text-white text-xs font-semibold shadow-lg shadow-red-600/25 transition-all disabled:opacity-60"
              >
                {liveLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Navigation className="w-4 h-4" />
                )}
                {liveLoading ? 'Scanning Nearby Hospitals...' : 'Find Live Hospitals Near Me'}
              </button>
            </div>
          </div>

          {userLocation && (
            <p className="text-xs text-emerald-300 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" />
              Live GPS locked: {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)} — showing{' '}
              <strong>{liveHospitals.length}</strong> hospitals within {liveRadiusKm} km
            </p>
          )}

          {liveError && (
            <div className="p-3 rounded-xl bg-emergency-600/15 border border-emergency-500/40 text-xs text-emergency-300">
              {liveError}
            </div>
          )}

          {liveHospitals.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
              {liveHospitals.map((lh) => (
                <div
                  key={lh.id}
                  className="bg-navy-800/80 border border-navy-600/80 rounded-2xl p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold text-white leading-snug">{lh.name}</h3>
                      <span className="px-2 py-0.5 rounded-full bg-sky-500/20 border border-sky-500/40 text-sky-300 text-[11px] font-bold shrink-0">
                        {lh.distanceKm} km
                      </span>
                    </div>

                    <p className="text-xs text-slate-300">{lh.address}</p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-semibold">
                        {lh.source}
                      </span>
                      {lh.emergencyCapable === 'yes' && (
                        <span className="px-2 py-0.5 rounded-md bg-emergency-600/20 border border-emergency-500/40 text-emergency-300 text-[10px] font-semibold">
                          24/7 Emergency
                        </span>
                      )}
                    </div>

                    <p className="text-[11px] text-slate-400">
                      Live bed/ICU count not publicly broadcast — call hospital directly to confirm
                      intake.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-navy-700">
                    {lh.phone && (
                      <a
                        href={`tel:${lh.phone}`}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-navy-900 hover:bg-navy-700 border border-navy-600 text-xs font-semibold text-white"
                      >
                        <Phone className="w-3.5 h-3.5 text-emerald-400" />
                        Call
                      </a>
                    )}
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${lh.lat},${lh.lng}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white"
                    >
                      Directions <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Network Capacity Monitoring Section */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white">
              Network Hospital Bed & ICU Capacity Monitor
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Manage live bed & ICU counts for participating network hospitals.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['All', 'Available', 'Limited', 'Full'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                  statusFilter === status
                    ? 'bg-sky-500 text-white'
                    : 'bg-navy-900 border border-navy-700 text-slate-300 hover:bg-navy-800'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((hosp) => {
            const bedPct = Math.round((hosp.availableBeds / hosp.totalBeds) * 100);
            const icuPct = Math.round((hosp.icuAvailable / hosp.icuTotal) * 100);

            const statusStyles = {
              Available: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
              Limited: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
              Full: 'bg-emergency-600/20 text-emergency-300 border-emergency-500/40',
            }[hosp.availabilityStatus];

            return (
              <div
                key={hosp.id}
                className="bg-navy-900 border border-navy-700/80 rounded-2xl p-6 space-y-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 rounded-xl bg-sky-500/15 border border-sky-500/30 text-sky-400">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white">{hosp.name}</h3>
                      <p className="text-xs text-slate-400 mt-0.5">{hosp.location}</p>
                      <p className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                        <Phone className="w-3 h-3 text-sky-400" /> {hosp.phone}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold border shrink-0 ${statusStyles}`}
                  >
                    {hosp.availabilityStatus}
                  </span>
                </div>

                {/* Beds & ICU Bars */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-navy-800/70 border border-navy-700 rounded-xl p-3.5 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-300 flex items-center gap-1.5">
                        <BedDouble className="w-4 h-4 text-sky-400" /> Available Beds
                      </span>
                      <span className="font-bold text-white">
                        {hosp.availableBeds} / {hosp.totalBeds}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-navy-950 overflow-hidden">
                      <div
                        className="h-full bg-sky-500 rounded-full transition-all"
                        style={{ width: `${bedPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="bg-navy-800/70 border border-navy-700 rounded-xl p-3.5 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-300 flex items-center gap-1.5">
                        <HeartPulse className="w-4 h-4 text-emergency-400" /> ICU Capacity
                      </span>
                      <span className="font-bold text-white">
                        {hosp.icuAvailable} / {hosp.icuTotal}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-navy-950 overflow-hidden">
                      <div
                        className="h-full bg-emergency-500 rounded-full transition-all"
                        style={{ width: `${icuPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Emergency Facilities */}
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-2">
                    Emergency Facilities
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {hosp.facilities.map((fac) => (
                      <span
                        key={fac}
                        className="px-2.5 py-1 rounded-lg bg-navy-800 border border-navy-600 text-xs text-slate-200"
                      >
                        {fac}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Footer & Quick Capacity Controls */}
                <div className="pt-3 border-t border-navy-800 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-slate-400 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" /> Last updated: {hosp.lastUpdated}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateHospitalBeds(hosp.id, hosp.availableBeds + 1, hosp.icuAvailable)
                      }
                      className="px-2.5 py-1 rounded-lg bg-navy-800 hover:bg-navy-700 border border-navy-600 text-xs text-emerald-300 font-medium"
                    >
                      +1 Bed
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateHospitalBeds(hosp.id, hosp.availableBeds - 1, hosp.icuAvailable)
                      }
                      className="px-2.5 py-1 rounded-lg bg-navy-800 hover:bg-navy-700 border border-navy-600 text-xs text-amber-300 font-medium"
                    >
                      -1 Bed
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateHospitalBeds(hosp.id, hosp.availableBeds, hosp.icuAvailable + 1)
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-navy-800 hover:bg-navy-700 border border-navy-600 text-xs text-sky-300 font-medium"
                    >
                      <RefreshCw className="w-3 h-3" /> +1 ICU
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
