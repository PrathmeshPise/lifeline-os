import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
  Route,
  Search,
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { ALL_STATES_HOSPITALS, INDIAN_STATES } from '../data/indianHospitals';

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
    showDirectionsToHospital,
  } = useAppContext();

  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState<'All' | 'Available' | 'Limited' | 'Full'>('All');
  const [selectedState, setSelectedState] = useState<string>('All States');
  const [dirSearch, setDirSearch] = useState('');

  const filtered = hospitals.filter(
    (h) => statusFilter === 'All' || h.availabilityStatus === statusFilter
  );

  const filteredDirectory = ALL_STATES_HOSPITALS.filter((dh) => {
    const matchesState = selectedState === 'All States' || dh.state === selectedState;
    const q = dirSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      `${dh.name} ${dh.city} ${dh.state} ${dh.address} ${dh.facilities.join(' ')}`
        .toLowerCase()
        .includes(q);
    return matchesState && matchesSearch;
  });

  const handleDirections = async (dest: {
    id: string;
    name: string;
    address: string;
    phone?: string;
    lat: number;
    lng: number;
  }) => {
    await showDirectionsToHospital(dest);
    navigate('/map');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      {/* Real-Time Live Location Hospitals Section */}
      <section className="space-y-4">
        <div className="bg-navy-900 border border-sky-500/40 rounded-2xl p-6 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-sky-500/15 border border-sky-500/30 text-sky-300 text-[11px] font-semibold mb-2">
                <LocateFixed className="w-3.5 h-3.5" /> Live GPS + Multi-Source Hospital Discovery
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white">
                Nearby Live Hospitals & All-States Directory
              </h1>
              <p className="text-sm text-slate-400 mt-1">
                Detect your live GPS location to find hospitals around you, inspect details, and
                launch turn-by-turn route directions on the map.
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
              <strong>{liveHospitals.length}</strong> nearby hospitals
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

                    {lh.facilities && lh.facilities.length > 0 && (
                      <p className="text-[11px] text-slate-300">{lh.facilities.join(' · ')}</p>
                    )}

                    <p className="text-[11px] text-slate-400">
                      Coords: {lh.lat.toFixed(4)}, {lh.lng.toFixed(4)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-navy-700">
                    <button
                      type="button"
                      onClick={() =>
                        handleDirections({
                          id: lh.id,
                          name: lh.name,
                          address: lh.address,
                          phone: lh.phone,
                          lat: lh.lat,
                          lng: lh.lng,
                        })
                      }
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white"
                    >
                      <Route className="w-3.5 h-3.5" /> Route on Map
                    </button>
                    {lh.phone && (
                      <a
                        href={`tel:${lh.phone}`}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-navy-900 hover:bg-navy-700 border border-navy-600 text-xs font-semibold text-white"
                      >
                        <Phone className="w-3.5 h-3.5 text-emerald-400" />
                        Call
                      </a>
                    )}
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${lh.lat},${lh.lng}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl bg-navy-900 hover:bg-navy-700 border border-navy-600 text-xs font-semibold text-slate-200"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* All-States Regional Hospital Directory */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white">
              All-States Major Emergency Hospital Directory ({filteredDirectory.length})
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Browse verified trauma & emergency hospitals across Indian states with contact info and
              map directions.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={dirSearch}
                onChange={(e) => setDirSearch(e.target.value)}
                placeholder="Search city or hospital..."
                className="pl-9 pr-3 py-2 rounded-xl bg-navy-900 border border-navy-700 text-xs text-white placeholder-slate-500"
              />
            </div>

            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              aria-label="Select state"
              className="px-3 py-2 rounded-xl bg-navy-900 border border-navy-700 text-xs font-semibold text-white"
            >
              <option value="All States">All States ({INDIAN_STATES.length})</option>
              {INDIAN_STATES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredDirectory.map((dh) => (
            <div
              key={dh.id}
              className="bg-navy-900 border border-navy-700/80 rounded-2xl p-5 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-bold text-white">{dh.name}</h3>
                  <span className="px-2 py-0.5 rounded-full bg-navy-800 border border-navy-600 text-[10px] font-semibold text-sky-300 shrink-0">
                    {dh.state}
                  </span>
                </div>
                <p className="text-xs text-slate-300">{dh.address}</p>
                <p className="text-xs text-emerald-300 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5" /> {dh.phone}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {dh.facilities.map((f) => (
                    <span
                      key={f}
                      className="px-2 py-0.5 rounded-md bg-navy-800 border border-navy-700 text-[11px] text-slate-300"
                    >
                      {f}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-navy-800">
                <button
                  type="button"
                  onClick={() =>
                    handleDirections({
                      id: dh.id,
                      name: dh.name,
                      address: dh.address,
                      phone: dh.phone,
                      lat: dh.lat,
                      lng: dh.lng,
                    })
                  }
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white"
                >
                  <Route className="w-3.5 h-3.5" /> Directions on Map
                </button>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${dh.lat},${dh.lng}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-2 rounded-xl bg-navy-800 hover:bg-navy-700 border border-navy-600 text-xs font-semibold text-slate-200"
                >
                  Google Maps
                </a>
              </div>
            </div>
          ))}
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
