import React, { useState } from 'react';
import { Search, MapPin, Navigation, Loader2 } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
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
    ambulances,
    donors,
    volunteers,
  } = useAppContext();

  const [filter, setFilter] = useState<ResourceFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            Ambulance & Live Emergency Resource Map
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Use your live GPS location to plot real nearby hospitals, or filter ambulances, blood
            donors, and volunteers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            value={liveRadiusKm}
            onChange={(e) => detectNearbyHospitals(Number(e.target.value))}
            aria-label="Radius in km"
            className="px-3 py-2.5 rounded-xl bg-navy-900 border border-navy-700 text-xs font-semibold text-white"
          >
            <option value={5}>5 km radius</option>
            <option value={10}>10 km radius</option>
            <option value={20}>20 km radius</option>
          </select>

          <button
            type="button"
            onClick={() => detectNearbyHospitals(liveRadiusKm)}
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
            placeholder="Search by hospital name, zone, unit code, blood group..."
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

      {/* Map */}
      <ResourceLeafletMap
        hospitals={hospitals}
        liveHospitals={liveHospitals}
        userLocation={userLocation}
        radiusKm={liveRadiusKm}
        ambulances={ambulances}
        donors={donors}
        volunteers={volunteers}
        filter={filter}
        searchQuery={searchQuery}
      />

      {/* Legend + Nearby Live Hospitals Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 bg-navy-900 border border-navy-700/80 rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <MapPin className="w-4 h-4 text-sky-400" /> Map Marker Legend
          </h2>
          <div className="space-y-2 text-xs text-slate-300">
            {userLocation && (
              <div className="flex items-center gap-2.5">
                <span className="w-3.5 h-3.5 rounded-full bg-blue-600 border-2 border-white" />
                Your Live GPS Position
              </div>
            )}
            <div className="flex items-center gap-2.5">
              <span className="w-3.5 h-3.5 rounded-full bg-sky-500 border border-sky-200" />
              Hospitals ({liveHospitals.length} live nearby + {hospitals.length} network)
            </div>
            <div className="flex items-center gap-2.5">
              <span className="w-3.5 h-3.5 rounded-full bg-red-600 border border-red-300" />
              Ambulances ({ambulances.length})
            </div>
            <div className="flex items-center gap-2.5">
              <span className="w-3.5 h-3.5 rounded-full bg-rose-600 border border-yellow-300" />
              Potential Blood Donors ({donors.length})
            </div>
            <div className="flex items-center gap-2.5">
              <span className="w-3.5 h-3.5 rounded-full bg-emerald-600 border border-emerald-300" />
              Volunteers ({volunteers.length})
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 bg-navy-900 border border-navy-700/80 rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-semibold text-white">
            {liveHospitals.length > 0
              ? `Nearest Live Hospitals (${liveHospitals.length} found)`
              : 'Ambulance Fleet Status'}
          </h2>

          {liveHospitals.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {liveHospitals.slice(0, 6).map((lh) => (
                <div
                  key={lh.id}
                  className="bg-navy-800/80 border border-navy-700 rounded-xl p-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">{lh.name}</p>
                    <p className="text-[11px] text-slate-400 truncate">{lh.address}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-sky-500/20 text-sky-300 text-[11px] font-semibold shrink-0">
                    {lh.distanceKm} km
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ambulances.map((amb) => (
                <div
                  key={amb.id}
                  className="bg-navy-800/80 border border-navy-700 rounded-xl p-3 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-bold text-white">{amb.unitCode}</p>
                    <p className="text-[11px] text-slate-400">{amb.type}</p>
                    <p className="text-[11px] text-slate-300 mt-0.5">
                      {amb.location} · {amb.crewLead}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 ${
                      amb.status === 'Available'
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : amb.status === 'Dispatched'
                        ? 'bg-amber-500/15 text-amber-300'
                        : 'bg-slate-700 text-slate-300'
                    }`}
                  >
                    {amb.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
