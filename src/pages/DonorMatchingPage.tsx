import React, { useState } from 'react';
import { Droplets, MapPin, Phone, ShieldAlert, Search, UserPlus } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { BloodGroup } from '../types';

const BLOOD_GROUPS: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const DonorMatchingPage: React.FC = () => {
  const { donors, addDonor, toggleDonorAvailability, addToast } = useAppContext();

  const [selectedGroup, setSelectedGroup] = useState<string>('All');
  const [locationQuery, setLocationQuery] = useState('');
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const [name, setName] = useState('');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('O+');
  const [location, setLocation] = useState('');
  const [contactPhone, setContactPhone] = useState('');

  const filteredDonors = donors.filter((donor) => {
    const matchesGroup = selectedGroup === 'All' || donor.bloodGroup === selectedGroup;
    const matchesLoc =
      !locationQuery.trim() ||
      donor.location.toLowerCase().includes(locationQuery.trim().toLowerCase());
    const matchesAvail = !onlyAvailable || donor.available;
    return matchesGroup && matchesLoc && matchesAvail;
  });

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !location.trim() || !contactPhone.trim()) {
      addToast({
        type: 'error',
        title: 'Incomplete Form',
        message: 'Please enter donor name, location, and contact number.',
      });
      return;
    }

    addDonor({
      name: `${name.trim()} (Demo)`,
      bloodGroup,
      location: location.trim(),
      lat: 19.076 + (Math.random() - 0.5) * 0.04,
      lng: 72.8777 + (Math.random() - 0.5) * 0.04,
      available: true,
      contactPhone: contactPhone.trim(),
      lastDonated: 'Newly Registered',
    });

    setName('');
    setLocation('');
    setContactPhone('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">Blood Donor Matching</h1>
        <p className="text-sm text-slate-400 mt-1">
          Discover potential nearby blood donors by blood group and area.
        </p>
      </div>

      {/* Mandatory Blood Bank Verification Safeguard */}
      <div className="flex items-start gap-3 bg-emergency-600/15 border border-emergency-500/40 rounded-2xl p-4 text-xs text-red-100">
        <ShieldAlert className="w-5 h-5 text-emergency-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Medical Compatibility Notice:</strong> Algorithmic blood group matches shown
          here are <strong>potential candidates only</strong> and must NEVER be treated as medically
          confirmed compatibility. Certified hospital blood-bank screening and cross-matching are
          mandatory before any donation or transfusion.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-navy-900 border border-navy-700/80 rounded-2xl p-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <div className="md:col-span-5 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={locationQuery}
            onChange={(e) => setLocationQuery(e.target.value)}
            placeholder="Filter by location (e.g., Downtown, North Ridge)..."
            className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-navy-800 border border-navy-600 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
          />
        </div>

        <div className="md:col-span-4 flex flex-wrap gap-1.5">
          {['All', ...BLOOD_GROUPS].map((bg) => (
            <button
              key={bg}
              type="button"
              onClick={() => setSelectedGroup(bg)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                selectedGroup === bg
                  ? 'bg-emergency-600 text-white'
                  : 'bg-navy-800 text-slate-300 hover:bg-navy-700'
              }`}
            >
              {bg}
            </button>
          ))}
        </div>

        <label className="md:col-span-3 flex items-center gap-2 text-xs text-slate-300 cursor-pointer md:justify-end">
          <input
            type="checkbox"
            checked={onlyAvailable}
            onChange={(e) => setOnlyAvailable(e.target.checked)}
            className="rounded border-navy-600 bg-navy-800 text-emergency-600"
          />
          Show available donors only
        </label>
      </div>

      {/* Potential Matches Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDonors.map((donor) => (
          <div
            key={donor.id}
            className="bg-navy-900 border border-navy-700/80 rounded-2xl p-5 space-y-4 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold text-white">{donor.name}</h3>
                  <p className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-sky-400" />
                    {donor.location}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-emergency-600/20 border border-emergency-500/40 text-emergency-300 text-sm font-bold">
                  <Droplets className="w-3.5 h-3.5" />
                  {donor.bloodGroup}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Last donated: {donor.lastDonated}</span>
                <button
                  type="button"
                  onClick={() => toggleDonorAvailability(donor.id)}
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                    donor.available
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                      : 'bg-slate-700/50 text-slate-400 border-slate-600'
                  }`}
                >
                  {donor.available ? 'Available' : 'Unavailable'}
                </button>
              </div>

              <p className="text-[11px] text-amber-300/90 bg-amber-500/10 border border-amber-500/25 rounded-xl p-2.5">
                {donor.bloodBankVerificationNote}
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                addToast({
                  type: 'info',
                  title: `Contact Donor (${donor.bloodGroup})`,
                  message: `Simulated contact initiated: ${donor.contactPhone}. Coordinate via hospital blood bank.`,
                })
              }
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-navy-800 hover:bg-navy-700 border border-navy-600 text-white text-xs font-semibold transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-sky-400" />
              Contact Potential Match ({donor.contactPhone})
            </button>
          </div>
        ))}
      </div>

      {filteredDonors.length === 0 && (
        <div className="text-center py-10 bg-navy-900 border border-navy-800 rounded-2xl text-sm text-slate-400">
          No potential donors match your current filter.
        </div>
      )}

      {/* Donor Registration Section */}
      <div
        id="register"
        className="bg-navy-900 border border-navy-700/80 rounded-2xl p-6 space-y-4"
      >
        <div className="flex items-center gap-2">
          <UserPlus className="w-5 h-5 text-emergency-400" />
          <h2 className="text-lg font-semibold text-white">Register as a Blood Donor (Demo)</h2>
        </div>

        <form onSubmit={handleRegister} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full Name"
            className="px-3.5 py-2.5 rounded-xl bg-navy-800 border border-navy-600 text-sm text-white placeholder-slate-500"
          />
          <select
            value={bloodGroup}
            onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
            className="px-3.5 py-2.5 rounded-xl bg-navy-800 border border-navy-600 text-sm text-white"
          >
            {BLOOD_GROUPS.map((bg) => (
              <option key={bg} value={bg}>
                {bg}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Location / Zone"
            className="px-3.5 py-2.5 rounded-xl bg-navy-800 border border-navy-600 text-sm text-white placeholder-slate-500"
          />
          <input
            type="tel"
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            placeholder="Phone Number"
            className="px-3.5 py-2.5 rounded-xl bg-navy-800 border border-navy-600 text-sm text-white placeholder-slate-500"
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-emergency-600 hover:bg-emergency-500 text-white text-xs font-semibold transition-colors"
          >
            Register Donor
          </button>
        </form>
      </div>
    </div>
  );
};
