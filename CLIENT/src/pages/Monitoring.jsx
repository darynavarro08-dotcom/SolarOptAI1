import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

const s = {
  page: { maxWidth: '1100px' },
  header: { marginBottom: '2rem' },
  sub: { color: 'var(--muted)', fontSize: '0.9rem', marginTop: '0.35rem' },

  filterBar: {
    display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap',
    alignItems: 'center',
  },
  filterBtn: (active) => ({
    padding: '0.4rem 1rem', borderRadius: '999px',
    fontSize: '0.8rem', fontFamily: 'DM Mono, monospace',
    background: active ? 'rgba(244,160,18,0.12)' : 'var(--surface)',
    color: active ? 'var(--accent)' : 'var(--muted)',
    border: `1px solid ${active ? 'rgba(244,160,18,0.3)' : 'var(--border)'}`,
    cursor: 'pointer', transition: 'all 0.15s',
  }),

  nodesGrid: {
    display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '1rem', marginBottom: '2rem',
  },
  nodeCard: (status) => ({
    background: 'var(--surface)',
    border: `1px solid ${
      status === 'warning' ? 'rgba(244,192,18,0.25)' :
      status === 'offline' ? 'rgba(255,95,95,0.25)' :
      'var(--border)'
    }`,
    borderRadius: '10px', padding: '1.25rem',
    position: 'relative', overflow: 'hidden',
    transition: 'transform 0.2s',
    cursor: 'default',
  }),
  nodeTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' },
  nodeName: { fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '0.95rem' },
  nodeStatusDot: (status) => ({
    width: '8px', height: '8px', borderRadius: '50%',
    background: status === 'online' ? 'var(--teal)' : status === 'warning' ? 'var(--warning)' : 'var(--danger)',
    animation: status === 'offline' ? 'none' : 'pulse 2s infinite',
    marginTop: '4px',
  }),
  nodeOutput: {
    fontFamily: 'Syne, sans-serif', fontSize: '1.5rem', fontWeight: 800,
    display: 'block', marginBottom: '4px',
  },
  nodeLabel: {
    fontFamily: 'DM Mono, monospace', fontSize: '0.65rem',
    color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block',
  },
  nodeStats: {
    display: 'flex', gap: '1rem', marginTop: '0.75rem',
    paddingTop: '0.75rem', borderTop: '1px solid var(--border)',
  },
  nodeStat: { display: 'flex', flexDirection: 'column', gap: '2px' },
  nodeStatVal: { fontSize: '0.82rem', fontWeight: 600 },
  nodeStatLabel: { fontFamily: 'DM Mono, monospace', fontSize: '0.6rem', color: 'var(--muted)' },

  // Mini spark-bar
  sparkBar: { display: 'flex', alignItems: 'flex-end', gap: '2px', height: '24px', marginTop: '0.5rem' },
  spark: (h, color) => ({
    flex: 1, height: `${h}%`, borderRadius: '1px',
    background: color, opacity: 0.7,
  }),

  alertFeed: {
    background: 'var(--surface)', border: '1px solid var(--border)',
    borderRadius: '12px', padding: '1.5rem',
  },
  alertTitle: { fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '1rem', marginBottom: '1rem' },
  alertRow: {
    display: 'flex', alignItems: 'flex-start', gap: '1rem',
    padding: '0.75rem 0', borderBottom: '1px solid var(--border)',
  },
  alertIcon: (type) => ({
    width: '28px', height: '28px', borderRadius: '6px', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '0.85rem',
    background: type === 'danger' ? 'rgba(255,95,95,0.1)' : type === 'warning' ? 'rgba(244,192,18,0.1)' : 'rgba(0,212,170,0.1)',
  }),
  alertText: { fontSize: '0.875rem', flex: 1 },
  alertTime: { fontFamily: 'DM Mono, monospace', fontSize: '0.68rem', color: 'var(--muted)', flexShrink: 0, paddingTop: '2px' },
};

const ALERTS = [
  { type: 'danger',  icon: '🔴', msg: 'Panel C-11 — Thermal hotspot detected. Temperature 78°C above threshold.', time: '11:05' },
  { type: 'warning', icon: '🟡', msg: 'Node B-22 output 18% below daily baseline. Possible soiling.', time: '10:32' },
  { type: 'success', icon: '🟢', msg: 'Zone Alpha grid sync complete. All 24 panels at optimal output.', time: '09:58' },
  { type: 'warning', icon: '🟡', msg: 'Weather alert: cloud cover >60% forecast for 14:00–17:00 today.', time: '09:30' },
  { type: 'success', icon: '🟢', msg: 'Automated cleaning cycle scheduled for Zone Beta, 18:00 tonight.', time: '08:15' },
];

