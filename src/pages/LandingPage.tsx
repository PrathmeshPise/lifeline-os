import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldAlert,
  Droplets,
  Users,
  Activity,
  MapPin,
  Clock,
  Building2,
  Ambulance,
  ArrowRight,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export const LandingPage: React.FC = () => {
  const { requests, hospitals, donors, volunteers } = useAppContext();

  const steps = [
    {
      num: '01',
      title: 'Log Emergency Request',
      desc: 'Submit incident details, location, and optional scene photo. Gemini AI suggests category, priority, and a responder brief for human review.',
      icon: ShieldAlert,
    },
    {
      num: '02',
      title: 'Discover Nearby Resources',
      desc: 'Instantly view hospital bed/ICU status, ambulance units, eligible blood donors (pending blood-bank check), and trained volunteers.',
      icon: MapPin,
    },
    {
      num: '03',
      title: 'Coordinate & Track Live',
      desc: 'Assign responders, update task progress, and follow every milestone from Submitted to Resolved with a unique tracking ID.',
      icon: Clock,
    },
  ];

  const features = [
    {
      title: 'AI-Assisted Triage',
      desc: 'Gemini API classifies requests and drafts concise responder summaries without ever delaying human dispatch.',
      icon: Sparkles,
    },
    {
      title: 'Hospital ICU & Bed Visibility',
      desc: 'Real-time availability cards showing general beds, ICU slots, and trauma facilities across hospitals.',
      icon: Building2,
    },
    {
      title: 'Blood Donor Matching',
      desc: 'Search potential donors by blood group and zone with mandatory blood-bank cross-match warnings.',
      icon: Droplets,
    },
    {
      title: 'Interactive Resource Map',
      desc: 'Leaflet geospatial view displaying hospitals, ambulances, donors, and volunteers with instant filters.',
      icon: Ambulance,
    },
  ];

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-navy-800 bg-gradient-to-b from-navy-900 via-navy-950 to-navy-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emergency-600/15 border border-emergency-500/40 text-emergency-400 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emergency-500 animate-pulse" />
              Intelligent Emergency Resource Coordination Platform
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
              Every Second Matters.{' '}
              <span className="text-emergency-500">Every Connection Saves Lives.</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
              LifeLine OS centralizes emergency intake, hospital ICU availability, blood donor
              discovery, ambulance visibility, and volunteer coordination in one responsive
              command platform.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/request"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-emergency-600 hover:bg-emergency-500 text-white font-semibold text-sm shadow-xl shadow-red-600/30 transition-all"
              >
                <ShieldAlert className="w-4 h-4" />
                Request Emergency Assistance
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-navy-800 hover:bg-navy-700 border border-navy-600 text-white font-semibold text-sm transition-all"
              >
                <Activity className="w-4 h-4 text-sky-400" />
                Open Command Center
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/donors#register"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 border border-navy-700 text-slate-200 text-xs font-medium transition-colors"
              >
                <Droplets className="w-4 h-4 text-emergency-400" />
                Register as Blood Donor
              </Link>
              <Link
                to="/volunteers#register"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 border border-navy-700 text-slate-200 text-xs font-medium transition-colors"
              >
                <Users className="w-4 h-4 text-emerald-400" />
                Register as Volunteer
              </Link>
            </div>
          </div>

          {/* Live Snapshot Card */}
          <div className="lg:col-span-5">
            <div className="bg-navy-900/90 border border-navy-700 rounded-2xl p-6 shadow-2xl space-y-5">
              <div className="flex items-center justify-between border-b border-navy-700/80 pb-3">
                <div>
                  <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
                    Live Network Snapshot
                  </p>
                  <p className="text-sm font-bold text-white mt-0.5">Central Operations Hub</p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-semibold">
                  System Online
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-navy-800/80 border border-navy-700 rounded-xl p-3.5">
                  <p className="text-xs text-slate-400">Active Requests</p>
                  <p className="text-2xl font-bold text-white mt-1">{requests.length}</p>
                </div>
                <div className="bg-navy-800/80 border border-navy-700 rounded-xl p-3.5">
                  <p className="text-xs text-slate-400">Network Hospitals</p>
                  <p className="text-2xl font-bold text-sky-400 mt-1">{hospitals.length}</p>
                </div>
                <div className="bg-navy-800/80 border border-navy-700 rounded-xl p-3.5">
                  <p className="text-xs text-slate-400">Registered Donors</p>
                  <p className="text-2xl font-bold text-emergency-400 mt-1">{donors.length}</p>
                </div>
                <div className="bg-navy-800/80 border border-navy-700 rounded-xl p-3.5">
                  <p className="text-xs text-slate-400">Verified Volunteers</p>
                  <p className="text-2xl font-bold text-emerald-400 mt-1">{volunteers.length}</p>
                </div>
              </div>

              <div className="space-y-2 text-xs text-slate-300 bg-navy-950/60 border border-navy-800 rounded-xl p-3.5">
                <div className="flex items-center gap-2 text-white font-medium">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  Human-in-the-loop safety design
                </div>
                <p className="text-slate-400 leading-relaxed">
                  AI assists only with request classification and summary drafting. Blood matching
                  always requires certified blood-bank verification.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How LifeLine OS Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-emergency-400">
            Workflow
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">How LifeLine OS Works</h2>
          <p className="text-sm text-slate-400">
            Built to reduce response coordination friction from first report to verified resolution.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map(({ num, title, desc, icon: Icon }) => (
            <div
              key={num}
              className="bg-navy-900 border border-navy-700/80 rounded-2xl p-6 space-y-3 hover:border-navy-600 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-emergency-400 bg-emergency-600/15 px-2.5 py-1 rounded-lg">
                  STEP {num}
                </span>
                <Icon className="w-5 h-5 text-sky-400" />
              </div>
              <h3 className="text-lg font-semibold text-white">{title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features & Benefits */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">
              Platform Modules
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
              Designed for Rapid Operations
            </h2>
          </div>
          <Link
            to="/map"
            className="text-xs font-semibold text-sky-400 hover:text-sky-300 inline-flex items-center gap-1"
          >
            Explore Interactive Map <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map(({ title, desc, icon: Icon }) => (
            <div
              key={title}
              className="bg-navy-900/90 border border-navy-700/80 rounded-2xl p-5 space-y-3"
            >
              <div className="w-10 h-10 rounded-xl bg-navy-800 border border-navy-600 flex items-center justify-center text-emergency-400">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-white">{title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
