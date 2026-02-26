import React from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Legend
} from 'recharts';
import { useApp } from '../context/AppContext';

const s = {
  page: { maxWidth: '1200px' },
  header: { marginBottom: '2rem' },
  subtitle: { color: 'var(--muted)', fontSize: '0.9rem', marginTop: '0.35rem' },

  kpiGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '1rem',
    marginBottom: '2rem',
  },
  kpiCard: {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: '12px',
    padding: '1.5rem',
    position: 'relative',
    overflow: 'hidden',
  },
  kpiLabel: {
    fontFamily: 'DM Mono, monospace',
    fontSize: '0.68rem',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    color: 'var(--muted)',
    marginBottom: '0.5rem',
    display: 'block',
  },
  kpiVal: {
    fontFamily: 'Syne, sans-serif',
    fontSize: '2rem',
    fontWeight: 800,
    lineHeight: 1,
    marginBottom: '0.4rem',
    display: 'block',
  },
  kpiChange: { fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '4px' },

  chartsGrid: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr',
    gap: '1.25rem',
    marginBottom: '2rem',
  },
  chartCard: {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: '12px',
    padding: '1.5rem',
  },
  chartTitle: {
    fontFamily: 'Syne, sans-serif',
    fontWeight: 700,
    fontSize: '1rem',
    marginBottom: '0.25rem',
  },
  chartSub: { fontSize: '0.78rem', color: 'var(--muted)', marginBottom: '1.25rem', display: 'block' },

  faultsCard: {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: '12px',
    padding: '1.5rem',
  },
  faultRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0.75rem 0',
    borderBottom: '1px solid var(--border)',
  },
  faultName: { fontWeight: 600, fontSize: '0.875rem', marginBottom: '2px' },
  faultType: { fontSize: '0.75rem', color: 'var(--muted)' },
  severityBadge: (sev) => ({
    padding: '0.2rem 0.6rem',
    borderRadius: '999px',
    fontSize: '0.68rem',
    fontFamily: 'DM Mono, monospace',
    fontWeight: 500,
    background: sev === 'high' ? 'rgba(255,95,95,0.1)' : 'rgba(244,192,18,0.1)',
    color: sev === 'high' ? 'var(--danger)' : 'var(--warning)',
    border: `1px solid ${sev === 'high' ? 'rgba(255,95,95,0.25)' : 'rgba(244,192,18,0.25)'}`,
  }),
};

const KPICard = ({ label, value, change, color, icon, accent }) => (
  <div style={s.kpiCard}>
    <div style={{
      position: 'absolute', top: 0, left: 0, right: 0, height: '2px',
      background: `linear-gradient(90deg, ${accent || 'var(--accent)'}, transparent)`,
    }} />
    <span style={s.kpiLabel}>{label}</span>
    <span style={{ ...s.kpiVal, color: color || 'var(--text)' }}>{value}</span>
    <div style={s.kpiChange}>
      <span style={{ color: 'var(--muted)', fontSize: '1rem' }}>{icon}</span>
      <span style={{ color: change > 0 ? 'var(--teal)' : 'var(--danger)', fontFamily: 'DM Mono, monospace', fontSize: '0.7rem' }}>
        {change > 0 ? `↑ +${change}%` : `↓ ${change}%`}
      </span>
      <span style={{ color: 'var(--muted)', fontSize: '0.7rem' }}>vs yesterday</span>
    </div>
  </div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--surface2)', border: '1px solid var(--border)',
      borderRadius: '8px', padding: '0.75rem 1rem',
      fontFamily: 'DM Mono, monospace', fontSize: '0.75rem',
    }}>
      <p style={{ color: 'var(--muted)', marginBottom: '4px' }}>{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }}>{p.name}: {p.value?.toFixed(2)} MWh</p>
      ))}
    </div>
  );
};

