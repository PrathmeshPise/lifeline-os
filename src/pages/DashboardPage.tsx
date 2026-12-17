import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertOctagon,
  Building2,
  Droplets,
  Users,
  Ambulance,
  ArrowUpRight,
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { StatCard } from '../components/common/StatCard';
import { PriorityBadge, StatusBadge } from '../components/common/PriorityBadge';
import { EmergencyCharts } from '../components/charts/EmergencyCharts';

export const DashboardPage: React.FC = () => {
  const { requests, hospitals, donors, volunteers, ambulances } = useAppContext();

  const criticalOrHighCount = requests.filter(
    (r) => (r.priority === 'Critical' || r.priority === 'High') && r.status !== 'Resolved'
  ).length;
  const availableHospitalsCount = hospitals.filter(
    (h) => h.availabilityStatus !== 'Full'
  ).length;
  const availableDonorsCount = donors.filter((d) => d.available).length;
  const availableVolunteersCount = volunteers.filter((v) => v.available).length;
  const availableAmbulancesCount = ambulances.filter((a) => a.status === 'Available').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Command Center Dashboard</h1>
          <p className="text-sm text-slate-400 mt-1">
            Real-time overview of simulated emergency requests, hospitals, donors, ambulances, and
            volunteers.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            to="/request"
            className="px-4 py-2.5 rounded-xl bg-emergency-600 hover:bg-emergency-500 text-white text-xs font-semibold transition-colors"
          >
            + New Emergency Request
          </Link>
          <Link
            to="/map"
            className="px-4 py-2.5 rounded-xl bg-navy-800 hover:bg-navy-700 border border-navy-600 text-white text-xs font-semibold transition-colors"
          >
            Live Resource Map
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          title="Total Emergency Requests"
          value={requests.length}
          subtitle={`${requests.filter((r) => r.status !== 'Resolved').length} active incidents`}
          icon={Activity}
          accent="blue"
        />
        <StatCard
          title="Critical & High Priority"
          value={criticalOrHighCount}
          subtitle="Active high-urgency cases needing review"
          icon={AlertOctagon}
          accent="red"
        />
        <StatCard
          title="Available Hospitals"
          value={`${availableHospitalsCount} / ${hospitals.length}`}
          subtitle="Hospitals with open ER or ICU capacity"
          icon={Building2}
          accent="emerald"
        />
        <StatCard
          title="Registered Blood Donors"
          value={donors.length}
          subtitle={`${availableDonorsCount} marked available (pending verification)`}
          icon={Droplets}
          accent="red"
        />
        <StatCard
          title="Available Volunteers"
          value={`${availableVolunteersCount} / ${volunteers.length}`}
          subtitle="Verified responders ready for assignment"
          icon={Users}
          accent="emerald"
        />
        <StatCard
          title="Ambulance Availability"
          value={`${availableAmbulancesCount} / ${ambulances.length}`}
          subtitle="ALS, BLS & trauma units ready for dispatch"
          icon={Ambulance}
          accent="amber"
        />
      </div>

      {/* Analytics Charts */}
      <EmergencyCharts requests={requests} />

      {/* Recent Emergency Activity */}
      <div className="bg-navy-900 border border-navy-700/80 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-navy-700/80 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-white">Recent Emergency Activity</h2>
            <p className="text-xs text-slate-400">
              Click any tracking ID to inspect timeline and update coordination status
            </p>
          </div>
          <Link
            to="/tracking"
            className="text-xs font-semibold text-sky-400 hover:text-sky-300 inline-flex items-center gap-1"
          >
            Track All <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-navy-800 text-[11px] uppercase tracking-wider text-slate-400 bg-navy-950/40">
                <th className="py-3 px-5">Tracking ID</th>
                <th className="py-3 px-5">Category</th>
                <th className="py-3 px-5">Location</th>
                <th className="py-3 px-5">Priority</th>
                <th className="py-3 px-5">Status</th>
                <th className="py-3 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-800/80 text-sm">
              {requests.map((req) => (
                <tr key={req.id} className="hover:bg-navy-800/40 transition-colors">
                  <td className="py-3.5 px-5 font-mono text-xs font-semibold text-sky-400">
                    {req.id}
                  </td>
                  <td className="py-3.5 px-5 text-white text-xs font-medium">{req.category}</td>
                  <td className="py-3.5 px-5 text-slate-300 text-xs">{req.location}</td>
                  <td className="py-3.5 px-5">
                    <PriorityBadge priority={req.priority} />
                  </td>
                  <td className="py-3.5 px-5">
                    <StatusBadge status={req.status} />
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <Link
                      to={`/tracking?id=${req.id}`}
                      className="text-xs font-medium text-sky-400 hover:text-white transition-colors"
                    >
                      Inspect →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
