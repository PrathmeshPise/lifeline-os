import React, { useState } from 'react';
import { Users, MapPin, Phone, UserPlus, CheckCircle2 } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { VolunteerTaskStatus } from '../types';
import { ImageUpload } from '../components/common/ImageUpload';

const TASK_STATUSES: VolunteerTaskStatus[] = [
  'Standby',
  'Assigned',
  'En Route',
  'On Site',
  'Completed',
];

export const VolunteerPage: React.FC = () => {
  const {
    volunteers,
    requests,
    addVolunteer,
    assignVolunteerToRequest,
    updateVolunteerTaskStatus,
    addToast,
  } = useAppContext();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [skillsInput, setSkillsInput] = useState('');
  const [avatarPreview, setAvatarPreview] = useState<string | undefined>();
  const [avatarName, setAvatarName] = useState<string | undefined>();
  const [selectedRequestMap, setSelectedRequestMap] = useState<Record<string, string>>({});

  const activeRequests = requests.filter((r) => r.status !== 'Resolved');

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !location.trim() || !skillsInput.trim()) {
      addToast({
        type: 'error',
        title: 'Missing Volunteer Details',
        message: 'Please fill in name, phone, location, and at least one skill.',
      });
      return;
    }

    const skills = skillsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    addVolunteer({
      name: `${name.trim()} (Demo)`,
      phone: phone.trim(),
      location: location.trim(),
      skills,
      available: true,
      lat: 19.076 + (Math.random() - 0.5) * 0.04,
      lng: 72.8777 + (Math.random() - 0.5) * 0.04,
      avatarPreview,
    });

    setName('');
    setPhone('');
    setLocation('');
    setSkillsInput('');
    setAvatarPreview(undefined);
    setAvatarName(undefined);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">
          Real-Time Volunteer Coordination
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Register volunteers, inspect verified skills, assign responders to active emergencies, and
          track task progress.
        </p>
      </div>

      {/* Volunteer Roster */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {volunteers.map((vol) => {
          const defaultReq =
            selectedRequestMap[vol.id] || vol.assignedRequestId || activeRequests[0]?.id || '';

          return (
            <div
              key={vol.id}
              className="bg-navy-900 border border-navy-700/80 rounded-2xl p-5 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  {vol.avatarPreview ? (
                    <img
                      src={vol.avatarPreview}
                      alt={vol.name}
                      className="w-11 h-11 rounded-xl object-cover border border-navy-600"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                      <Users className="w-5 h-5" />
                    </div>
                  )}
                  <div>
                    <h2 className="text-base font-bold text-white">{vol.name}</h2>
                    <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-sky-400" /> {vol.location}
                    </p>
                  </div>
                </div>

                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                    vol.available
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                      : 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                  }`}
                >
                  {vol.available ? 'Available' : 'Busy / Assigned'}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {vol.skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 rounded-lg bg-navy-800 border border-navy-600 text-xs text-slate-200"
                  >
                    {skill}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-navy-800">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Task Status</label>
                  <select
                    value={vol.taskStatus}
                    onChange={(e) =>
                      updateVolunteerTaskStatus(vol.id, e.target.value as VolunteerTaskStatus)
                    }
                    className="w-full px-3 py-2 rounded-xl bg-navy-800 border border-navy-600 text-xs text-white"
                  >
                    {TASK_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Assign to Request
                  </label>
                  <div className="flex gap-1.5">
                    <select
                      value={defaultReq}
                      onChange={(e) =>
                        setSelectedRequestMap((prev) => ({ ...prev, [vol.id]: e.target.value }))
                      }
                      className="flex-1 min-w-0 px-2.5 py-2 rounded-xl bg-navy-800 border border-navy-600 text-xs text-white"
                    >
                      {activeRequests.length === 0 ? (
                        <option value="">No active requests</option>
                      ) : (
                        activeRequests.map((req) => (
                          <option key={req.id} value={req.id}>
                            {req.id} ({req.category})
                          </option>
                        ))
                      )}
                    </select>
                    <button
                      type="button"
                      disabled={!defaultReq}
                      onClick={() => assignVolunteerToRequest(vol.id, defaultReq)}
                      className="px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold disabled:opacity-50"
                    >
                      Assign
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-sky-400" /> {vol.phone}
                </span>
                {vol.assignedRequestId && (
                  <span className="text-emerald-400 flex items-center gap-1 font-mono">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {vol.assignedRequestId}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Volunteer Registration Form */}
      <div
        id="register"
        className="bg-navy-900 border border-navy-700/80 rounded-2xl p-6 space-y-4"
      >
        <div className="flex items-center gap-2">
          <UserPlus className="w-5 h-5 text-emerald-400" />
          <h2 className="text-lg font-semibold text-white">Volunteer Registration (Demo)</h2>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full Name"
              className="px-3.5 py-2.5 rounded-xl bg-navy-800 border border-navy-600 text-sm text-white placeholder-slate-500"
            />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Contact Number"
              className="px-3.5 py-2.5 rounded-xl bg-navy-800 border border-navy-600 text-sm text-white placeholder-slate-500"
            />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Zone / Neighborhood"
              className="px-3.5 py-2.5 rounded-xl bg-navy-800 border border-navy-600 text-sm text-white placeholder-slate-500"
            />
            <input
              type="text"
              value={skillsInput}
              onChange={(e) => setSkillsInput(e.target.value)}
              placeholder="Skills (comma separated: CPR, Rescue)"
              className="px-3.5 py-2.5 rounded-xl bg-navy-800 border border-navy-600 text-sm text-white placeholder-slate-500"
            />
          </div>

          <ImageUpload
            label="Volunteer ID / Profile Photo (Optional)"
            previewUrl={avatarPreview}
            fileName={avatarName}
            onChange={(url, fileName) => {
              setAvatarPreview(url);
              setAvatarName(fileName);
            }}
          />

          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
          >
            Register Volunteer
          </button>
        </form>
      </div>
    </div>
  );
};
