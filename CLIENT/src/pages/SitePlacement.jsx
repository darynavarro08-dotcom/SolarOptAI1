import React, { useState } from 'react';

const ZONES = [
  { id: 1, name: 'Zone Alpha', lat: 32.5, lng: -110.3, score: 94, irradiance: 892, area: '12.4 ha', capacity: '8.2 MW', terrain: 'Flat desert', status: 'optimal' },
  { id: 2, name: 'Zone Beta',  lat: 32.8, lng: -110.8, score: 87, irradiance: 851, area: '9.1 ha',  capacity: '6.0 MW', terrain: 'Slight slope', status: 'optimal' },
  { id: 3, name: 'Zone Gamma', lat: 32.2, lng: -110.6, score: 76, irradiance: 804, area: '7.8 ha',  capacity: '5.1 MW', terrain: 'Mixed', status: 'suitable' },
  { id: 4, name: 'Zone Delta', lat: 33.1, lng: -110.1, score: 61, irradiance: 742, area: '15.2 ha', capacity: '4.8 MW', terrain: 'Hilly', status: 'marginal' },
  { id: 5, name: 'Zone Epsilon',lat: 31.9, lng: -111.0, score: 89, irradiance: 866, area: '11.0 ha', capacity: '7.3 MW', terrain: 'Flat', status: 'optimal' },
];

const STATUS_COLOR = { optimal: 'var(--teal)', suitable: 'var(--accent)', marginal: 'var(--warning)' };
const STATUS_BG = { optimal: 'rgba(0,212,170,0.08)', suitable: 'rgba(244,160,18,0.08)', marginal: 'rgba(244,192,18,0.08)' };

