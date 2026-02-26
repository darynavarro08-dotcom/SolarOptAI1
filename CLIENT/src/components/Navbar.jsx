import React from 'react';
import { useApp } from '../context/AppContext';

const styles = {
  nav: {
    height: '60px',
    background: 'rgba(5,10,14,0.9)',
    backdropFilter: 'blur(12px)',
    borderBottom: '1px solid var(--border)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 1.75rem',
    position: 'sticky',
    top: 0,
    zIndex: 50,
  },
  left: { display: 'flex', alignItems: 'center', gap: '1rem' },
  menuBtn: {
    background: 'var(--surface2)',
    border: '1px solid var(--border)',
    color: 'var(--text2)',
    borderRadius: '6px',
    width: '32px',
    height: '32px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    fontSize: '1rem',
  },
  breadcrumb: {
    fontFamily: 'DM Mono, monospace',
    fontSize: '0.75rem',
    color: 'var(--muted)',
  },
  right: { display: 'flex', alignItems: 'center', gap: '1rem' },
  liveChip: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontFamily: 'DM Mono, monospace',
    fontSize: '0.7rem',
    color: 'var(--teal)',
    background: 'rgba(0,212,170,0.06)',
    border: '1px solid rgba(0,212,170,0.2)',
    padding: '0.3rem 0.75rem',
    borderRadius: '999px',
  },
  dot: {
    width: '6px', height: '6px',
    background: 'var(--teal)',
    borderRadius: '50%',
    animation: 'pulse 2s infinite',
  },
  updateText: {
    fontSize: '0.72rem',
    color: 'var(--muted)',
    fontFamily: 'DM Mono, monospace',
  },
  avatar: {
    width: '32px', height: '32px',
    background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.8rem',
    fontWeight: '700',
    color: '#000',
    cursor: 'pointer',
  },
};

export default function Navbar() {
  const { sidebarOpen, setSidebarOpen, lastUpdated } = useApp();

  const timeStr = lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  return (
    <nav style={styles.nav}>
      <div style={styles.left}>
        <button style={styles.menuBtn} onClick={() => setSidebarOpen(o => !o)}>
          {sidebarOpen ? '✕' : '☰'}
        </button>
        <span style={styles.breadcrumb}>SolarOptAI / dashboard</span>
      </div>

      <div style={styles.right}>
        <div style={styles.liveChip}>
          <div style={styles.dot} />
          LIVE · {timeStr}
        </div>
        <span style={styles.updateText}>Auto-refresh 8s</span>
        <div style={styles.avatar}>GW</div>
      </div>
    </nav>
  );
}
