import React, { useState } from 'react';
import { Building2, BedDouble, HeartPulse, Clock, Phone, RefreshCw } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export const HospitalDashboardPage: React.FC = () => {
  const { hospitals, updateHospitalBeds } = useAppContext();
  const [statusFilter, setStatusFilter] = useState<'All' | 'Available' | 'Limited' | 'Full'>('All');

  const filtered = hospitals.filter(
    (h) => statusFilter === 'All' || h.availabilityStatus === statusFilter
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            Hospital Resource Availability Dashboard
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Monitor simulated general beds, ICU capacity, trauma facilities, and update live
            capacity.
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
                    <h2 className="text-lg font-bold text-white">{hosp.name}</h2>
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
    </div>
  );
};
