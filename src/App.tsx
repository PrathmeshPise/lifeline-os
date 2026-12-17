import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Navbar } from './components/layout/Navbar';
import { SplashScreen } from './components/layout/SplashScreen';
import { ToastNotification } from './components/layout/ToastNotification';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { EmergencyRequestPage } from './pages/EmergencyRequestPage';
import { DonorMatchingPage } from './pages/DonorMatchingPage';
import { HospitalDashboardPage } from './pages/HospitalDashboardPage';
import { ResourceMapPage } from './pages/ResourceMapPage';
import { VolunteerPage } from './pages/VolunteerPage';
import { RequestTrackingPage } from './pages/RequestTrackingPage';

export const App: React.FC = () => {
  return (
    <AppProvider>
      <BrowserRouter>
        <SplashScreen durationMs={3200} />
        <div className="min-h-screen flex flex-col bg-navy-950 text-slate-100">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/request" element={<EmergencyRequestPage />} />
              <Route path="/donors" element={<DonorMatchingPage />} />
              <Route path="/hospitals" element={<HospitalDashboardPage />} />
              <Route path="/map" element={<ResourceMapPage />} />
              <Route path="/volunteers" element={<VolunteerPage />} />
              <Route path="/tracking" element={<RequestTrackingPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <footer className="border-t border-navy-800 bg-navy-900/70 py-5 px-4 text-center text-xs text-slate-400">
            LifeLine OS — Intelligent Emergency Resource Coordination Platform. Every Second Matters. Every Connection Saves Lives.
          </footer>
          <ToastNotification />
        </div>
      </BrowserRouter>
    </AppProvider>
  );
};

export default App;
