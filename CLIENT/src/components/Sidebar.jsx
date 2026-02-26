import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const NAV_ITEMS = [
  { path: '/dashboard',       icon: '⚡', label: 'Dashboard' },
  { path: '/fault-detection', icon: '🔍', label: 'Fault Detection' },
  { path: '/forecast',        icon: '📈', label: 'Energy Forecast' },
  { path: '/site-placement',  icon: '🗺️', label: 'Site Placement' },
  { path: '/monitoring',      icon: '📡', label: 'Monitoring' },
];

const s = {
  sidebar: (open) => ({
    width: open ? '220px' : '0',
    minWidth: open ? '220px' : '0',
    overflow: 'hidden',
    background: 'var(--surface)',
    borderRight: '1px solid var(--border)',
    display: 'flex',
    flexDirection: 'column',
    transition: 'min-width 0.25s ease, width 0.25s ease',
    position: 'relative',
    zIndex: 40,
  }),
  inner: {
    width: '220px',
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    padding: '1.25rem 0',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '0 1.25rem 1.5rem',
    borderBottom: '1px solid var(--border)',
    marginBottom: '1rem',
    textDecoration: 'none',
  },
  logoIcon: {
    width: '34px', height: '34px',
    background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1rem',
    boxShadow: '0 0 12px rgba(244,160,18,0.35)',
    flexShrink: 0,
  },
  logoText: {
    fontFamily: 'Syne, sans-serif',
    fontWeight: 800,
    fontSize: '1.05rem',
    color: 'var(--text)',
    whiteSpace: 'nowrap',
  },
  logoSub: {
    fontFamily: 'DM Mono, monospace',
    fontSize: '0.6rem',
    color: 'var(--muted)',
    letterSpacing: '0.08em',
    display: 'block',
  },
  sectionLabel: {
    fontFamily: 'DM Mono, monospace',
    fontSize: '0.62rem',
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
    color: 'var(--muted)',
    padding: '0.5rem 1.25rem',
    marginBottom: '0.25rem',
  },
  navItem: (active) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '0.6rem 1.25rem',
    margin: '2px 0.5rem',
    borderRadius: '8px',
    fontSize: '0.875rem',
    fontWeight: active ? '600' : '400',
    color: active ? 'var(--accent)' : 'var(--text2)',
    background: active ? 'rgba(244,160,18,0.1)' : 'transparent',
    border: active ? '1px solid rgba(244,160,18,0.15)' : '1px solid transparent',
    textDecoration: 'none',
    transition: 'all 0.15s',
    whiteSpace: 'nowrap',
  }),
  navIcon: { fontSize: '1rem', width: '20px', textAlign: 'center' },
  footer: {
    marginTop: 'auto',
    padding: '1rem 1.25rem',
    borderTop: '1px solid var(--border)',
  },
  footerVersion: {
    fontFamily: 'DM Mono, monospace',
    fontSize: '0.65rem',
    color: 'var(--muted)',
    display: 'block',
    marginBottom: '0.75rem',
  },
  footerBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '0.8rem',
    color: 'var(--muted)',
    background: 'var(--surface2)',
    border: '1px solid var(--border)',
    borderRadius: '6px',
    padding: '0.5rem 0.75rem',
    cursor: 'pointer',
    width: '100%',
    transition: 'color 0.15s',
    whiteSpace: 'nowrap',
  },
};

export default function Sidebar() {
  const { sidebarOpen } = useApp();
  const navigate = useNavigate();

  return (
    <aside style={s.sidebar(sidebarOpen)}>
      <div style={s.inner}>
        {/* Logo */}
        <a href="/" style={s.logo}>
          <div style={s.logoIcon}>⚡</div>
          <div>
            <span style={s.logoText}>
              Solar<span style={{ color: 'var(--accent)' }}>Opt</span>AI
            </span>
            <span style={s.logoSub}>v2.0 · GRID INTELLIGENCE</span>
          </div>
        </a>

        {/* Nav */}
        <span style={s.sectionLabel}>Navigation</span>
        {NAV_ITEMS.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            style={({ isActive }) => s.navItem(isActive)}
          >
            <span style={s.navIcon}>{item.icon}</span>
            {item.label}
          </NavLink>
        ))}

        {/* Footer */}
        <div style={s.footer}>
          <span style={s.footerVersion}>SolarOptAI v2.0.0 · MERN</span>
          <button
            style={s.footerBtn}
            onClick={() => navigate('/')}
          >
            ← Back to Home
          </button>
        </div>
      </div>
    </aside>
  );
}
