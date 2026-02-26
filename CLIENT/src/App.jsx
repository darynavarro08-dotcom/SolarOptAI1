import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import './index.css';

import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import FaultDetection from './pages/FaultDetection';
import EnergyForecast from './pages/EnergyForecast';
import SitePlacement from './pages/SitePlacement';
import Monitoring from './pages/Monitoring';
import Landing from './pages/Landing';

import { AppProvider } from './context/AppContext';

function AppShell({ children }) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <Navbar />
        <main style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
          {children}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Router>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: 'var(--surface2)',
              color: 'var(--text)',
              border: '1px solid var(--border)',
              fontFamily: 'Instrument Sans, sans-serif',
              fontSize: '0.875rem',
            },
          }}
        />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route
            path="/dashboard"
            element={
              <AppShell>
                <Dashboard />
              </AppShell>
            }
          />
          <Route
            path="/fault-detection"
            element={
              <AppShell>
                <FaultDetection />
              </AppShell>
            }
          />
          <Route
            path="/forecast"
            element={
              <AppShell>
                <EnergyForecast />
              </AppShell>
            }
          />
          <Route
            path="/site-placement"
            element={
              <AppShell>
                <SitePlacement />
              </AppShell>
            }
          />
          <Route
            path="/monitoring"
            element={
              <AppShell>
                <Monitoring />
              </AppShell>
            }
          />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </AppProvider>
  );
}
