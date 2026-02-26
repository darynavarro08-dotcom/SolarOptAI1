import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext(null);

const MOCK_STATS = {
  totalOutput: 14.2,
  efficiency: 96.1,
  activeFaults: 3,
  forecastTomorrow: 11.8,
  gridNodes: 47,
  uptimePercent: 99.3,
};

const MOCK_CHART_DATA = Array.from({ length: 24 }, (_, i) => ({
  hour: `${i}:00`,
  output: i < 6 ? 0 : i < 12
    ? (i - 6) * 1.8 + Math.random() * 0.5
    : i < 18
    ? 12 - (i - 12) * 1.1 + Math.random() * 0.5
    : 0,
  forecast: i < 6 ? 0 : i < 12
    ? (i - 6) * 1.9
    : i < 18
    ? 11.5 - (i - 12) * 1.2
    : 0,
}));

const MOCK_FAULTS = [
  { id: 1, panel: 'Panel A-07', type: 'Micro-crack', severity: 'high', location: 'Zone A', time: '09:14' },
  { id: 2, panel: 'Panel B-22', type: 'Soiling', severity: 'medium', location: 'Zone B', time: '10:32' },
  { id: 3, panel: 'Panel C-11', type: 'Hotspot', severity: 'high', location: 'Zone C', time: '11:05' },
];

const MOCK_NODES = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  name: `Node ${String.fromCharCode(65 + Math.floor(i / 4))}-${(i % 4) + 1}`,
  output: (8 + Math.random() * 6).toFixed(1),
  efficiency: (88 + Math.random() * 11).toFixed(1),
  status: i === 2 || i === 6 ? 'warning' : i === 9 ? 'offline' : 'online',
  temp: (35 + Math.random() * 15).toFixed(0),
}));

export function AppProvider({ children }) {
  const [stats, setStats] = useState(MOCK_STATS);
  const [chartData] = useState(MOCK_CHART_DATA);
  const [faults] = useState(MOCK_FAULTS);
  const [nodes] = useState(MOCK_NODES);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  // Simulate live data refresh
  useEffect(() => {
    const interval = setInterval(() => {
      setStats(prev => ({
        ...prev,
        totalOutput: +(prev.totalOutput + (Math.random() - 0.5) * 0.2).toFixed(2),
        efficiency: +(Math.min(99.9, Math.max(90, prev.efficiency + (Math.random() - 0.5) * 0.3))).toFixed(1),
      }));
      setLastUpdated(new Date());
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  return (
    <AppContext.Provider value={{
      stats,
      chartData,
      faults,
      nodes,
      sidebarOpen,
      setSidebarOpen,
      lastUpdated,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
