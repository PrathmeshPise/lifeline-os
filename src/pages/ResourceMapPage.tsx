import React, { useState } from 'react';
import {
  Search,
  MapPin,
  Navigation,
  Loader2,
  Phone,
  ExternalLink,
  Route,
  X,
  Clock,
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { ALL_STATES_HOSPITALS, INDIAN_STATES } from '../data/indianHospitals';
import { ResourceFilter, ResourceLeafletMap } from '../components/map/ResourceLeafletMap';

const FILTERS: ResourceFilter[] = ['All', 'Hospital', 'Ambulance', 'Donor', 'Volunteer'];

export const ResourceMapPage: React.FC = () => {
  const {
    hospitals,
    liveHospitals,
    userLocation,
    liveLoading,
    liveRadiusKm,
    detectNearbyHospitals,
    activeRoute,
    routeLoading,
    showDirectionsToHospital,
    clearActiveRoute,
    mapFocus,
    setMapFocus,
    ambulances,
    donors,
    volunteers,
  } = useAppContext();

  const [filter, setFilter] = useState<ResourceFilter>('All');
  const [selectedState, setSelectedState] = useState<string>('All States');
  const [searchQuery, setSearchQuery] = useState('');

  const stateDirectoryHospitals = ALL_STATES_HOSPITALS.filter((dh) => {
    const matchesState = selectedState === 'All States' || dh.state === selectedState;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      `${dh.name} ${dh.city} ${dh.state} ${dh.address} ${dh.facilities.join(' ')}`
        .toLowerCase()
        .includes(q);
    return matchesState && matchesSearch;
  });

  const handleStateChange = (stateName: string) => {
    setSelectedState(stateName);
    clearActiveRoute();
    if (stateName === 'All States') {
      setMapFocus({ lat: 20.5937, lng: 78.9629, zoom: 5 });
      return;
    }
    const first = ALL_STATES_HOSPITALS.find((h) => h.state === stateName);
    if (first) {
      setMapFocus({ lat: first.lat, lng: first.lng, zoom: 8 });
    }
  };

  const displayedList =
    liveHospitals.length > 0 && selectedState === 'All States'
      ? liveHospitals
      : stateDirectoryHospitals.map((dh) => ({
          id: dh.id,
          name: dh.name,
          address: dh.address,
          city: dh.city,
          state: dh.state,
          lat: dh.lat,
          lng: dh.lng,
          phone: dh.phone,
          facilities: dh.facilities,
          distanceKm: undefined as number | undefined,
          source: `${dh.city}, ${dh.state}`,
        }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            Live Emergency Map & Hospital Directions
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Use live GPS to locate nearby hospitals, browse across all Indian states, and view
            turn-by-turn road directions directly on the map.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            value={selectedState}
            onChange={(e) => handleStateChange(e.target.value)}
            aria-label="Filter by state"
            className="px-3 py-2.5 rounded-xl bg-navy-900 border border-navy-700 text-xs font-semibold text-white"
          >
            <option value="All States">All States ({INDIAN_STATES.length})</option>
            {INDIAN_STATES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <select
            value={liveRadiusKm}
            onChange={(e) => detectNearbyHospitals(Number(e.target.value))}
            aria-label="Radius in km"
            className="px-3 py-2.5 rounded-xl bg-navy-900 border border-navy-700 text-xs font-semibold text-white"
          >
            <option value={5}>5 km</option>
            <option value={10}>10 km</option>
            <option value={20}>20 km</option>
          </select>

          <button
            type="button"
            onClick={() => {
              setSelectedState('All States');
              detectNearbyHospitals(liveRadiusKm);
            }}
            disabled={liveLoading}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors disabled:opacity-60"
          >
            {liveLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Navigation className="w-4 h-4" />
            )}
            {liveLoading ? 'Locating...' : 'Use My Live Location'}
          </button>
        </div>
      </div>

      {/* Search and Filter Controls */}
      <div className="bg-navy-900 border border-navy-700/80 rounded-2xl p-4 flex flex-col md:flex-row gap-4 md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search hospital, city, state, blood group, unit..."
            className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-navy-800 border border-navy-600 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {FILTERS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                filter === item
                  ? 'bg-emergency-600 text-white'
                  : 'bg-navy-800 text-slate-300 hover:bg-navy-700'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Map + Turn-by-Turn Route Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className={activeRoute ? 'lg:col-span-8' : 'lg:col-span-12'}>
          <ResourceLeafletMap
            hospitals={hospitals}
            liveHospitals={liveHospitals}
            directoryHospitals={stateDirectoryHospitals}
            userLocation={userLocation}
            mapFocus={mapFocus}
            activeRoute={activeRoute}
            radiusKm={liveRadiusKm}
            ambulances={ambulances}
            donors={donors}
            volunteers={volunteers}
            filter={filter}
            searchQuery={searchQuery}
            onSelectDirections={(dest) => showDirectionsToHospital(dest)}
          />
        </div>

        {activeRoute && (
          <div className="lg:col-span-4 bg-navy-900 border border-sky-500/40 rounded-2xl p-5 flex flex-col justify-between max-h-[520px]">
            <div className="space-y-3 overflow-y-auto custom-scrollbar pr-1">
              <div className="flex items-start justify-between gap-2 border-b border-navy-800 pb-3">
                <div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-400 uppercase tracking-wider">
                    <Route className="w-3.5 h-3.5" /> Driving Directions
                  </span>
                  <h2 className="text-base font-bold text-white mt-1">
                    {activeRoute.destinationName}
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">{activeRoute.destinationAddress}</p>
                </div>
                <button
                  type="button"
                  onClick={clearActiveRoute}
                  className="p-1.5 rounded-lg bg-navy-800 hover:bg-navy-700 text-slate-300"
                  aria-label="Close directions"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-navy-800/80 border border-navy-700 rounded-xl p-2.5 text-xs">
                  <span className="text-slate-400">Distance</span>
                  <p className="text-base font-bold text-white">{activeRoute.distanceKm} km</p>
                </div>
                <div className="bg-navy-800/80 border border-navy-700 rounded-xl p-2.5 text-xs">
                  <span className="text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Est. Drive
                  </span>
                  <p className="text-base font-bold text-emerald-400">
                    ~{activeRoute.durationMinutes} min
                  </p>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <p className="text-xs font-semibold text-slate-300">Step-by-Step Route</p>
                {activeRoute.steps.map((step, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 bg-navy-800/60 border border-navy-700/60 rounded-xl p-2.5 text-xs"
                  >
                    <span className="w-5 h-5 rounded-full bg-sky-500/20 text-sky-300 font-bold text-[11px] flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-slate-200">{step.instruction}</p>
                      {step.distanceMeters > 0 && (
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {step.distanceMeters >= 1000
                            ? `${(step.distanceMeters / 1000).toFixed(1)} km`
                            : `${step.distanceMeters} m`}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 pt-3 border-t border-navy-800 mt-3">
              {activeRoute.destinationPhone && (
                <a
                  href={`tel:${activeRoute.destinationPhone}`}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-navy-800 hover:bg-navy-700 border border-navy-600 text-xs font-semibold text-white"
                >
                  <Phone className="w-3.5 h-3.5 text-emerald-400" /> Call
                </a>
              )}
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${activeRoute.destinationLat},${activeRoute.destinationLng}`}
                target="_blank"
                rel="noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white"
              >
                Google Maps <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Hospitals List with Full Details & Direct Route Trigger */}
      <div className="bg-navy-900 border border-navy-700/80 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-white flex items-center gap-2">
            <MapPin className="w-4 h-4 text-sky-400" />
            {liveHospitals.length > 0 && selectedState === 'All States'
              ? `Hospitals Near Your Live Location (${displayedList.length})`
              : `Hospitals Directory — ${selectedState} (${displayedList.length})`}
          </h2>
          {routeLoading && (
            <span className="text-xs text-sky-300 flex items-center gap-1.5">
              <Loader2 className="w-3.5 h-3.5 animate-spin" /> Calculating road route...
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayedList.slice(0, 12).map((h) => (
            <div
              key={h.id}
              className="bg-navy-800/80 border border-navy-700 rounded-xl p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-bold text-white leading-snug">{h.name}</p>
                  {h.distanceKm !== undefined && (
                    <span className="px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 text-[11px] font-bold shrink-0">
                      {h.distanceKm} km
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-300">{h.address}</p>
                {h.phone && <p className="text-xs text-emerald-300">Phone: {h.phone}</p>}
                {h.facilities && h.facilities.length > 0 && (
                  <p className="text-[11px] text-slate-400">{h.facilities.join(' · ')}</p>
                )}
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-navy-700">
                <button
                  type="button"
                  onClick={() =>
                    showDirectionsToHospital({
                      id: h.id,
                      name: h.name,
                      address: h.address,
                      phone: h.phone,
                      lat: h.lat,
                      lng: h.lng,
                    })
                  }
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold"
                >
                  <Route className="w-3.5 h-3.5" /> Show Directions
                </button>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${h.lat},${h.lng}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-2 rounded-xl bg-navy-900 hover:bg-navy-700 border border-navy-600 text-xs font-semibold text-slate-200"
                >
                  Maps
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
