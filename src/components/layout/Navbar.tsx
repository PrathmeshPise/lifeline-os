import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  Activity,
  Ambulance,
  Droplets,
  Building2,
  MapPin,
  Users,
  SearchCheck,
  ShieldAlert,
  Menu,
  X,
  PlusCircle,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Command Center', icon: Activity },
  { to: '/request', label: 'Emergency Request', icon: ShieldAlert },
  { to: '/donors', label: 'Blood Donors', icon: Droplets },
  { to: '/hospitals', label: 'Hospitals', icon: Building2 },
  { to: '/map', label: 'Resource Map', icon: MapPin },
  { to: '/volunteers', label: 'Volunteers', icon: Users },
  { to: '/tracking', label: 'Track Request', icon: SearchCheck },
];

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-navy-900/95 backdrop-blur-md border-b border-navy-700/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-lg bg-emergency-600 flex items-center justify-center shadow-lg shadow-red-600/30">
            <Ambulance className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-white">
              LifeLine <span className="text-emergency-500">OS</span>
            </span>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider hidden sm:block">
              Emergency Coordination
            </p>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-navy-700 text-white border border-navy-600'
                    : 'text-slate-300 hover:text-white hover:bg-navy-800'
                }`
              }
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/request"
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emergency-600 hover:bg-emergency-500 text-white text-xs font-semibold shadow-lg shadow-red-600/25 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            Request Help
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-navy-800"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-navy-700 bg-navy-900 px-4 py-3 space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium ${
                  isActive
                    ? 'bg-emergency-600/15 text-emergency-400 border border-emergency-500/30'
                    : 'text-slate-300 hover:bg-navy-800 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              {label}
            </NavLink>
          ))}
        </div>
      )}
    </header>
  );
};