export default function Dashboard() {
  const { stats, chartData, faults } = useApp();

  const kpis = [
    { label: "Today's Output", value: `${stats.totalOutput} MWh`, change: 8.3, color: 'var(--teal)', icon: '⚡', accent: 'var(--teal)' },
    { label: 'Grid Efficiency', value: `${stats.efficiency}%`, change: 1.2, color: 'var(--text)', icon: '📊', accent: 'var(--accent)' },
    { label: 'Active Faults', value: stats.activeFaults, change: -15, color: 'var(--danger)', icon: '⚠️', accent: 'var(--danger)' },
    { label: 'Active Nodes', value: stats.gridNodes, change: 0.2, color: 'var(--text)', icon: '📡', accent: 'var(--teal)' },
  ];

  // Filter chart data for daytime only
  const chartFiltered = chartData.filter(d => d.output > 0 || d.forecast > 0);

  return (
    <div style={s.page}>
      <div style={s.header}>
        <h2>Operations Dashboard</h2>
        <p style={s.subtitle}>Live overview of your solar grid performance</p>
      </div>

      {/* KPIs */}
      <div style={s.kpiGrid}>
        {kpis.map(k => <KPICard key={k.label} {...k} />)}
      </div>

      {/* Charts */}
      <div style={s.chartsGrid}>
        {/* Area chart */}
        <div style={s.chartCard}>
          <div style={s.chartTitle}>Energy Output — 24h</div>
          <span style={s.chartSub}>Actual output vs. forecast (MWh)</span>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={chartFiltered} margin={{ top: 4, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="outputGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f4a012" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f4a012" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="forecastGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00d4aa" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#00d4aa" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--border)" strokeDasharray="4 4" vertical={false} />
              <XAxis dataKey="hour" tick={{ fill: 'var(--muted)', fontSize: 11, fontFamily: 'DM Mono' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fill: 'var(--muted)', fontSize: 11, fontFamily: 'DM Mono' }} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '0.75rem', fontFamily: 'DM Mono, monospace', paddingTop: '12px' }} />
              <Area type="monotone" dataKey="output" name="Actual" stroke="#f4a012" strokeWidth={2} fill="url(#outputGrad)" dot={false} />
              <Area type="monotone" dataKey="forecast" name="Forecast" stroke="#00d4aa" strokeWidth={2} strokeDasharray="5 5" fill="url(#forecastGrad)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Hourly bars */}
        <div style={s.chartCard}>
          <div style={s.chartTitle}>Peak Hours</div>
          <span style={s.chartSub}>Hourly output distribution</span>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={chartFiltered.slice(6, 18)} margin={{ top: 4, right: 0, left: -25, bottom: 0 }}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="4 4" vertical={false} />
              <XAxis dataKey="hour" tick={{ fill: 'var(--muted)', fontSize: 10, fontFamily: 'DM Mono' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fill: 'var(--muted)', fontSize: 10, fontFamily: 'DM Mono' }} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="output" name="Output" fill="var(--accent)" radius={[4, 4, 0, 0]} opacity={0.85} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Active faults */}
      <div style={s.faultsCard}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
          <div style={s.chartTitle}>⚠ Active Faults</div>
          <span className="tag tag-red">{faults.length} panels flagged</span>
        </div>
        <p style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: '1rem' }}>Panels requiring inspection, ranked by severity</p>

        {faults.map(f => (
          <div key={f.id} style={s.faultRow}>
            <div>
              <div style={s.faultName}>{f.panel}</div>
              <div style={s.faultType}>{f.location} · detected at {f.time}</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span style={s.severityBadge(f.severity)}>{f.type}</span>
              <span style={s.severityBadge(f.severity)}>{f.severity.toUpperCase()}</span>
            </div>
          </div>
        ))}

        <div style={{ marginTop: '1rem' }}>
          <button className="btn btn-ghost" style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}>
            View full fault log →
          </button>
        </div>
      </div>
    </div>
  );
}