const s = {
  page: { maxWidth: '1100px' },
  header: { marginBottom: '2rem' },
  sub: { color: 'var(--muted)', fontSize: '0.9rem', marginTop: '0.35rem' },

  layout: { display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.5rem' },

  mapCard: {
    background: 'var(--surface)', border: '1px solid var(--border)',
    borderRadius: '12px', overflow: 'hidden',
  },
  mapTopbar: {
    background: 'var(--surface2)', borderBottom: '1px solid var(--border)',
    padding: '0.75rem 1.25rem',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  },
  mapTitle: { fontFamily: 'DM Mono, monospace', fontSize: '0.72rem', color: 'var(--muted)' },
  mapBody: {
    position: 'relative', height: '500px',
    background: '#070f15',
    overflow: 'hidden',
  },
  mapGrid: {
    position: 'absolute', inset: 0,
    backgroundImage: `
      linear-gradient(rgba(30,48,64,0.5) 1px, transparent 1px),
      linear-gradient(90deg, rgba(30,48,64,0.5) 1px, transparent 1px)
    `,
    backgroundSize: '32px 32px',
  },

  sidebar: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  zoneCard: (active, status) => ({
    background: active ? STATUS_BG[status] : 'var(--surface)',
    border: `1px solid ${active ? STATUS_COLOR[status] + '50' : 'var(--border)'}`,
    borderRadius: '10px', padding: '1.25rem', cursor: 'pointer',
    transition: 'all 0.2s',
  }),
  zoneHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' },
  zoneName: { fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '0.95rem' },
  scoreBar: { height: '4px', background: 'var(--surface2)', borderRadius: '2px', marginTop: '0.75rem', overflow: 'hidden' },
  scoreFill: (pct, color) => ({
    height: '100%', width: `${pct}%`,
    background: color, borderRadius: '2px',
    transition: 'width 0.6s ease',
  }),
  zoneDetails: {
    marginTop: '0.75rem',
    display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem',
  },
  zoneDetailItem: {
    background: 'var(--surface2)', border: '1px solid var(--border)',
    borderRadius: '6px', padding: '0.5rem 0.75rem',
  },
  zdLabel: { fontFamily: 'DM Mono, monospace', fontSize: '0.6rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block' },
  zdVal: { fontSize: '0.82rem', fontWeight: 600, display: 'block', marginTop: '2px' },

  legend: {
    background: 'var(--surface)', border: '1px solid var(--border)',
    borderRadius: '10px', padding: '1.25rem',
  },
  legendTitle: { fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.75rem' },
  legendItem: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', marginBottom: '0.5rem' },
  legendDot: (color) => ({
    width: '10px', height: '10px', borderRadius: '50%',
    background: color, flexShrink: 0,
  }),
};

// Heatmap pin positioned on canvas
function HeatPin({ zone, active, onClick }) {
  // Map lat/lng to percentage position (rough)
  const x = ((zone.lng + 111.5) / 1.5) * 100;
  const y = ((33.5 - zone.lat) / 1.5) * 100;
  const color = STATUS_COLOR[zone.status];

  return (
    <div
      onClick={() => onClick(zone.id)}
      style={{
        position: 'absolute',
        left: `${Math.min(90, Math.max(5, x))}%`,
        top: `${Math.min(90, Math.max(5, y))}%`,
        transform: 'translate(-50%, -50%)',
        cursor: 'pointer',
        zIndex: 2,
      }}
    >
      {/* Halo */}
      <div style={{
        position: 'absolute',
        inset: '-24px',
        borderRadius: '50%',
        background: `radial-gradient(circle, ${color}30 0%, transparent 70%)`,
        filter: 'blur(8px)',
      }} />
      {/* Pin */}
      <div style={{
        width: active ? '16px' : '12px',
        height: active ? '16px' : '12px',
        background: color,
        border: `2px solid ${active ? '#fff' : color}`,
        borderRadius: '50%',
        position: 'relative',
        zIndex: 2,
        boxShadow: active ? `0 0 12px ${color}` : 'none',
        transition: 'all 0.2s',
      }} />
      {active && (
        <div style={{
          position: 'absolute', top: '120%', left: '50%', transform: 'translateX(-50%)',
          background: 'var(--surface2)', border: '1px solid var(--border)',
          borderRadius: '6px', padding: '0.35rem 0.6rem',
          fontFamily: 'DM Mono, monospace', fontSize: '0.65rem', color: 'var(--text)',
          whiteSpace: 'nowrap', zIndex: 10,
        }}>
          {zone.name} · Score {zone.score}
        </div>
      )}
    </div>
  );
}

export default function SitePlacement() {
  const [activeZone, setActiveZone] = useState(1);
  const selected = ZONES.find(z => z.id === activeZone);

  return (
    <div style={s.page}>
      <div style={s.header}>
        <h2>🗺️ Optimal Site Placement</h2>
        <p style={s.sub}>Gradient Boost model ranks candidate locations by solar yield potential.</p>
      </div>

      <div style={s.layout}>
        {/* Map */}
        <div style={s.mapCard}>
          <div style={s.mapTopbar}>
            <span style={s.mapTitle}>📍 Candidate Zones — Sonoran Region</span>
            <span className="tag tag-teal" style={{ fontSize: '0.65rem' }}>Gradient Boost · GEO AI</span>
          </div>
          <div style={s.mapBody}>
            <div style={s.mapGrid} />
            {/* Axis labels */}
            <span style={{ position: 'absolute', bottom: '8px', right: '12px', fontFamily: 'DM Mono, monospace', fontSize: '0.65rem', color: 'var(--muted)' }}>
              lat 31.9–33.1 · lng -111.0–-110.1
            </span>
            {ZONES.map(z => (
              <HeatPin key={z.id} zone={z} active={activeZone === z.id} onClick={setActiveZone} />
            ))}
          </div>

          {/* Selected zone detail */}
          {selected && (
            <div style={{ padding: '1.25rem', borderTop: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '1rem' }}>{selected.name}</h3>
                <span style={{
                  padding: '0.2rem 0.7rem', borderRadius: '999px', fontSize: '0.7rem', fontWeight: 700,
                  fontFamily: 'DM Mono, monospace', textTransform: 'uppercase',
                  color: STATUS_COLOR[selected.status],
                  background: `${STATUS_COLOR[selected.status]}18`,
                  border: `1px solid ${STATUS_COLOR[selected.status]}40`,
                }}>{selected.status}</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '0.75rem' }}>
                {[
                  { label: 'Opt. Score', val: `${selected.score}/100` },
                  { label: 'Irradiance', val: `${selected.irradiance} W/m²` },
                  { label: 'Capacity', val: selected.capacity },
                  { label: 'Area', val: selected.area },
                ].map(d => (
                  <div key={d.label} style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: '8px', padding: '0.75rem' }}>
                    <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.62rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: '4px' }}>{d.label}</span>
                    <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '0.95rem' }}>{d.val}</span>
                  </div>
                ))}
              </div>
              <p style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: 'var(--muted)' }}>Terrain: {selected.terrain}</p>
            </div>
          )}
        </div>

        {/* Zone list */}
        <div style={s.sidebar}>
          <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '0.95rem', color: 'var(--muted)' }}>
            RANKED ZONES
          </h3>
          {ZONES.sort((a,b) => b.score - a.score).map(zone => (
            <div key={zone.id} style={s.zoneCard(activeZone === zone.id, zone.status)} onClick={() => setActiveZone(zone.id)}>
              <div style={s.zoneHeader}>
                <span style={s.zoneName}>{zone.name}</span>
                <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '1.1rem', color: STATUS_COLOR[zone.status] }}>
                  {zone.score}
                </span>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.7rem', color: 'var(--muted)' }}>{zone.irradiance} W/m²</span>
                <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.7rem', color: 'var(--muted)' }}>{zone.capacity}</span>
              </div>
              <div style={s.scoreBar}>
                <div style={s.scoreFill(zone.score, STATUS_COLOR[zone.status])} />
              </div>
            </div>
          ))}

          {/* Legend */}
          <div style={s.legend}>
            <div style={s.legendTitle}>Score Legend</div>
            {[['var(--teal)','Optimal (80–100)'],['var(--accent)','Suitable (60–79)'],['var(--warning)','Marginal (40–59)']].map(([c,l]) => (
              <div key={l} style={s.legendItem}>
                <div style={s.legendDot(c)} />
                <span style={{ fontSize: '0.78rem', color: 'var(--text2)' }}>{l}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
