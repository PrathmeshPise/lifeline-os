import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Building2, Ambulance, Users, CheckSquare } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { RequestStatus } from '../types';
import { PriorityBadge, StatusBadge } from '../components/common/PriorityBadge';
import { StatusTimeline } from '../components/common/StatusTimeline';

const STATUS_OPTIONS: RequestStatus[] = [
  'Submitted',
  'Reviewed',
  'Assigned',
  'In Progress',
  'Resolved',
];

export const RequestTrackingPage: React.FC = () => {
  const { requests, hospitals, ambulances, volunteers, updateRequestStatus } = useAppContext();
  const [searchParams] = useSearchParams();

  const initialId = searchParams.get('id') || requests[0]?.id || '';
  const [query, setQuery] = useState(initialId);
  const [selectedId, setSelectedId] = useState(initialId);

  const [nextStatus, setNextStatus] = useState<RequestStatus>('In Progress');
  const [statusNote, setStatusNote] = useState('');
  const [hospitalChoice, setHospitalChoice] = useState('');
  const [ambulanceChoice, setAmbulanceChoice] = useState('');
  const [volunteerChoice, setVolunteerChoice] = useState('');

  useEffect(() => {
    const paramId = searchParams.get('id');
    if (paramId) {
      setSelectedId(paramId);
      setQuery(paramId);
    }
  }, [searchParams]);

  const activeRequest =
    requests.find((r) => r.id.toLowerCase() === selectedId.trim().toLowerCase()) || requests[0];

  useEffect(() => {
    if (activeRequest) {
      setNextStatus(activeRequest.status);
      setHospitalChoice(activeRequest.assignedHospital || '');
      setAmbulanceChoice(activeRequest.assignedAmbulance || '');
      setVolunteerChoice(activeRequest.assignedVolunteer || '');
    }
  }, [activeRequest?.id]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const match = requests.find((r) => r.id.toLowerCase().includes(query.trim().toLowerCase()));
    if (match) setSelectedId(match.id);
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRequest) return;
    updateRequestStatus(activeRequest.id, nextStatus, statusNote, {
      hospital: hospitalChoice || undefined,
      ambulance: ambulanceChoice || undefined,
      volunteer: volunteerChoice || undefined,
    });
    setStatusNote('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">Emergency Request Tracking</h1>
        <p className="text-sm text-slate-400 mt-1">
          Look up any unique tracking ID, review assigned resources, and update lifecycle status.
        </p>
      </div>

      {/* Search Bar & Quick Select */}
      <div className="bg-navy-900 border border-navy-700/80 rounded-2xl p-4 flex flex-col md:flex-row gap-4 md:items-center justify-between">
        <form onSubmit={handleSearch} className="flex gap-2 flex-1 max-w-md">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter Tracking ID (e.g., REQ-2026-1001)"
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-navy-800 border border-navy-600 text-sm text-white placeholder-slate-500"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold"
          >
            Find
          </button>
        </form>

        <div className="flex flex-wrap gap-1.5">
          {requests.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => {
                setSelectedId(r.id);
                setQuery(r.id);
              }}
              className={`px-3 py-1.5 rounded-lg font-mono text-xs font-semibold transition-colors ${
                activeRequest?.id === r.id
                  ? 'bg-emergency-600 text-white'
                  : 'bg-navy-800 text-slate-300 hover:bg-navy-700'
              }`}
            >
              {r.id}
            </button>
          ))}
        </div>
      </div>

      {activeRequest && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Request Summary & Timeline */}
          <div className="lg:col-span-7 bg-navy-900 border border-navy-700/80 rounded-2xl p-6 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-navy-800 pb-4">
              <div>
                <p className="font-mono text-sm font-bold text-sky-400">{activeRequest.id}</p>
                <h2 className="text-xl font-bold text-white mt-1">{activeRequest.category}</h2>
                <p className="text-xs text-slate-400 mt-1">
                  Requester: {activeRequest.requesterName} ({activeRequest.contact}) ·{' '}
                  {activeRequest.location}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <PriorityBadge priority={activeRequest.priority} />
                <StatusBadge status={activeRequest.status} />
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <p className="text-slate-200 leading-relaxed">{activeRequest.description}</p>
              {activeRequest.aiSummary && (
                <div className="bg-navy-800/70 border border-navy-700 rounded-xl p-3 text-xs text-slate-300">
                  <span className="font-semibold text-sky-300">Responder Summary: </span>
                  {activeRequest.aiSummary}
                </div>
              )}
              {activeRequest.attachmentPreview && (
                <img
                  src={activeRequest.attachmentPreview}
                  alt={activeRequest.attachmentName || 'Attachment'}
                  className="w-40 h-28 object-cover rounded-xl border border-navy-700 mt-2"
                />
              )}
            </div>

            {/* Assigned Resources */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-navy-800/70 border border-navy-700 rounded-xl p-3 text-xs">
                <p className="text-slate-400 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-sky-400" /> Hospital
                </p>
                <p className="text-white font-semibold mt-1">
                  {activeRequest.assignedHospital || 'Not assigned yet'}
                </p>
              </div>
              <div className="bg-navy-800/70 border border-navy-700 rounded-xl p-3 text-xs">
                <p className="text-slate-400 flex items-center gap-1.5">
                  <Ambulance className="w-3.5 h-3.5 text-emergency-400" /> Ambulance
                </p>
                <p className="text-white font-semibold mt-1">
                  {activeRequest.assignedAmbulance || 'Not assigned yet'}
                </p>
              </div>
              <div className="bg-navy-800/70 border border-navy-700 rounded-xl p-3 text-xs">
                <p className="text-slate-400 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-emerald-400" /> Volunteer
                </p>
                <p className="text-white font-semibold mt-1">
                  {activeRequest.assignedVolunteer || 'Not assigned yet'}
                </p>
              </div>
            </div>

            {/* Status Timeline */}
            <div>
              <h3 className="text-sm font-semibold text-white mb-4">Status Timeline</h3>
              <StatusTimeline
                currentStatus={activeRequest.status}
                entries={activeRequest.timeline}
              />
            </div>
          </div>

          {/* Coordinator Update Controls */}
          <form
            onSubmit={handleUpdate}
            className="lg:col-span-5 bg-navy-900 border border-navy-700/80 rounded-2xl p-6 space-y-4 h-fit"
          >
            <div className="flex items-center gap-2">
              <CheckSquare className="w-5 h-5 text-sky-400" />
              <h3 className="text-base font-semibold text-white">
                Coordinator Status & Dispatch Update
              </h3>
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1.5">Lifecycle Status</label>
              <select
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value as RequestStatus)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-navy-800 border border-navy-600 text-sm text-white"
              >
                {STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1.5">Assign Hospital</label>
              <select
                value={hospitalChoice}
                onChange={(e) => setHospitalChoice(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-navy-800 border border-navy-600 text-sm text-white"
              >
                <option value="">-- Select Hospital --</option>
                {hospitals.map((h) => (
                  <option key={h.id} value={h.name}>
                    {h.name} ({h.availabilityStatus})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1.5">Assign Ambulance</label>
              <select
                value={ambulanceChoice}
                onChange={(e) => setAmbulanceChoice(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-navy-800 border border-navy-600 text-sm text-white"
              >
                <option value="">-- Select Ambulance --</option>
                {ambulances.map((a) => (
                  <option key={a.id} value={a.unitCode}>
                    {a.unitCode} ({a.status})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1.5">Assign Volunteer</label>
              <select
                value={volunteerChoice}
                onChange={(e) => setVolunteerChoice(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-navy-800 border border-navy-600 text-sm text-white"
              >
                <option value="">-- Select Volunteer --</option>
                {volunteers.map((v) => (
                  <option key={v.id} value={v.name}>
                    {v.name} ({v.location})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1.5">Timeline Note</label>
              <input
                type="text"
                value={statusNote}
                onChange={(e) => setStatusNote(e.target.value)}
                placeholder="e.g., Ambulance arrived at scene"
                className="w-full px-3.5 py-2.5 rounded-xl bg-navy-800 border border-navy-600 text-sm text-white placeholder-slate-500"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-emergency-600 hover:bg-emergency-500 text-white text-xs font-semibold transition-colors"
            >
              Update Request & Append Timeline
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