const FILTERS = ['All', 'Online', 'Warning', 'Offline'];

function SparkBars({ color }) {
  const heights = [55, 70, 85, 90, 78, 95, 80, 88, 72, 91];
  return (
    <div style={s.sparkBar}>
      {heights.map((h, i) => <div key={i} style={s.spark(h, color)} />)}
    </div>
  );
}

export default function Monitoring() {
  const { nodes } = useApp();
  const [filter, setFilter] = useState('All');

  const filtered = filter === 'All' ? nodes : nodes.filter(n => n.status === filter.toLowerCase());

  const online = nodes.filter(n => n.status === 'online').length;
  const warning = nodes.filter(n => n.status === 'warning').length;
  const offline = nodes.filter(n => n.status === 'offline').length;

  return (
    <div style={s.page}>
      <div style={s.header}>
        <h2>📡 Real-time Monitoring</h2>
        <p style={s.sub}>Live telemetry across all {nodes.length} grid nodes. Auto-refreshes every 8 seconds.</p>
      </div>

      {/* Summary strip */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1rem', marginBottom: '1.5rem',
      }}>
        {[
          { label: 'Online', val: online, color: 'var(--teal)', bg: 'rgba(0,212,170,0.06)', border: 'rgba(0,212,170,0.2)' },
          { label: 'Warning', val: warning, color: 'var(--warning)', bg: 'rgba(244,192,18,0.06)', border: 'rgba(244,192,18,0.2)' },
          { label: 'Offline', val: offline, color: 'var(--danger)', bg: 'rgba(255,95,95,0.06)', border: 'rgba(255,95,95,0.2)' },
        ].map(c => (
          <div key={c.label} style={{
            background: c.bg, border: `1px solid ${c.border}`, borderRadius: '10px',
            padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', gap: '1rem',
          }}>
            <span style={{ fontFamily: 'Syne, sans-serif', fontSize: '2rem', fontWeight: 800, color: c.color }}>{c.val}</span>
            <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.72rem', color: c.color, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Nodes {c.label}</span>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div style={s.filterBar}>
        <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.7rem', color: 'var(--muted)' }}>FILTER:</span>
        {FILTERS.map(f => (
          <button key={f} style={s.filterBtn(filter === f)} onClick={() => setFilter(f)}>{f}</button>
        ))}
      </div>

      {/* Node grid */}
      <div style={s.nodesGrid}>
        {filtered.map(node => {
          const color = node.status === 'online' ? 'var(--teal)' : node.status === 'warning' ? 'var(--warning)' : 'var(--danger)';
          return (
            <div key={node.id} style={s.nodeCard(node.status)}>
              {/* Status stripe */}
              <div style={{
                position: 'absolute', top: 0, left: 0, right: 0, height: '2px',
                background: color, opacity: node.status === 'offline' ? 0.5 : 1,
              }} />

              <div style={s.nodeTop}>
                <div>
                  <div style={s.nodeName}>{node.name}</div>
                  <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.65rem', color: 'var(--muted)' }}>
                    {node.status.toUpperCase()}
                  </span>
                </div>
                <div style={s.nodeStatusDot(node.status)} />
              </div>

              <span style={s.nodeLabel}>Output</span>
              <span style={{ ...s.nodeOutput, color }}>
                {node.status === 'offline' ? '—' : `${node.output} MWh`}
              </span>

              <SparkBars color={color} />

              <div style={s.nodeStats}>
                <div style={s.nodeStat}>
                  <span style={{ ...s.nodeStatVal, color: node.efficiency > 95 ? 'var(--teal)' : 'var(--text)' }}>
                    {node.status === 'offline' ? '—' : `${node.efficiency}%`}
                  </span>
                  <span style={s.nodeStatLabel}>Efficiency</span>
                </div>
                <div style={s.nodeStat}>
                  <span style={{ ...s.nodeStatVal, color: node.temp > 45 ? 'var(--danger)' : 'var(--text)' }}>
                    {node.temp}°C
                  </span>
                  <span style={s.nodeStatLabel}>Temp</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Alert feed */}
      <div style={s.alertFeed}>
        <div style={s.alertTitle}>⚡ Alert Feed</div>
        {ALERTS.map((a, i) => (
          <div key={i} style={s.alertRow}>
            <div style={s.alertIcon(a.type)}>{a.icon}</div>
            <span style={s.alertText}>{a.msg}</span>
            <span style={s.alertTime}>{a.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
