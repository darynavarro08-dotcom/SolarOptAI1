import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const styles = {
  page: { minHeight: '100vh', position: 'relative' },
  nav: {
    position: 'sticky', top: 0, zIndex: 100,
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '0 2.5rem', height: '64px',
    background: 'rgba(5,10,14,0.9)',
    backdropFilter: 'blur(12px)',
    borderBottom: '1px solid var(--border)',
  },
  logo: {
    display: 'flex', alignItems: 'center', gap: '10px',
    fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '1.2rem',
    textDecoration: 'none', color: 'var(--text)',
  },
  logoIcon: {
    width: '36px', height: '36px',
    background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
    borderRadius: '8px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '1.1rem',
    boxShadow: '0 0 16px rgba(244,160,18,0.4)',
  },
  navLinks: { display: 'flex', alignItems: 'center', gap: '2rem', listStyle: 'none' },
  navLink: { color: 'var(--muted)', fontSize: '0.875rem', fontWeight: 500, textDecoration: 'none' },

  hero: { maxWidth: '1100px', margin: '0 auto', padding: '8rem 2.5rem 5rem' },
  tag: {
    display: 'inline-flex', alignItems: 'center', gap: '8px',
    fontFamily: 'DM Mono, monospace', fontSize: '0.72rem',
    color: 'var(--teal)',
    border: '1px solid rgba(0,212,170,0.25)',
    background: 'rgba(0,212,170,0.06)',
    padding: '0.35rem 1rem', borderRadius: '999px', marginBottom: '2rem',
    letterSpacing: '0.04em',
    animation: 'fadeUp 0.5s ease both',
  },
  tagDot: {
    width: '6px', height: '6px', background: 'var(--teal)',
    borderRadius: '50%', animation: 'pulse 2s infinite',
  },
  h1: {
    fontFamily: 'Syne, sans-serif', fontWeight: 800,
    fontSize: 'clamp(2.8rem, 6vw, 5rem)',
    lineHeight: 1.02, letterSpacing: '-2px',
    marginBottom: '1.5rem',
    animation: 'fadeUp 0.5s 0.1s ease both',
  },
  heroP: {
    fontSize: '1.1rem', color: 'var(--muted)',
    maxWidth: '500px', lineHeight: 1.7, marginBottom: '2.5rem',
    animation: 'fadeUp 0.5s 0.2s ease both',
  },
  actions: {
    display: 'flex', gap: '1rem', flexWrap: 'wrap',
    animation: 'fadeUp 0.5s 0.3s ease both',
  },

  statsBar: {
    maxWidth: '1100px', margin: '0 auto 5rem', padding: '0 2.5rem',
    display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '1px', background: 'var(--border)',
    border: '1px solid var(--border)', borderRadius: '12px', overflow: 'hidden',
  },
  stat: { background: 'var(--surface)', padding: '1.75rem 1.5rem' },
  statNum: { fontFamily: 'Syne, sans-serif', fontSize: '2rem', fontWeight: 800, color: 'var(--accent)', display: 'block' },
  statLabel: { fontSize: '0.75rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '4px', display: 'block' },

  features: { maxWidth: '1100px', margin: '0 auto 6rem', padding: '0 2.5rem' },
  featGrid: { display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '1.25rem', marginTop: '2rem' },
  featCard: {
    background: 'var(--surface)', border: '1px solid var(--border)',
    borderRadius: '14px', padding: '2rem', cursor: 'default',
    transition: 'border-color 0.3s, transform 0.3s',
    position: 'relative', overflow: 'hidden',
  },
  featIcon: {
    width: '48px', height: '48px',
    background: 'var(--surface2)', border: '1px solid var(--border)',
    borderRadius: '10px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '1.4rem', marginBottom: '1.25rem',
  },

  steps: {
    maxWidth: '1100px', margin: '0 auto 6rem', padding: '0 2.5rem',
  },
  stepGrid: {
    display: 'grid', gridTemplateColumns: 'repeat(4,1fr)',
    gap: '1px', background: 'var(--border)',
    border: '1px solid var(--border)', borderRadius: '12px', overflow: 'hidden',
    marginTop: '2rem',
  },
  step: { background: 'var(--surface)', padding: '2rem 1.5rem' },
  stepNum: {
    fontFamily: 'Syne, sans-serif', fontSize: '3rem', fontWeight: 800,
    color: 'var(--surface2)', lineHeight: 1, marginBottom: '1rem',
    WebkitTextStroke: '1px var(--border)',
  },
  stepH: { fontFamily: 'Syne, sans-serif', fontSize: '0.9rem', fontWeight: 700, color: 'var(--accent)', marginBottom: '0.5rem' },
  stepP: { fontSize: '0.82rem', color: 'var(--muted)', lineHeight: 1.6 },

  footer: {
    borderTop: '1px solid var(--border)',
    padding: '2rem 2.5rem',
    maxWidth: '1100px', margin: '0 auto',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  },
};

const FEATURES = [
  { icon: '🗺️', title: 'Optimal Site Placement', desc: 'Gradient Boost model analyzes geographic and meteorological data to pinpoint highest-yield locations for solar panel installations.', tag: 'GRADIENT BOOST · GEO AI' },
  { icon: '🔍', title: 'AI Fault Detection', desc: 'CNN model instantly identifies micro-cracks, soiling, hotspots, and delamination from uploaded panel images with 98.4% accuracy.', tag: 'CNN · COMPUTER VISION' },
  { icon: '📈', title: 'Energy Forecasting', desc: 'Real-time weather from Meteomatics API generates 72-hour solar production forecasts, enabling proactive grid balancing.', tag: 'METEOMATICS API · ML' },
  { icon: '📡', title: 'Real-time Monitoring', desc: 'Live dashboards aggregate output across all grid nodes. Detect anomalies the moment they appear with automatic alerts.', tag: 'REAL-TIME · WEBSOCKET' },
];

const STEPS = [
  { num: '01', title: 'Connect Your Grid', desc: 'Integrate via API in minutes. No hardware changes required.' },
  { num: '02', title: 'Ingest Live Data', desc: 'SolarOptAI pulls real-time weather and fuses it with your telemetry.' },
  { num: '03', title: 'AI Analysis', desc: 'CNN and Gradient Boost models run continuously every 15 minutes.' },
  { num: '04', title: 'Act on Insights', desc: 'Get actionable alerts, heatmaps, and deploy teams where it matters.' },
];

export default function Landing() {
  const navigate = useNavigate();
  const [hoveredFeat, setHoveredFeat] = useState(null);

  return (
    <div style={styles.page}>
      {/* Nav */}
      <nav style={styles.nav}>
        <div style={styles.logo}>
          <div style={styles.logoIcon}>⚡</div>
          Solar<span style={{ color: 'var(--accent)' }}>Opt</span>AI
        </div>
        <ul style={styles.navLinks}>
          {['Dashboard', 'Fault Detection', 'Forecasting', 'Monitoring'].map(l => (
            <li key={l}><a href="#" style={styles.navLink}>{l}</a></li>
          ))}
          <li>
            <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>
              Launch App →
            </button>
          </li>
        </ul>
      </nav>

      {/* Hero */}
      <section style={styles.hero}>
        <div style={styles.tag}>
          <div style={styles.tagDot} />
          AI-Powered Solar Grid Intelligence · v2.0
        </div>
        <h1 style={styles.h1}>
          Optimize every watt of{' '}
          <span style={{
            background: 'linear-gradient(90deg, var(--accent), var(--accent2))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}>
            solar energy
          </span>
          {' '}with AI precision.
        </h1>
        <p style={styles.heroP}>
          SolarOptAI uses real-time weather data, CNN fault detection, and predictive
          forecasting to help grid operators maximize solar efficiency at scale.
        </p>
        <div style={styles.actions}>
          <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>
            Open Dashboard →
          </button>
          <button className="btn btn-ghost" onClick={() => navigate('/fault-detection')}>
            Try Fault Detection
          </button>
        </div>
      </section>

      {/* Stats */}
      <div style={styles.statsBar}>
        {[['98.4%','Fault Detection Accuracy'],['3.2×','Energy Yield Improvement'],['< 2s','Analysis Latency'],['50 GW','Capacity Monitored']].map(([n,l]) => (
          <div key={l} style={styles.stat}>
            <span style={styles.statNum}>{n}</span>
            <span style={styles.statLabel}>{l}</span>
          </div>
        ))}
      </div>

      {/* Features */}
      <section style={styles.features}>
        <h2>Everything your grid team needs.</h2>
        <p style={{ color: 'var(--muted)', marginTop: '0.5rem', fontSize: '0.95rem' }}>
          Four AI-powered modules, one unified platform for smarter solar operations.
        </p>
        <div style={styles.featGrid}>
          {FEATURES.map((f, i) => (
            <div
              key={f.title}
              style={{
                ...styles.featCard,
                borderColor: hoveredFeat === i ? 'rgba(244,160,18,0.35)' : 'var(--border)',
                transform: hoveredFeat === i ? 'translateY(-3px)' : 'none',
              }}
              onMouseEnter={() => setHoveredFeat(i)}
              onMouseLeave={() => setHoveredFeat(null)}
            >
              {hoveredFeat === i && (
                <div style={{
                  position: 'absolute', top: 0, left: 0, right: 0, height: '2px',
                  background: 'linear-gradient(90deg, var(--accent), var(--accent2))',
                }} />
              )}
              <div style={styles.featIcon}>{f.icon}</div>
              <h3 style={{ marginBottom: '0.6rem' }}>{f.title}</h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--muted)', lineHeight: 1.65 }}>{f.desc}</p>
              <span className="tag tag-teal" style={{ marginTop: '1rem', fontSize: '0.65rem' }}>{f.tag}</span>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section style={styles.steps}>
        <h2>How SolarOptAI works</h2>
        <div style={styles.stepGrid}>
          {STEPS.map(s => (
            <div key={s.num} style={styles.step}>
              <div style={styles.stepNum}>{s.num}</div>
              <h4 style={styles.stepH}>{s.title}</h4>
              <p style={styles.stepP}>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer style={styles.footer}>
        <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '1rem', color: 'var(--muted)' }}>
          Solar<span style={{ color: 'var(--accent)' }}>Opt</span>AI
        </span>
        <p style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Built for grid operators who demand precision.</p>
        <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.7rem', color: 'var(--muted)' }}>v2.0.0 · MERN Stack · MIT</span>
      </footer>
    </div>
  );
}
