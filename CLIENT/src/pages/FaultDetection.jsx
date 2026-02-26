import React, { useState, useCallback } from 'react';
import toast from 'react-hot-toast';

const FAULT_TYPES = {
  'micro-crack': { label: 'Micro-crack', color: 'var(--danger)', severity: 'High', desc: 'Structural damage detected in silicon layer. Immediate replacement recommended.' },
  'soiling': { label: 'Surface Soiling', color: 'var(--warning)', severity: 'Medium', desc: 'Dust or debris accumulation reducing light absorption by ~15%. Schedule cleaning.' },
  'hotspot': { label: 'Thermal Hotspot', color: 'var(--danger)', severity: 'High', desc: 'Localized overheating detected. Risk of further cell damage. Inspect immediately.' },
  'delamination': { label: 'Delamination', color: 'var(--warning)', severity: 'Medium', desc: 'EVA layer separation detected. Monitor for moisture ingress.' },
  'normal': { label: 'No Fault Detected', color: 'var(--teal)', severity: 'None', desc: 'Panel is operating within normal parameters. No action required.' },
};

const MOCK_RESULTS = [
  { fault: 'micro-crack', confidence: 94.2, location: 'Bottom-left quadrant', affectedArea: '12%' },
  { fault: 'soiling', confidence: 88.7, location: 'Full surface', affectedArea: '45%' },
  { fault: 'normal', confidence: 99.1, location: 'N/A', affectedArea: '0%' },
];

const s = {
  page: { maxWidth: '900px' },
  header: { marginBottom: '2rem' },
  sub: { color: 'var(--muted)', fontSize: '0.9rem', marginTop: '0.35rem' },

  dropzone: (drag) => ({
    border: `2px dashed ${drag ? 'var(--accent)' : 'var(--border)'}`,
    borderRadius: '16px',
    padding: '4rem 2rem',
    textAlign: 'center',
    background: drag ? 'var(--glow)' : 'var(--surface)',
    cursor: 'pointer',
    transition: 'all 0.2s',
    marginBottom: '1.5rem',
  }),
  dzIcon: { fontSize: '3rem', marginBottom: '1rem', display: 'block' },
  dzTitle: { fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '1.1rem', marginBottom: '0.5rem' },
  dzSub: { color: 'var(--muted)', fontSize: '0.85rem', marginBottom: '1.25rem', lineHeight: 1.6 },

  analyzing: {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: '12px',
    padding: '2rem',
    textAlign: 'center',
    marginBottom: '1.5rem',
  },
  spinner: {
    width: '48px', height: '48px',
    border: '3px solid var(--border)',
    borderTop: '3px solid var(--accent)',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
    margin: '0 auto 1.25rem',
  },
  analyzeSteps: {
    display: 'flex', flexDirection: 'column', gap: '0.5rem',
    maxWidth: '320px', margin: '1.25rem auto 0',
  },
  analyzeStep: (done) => ({
    display: 'flex', alignItems: 'center', gap: '10px',
    fontSize: '0.82rem',
    color: done ? 'var(--teal)' : 'var(--muted)',
    fontFamily: 'DM Mono, monospace',
  }),

  resultCard: {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: '12px',
    padding: '2rem',
    marginBottom: '1.25rem',
  },
  resultHeader: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1.25rem' },
  faultBadge: (color) => ({
    display: 'inline-block',
    padding: '0.3rem 0.9rem',
    borderRadius: '999px',
    fontSize: '0.8rem',
    fontWeight: 700,
    background: `${color}18`,
    color,
    border: `1px solid ${color}40`,
    fontFamily: 'Syne, sans-serif',
  }),
  confBar: {
    height: '8px', background: 'var(--surface2)',
    borderRadius: '4px', overflow: 'hidden', marginTop: '6px',
  },
  confFill: (pct, color) => ({
    height: '100%', width: `${pct}%`,
    background: `linear-gradient(90deg, ${color}, ${color}88)`,
    borderRadius: '4px',
    transition: 'width 1s ease',
  }),
  detailGrid: {
    display: 'grid', gridTemplateColumns: '1fr 1fr 1fr',
    gap: '1rem', marginTop: '1.25rem',
  },
  detailBox: {
    background: 'var(--surface2)',
    border: '1px solid var(--border)',
    borderRadius: '8px',
    padding: '1rem',
  },
  detailLabel: { fontFamily: 'DM Mono, monospace', fontSize: '0.65rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '4px', display: 'block' },
  detailVal: { fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '1rem' },

  historySection: {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: '12px',
    padding: '1.5rem',
    marginTop: '2rem',
  },
  histRow: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '0.75rem 0', borderBottom: '1px solid var(--border)',
    fontSize: '0.875rem',
  },
};

function AnalyzeSteps({ step }) {
  const steps = ['Preprocessing image...', 'Running CNN model...', 'Locating fault regions...', 'Generating report...'];
  return (
    <div style={s.analyzeSteps}>
      {steps.map((st, i) => (
        <div key={st} style={s.analyzeStep(i < step)}>
          <span>{i < step ? '✓' : i === step ? '◌' : '○'}</span>
          {st}
        </div>
      ))}
    </div>
  );
}

export default function FaultDetection() {
  const [drag, setDrag] = useState(false);
  const [file, setFile] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeStep, setAnalyzeStep] = useState(0);
  const [results, setResults] = useState(null);

  const handleFile = useCallback((f) => {
    if (!f) return;
    setFile(f);
    setResults(null);
    toast.success(`Image loaded: ${f.name}`);
  }, []);

  const handleDrop = (e) => {
    e.preventDefault();
    setDrag(false);
    const f = e.dataTransfer.files[0];
    if (f && f.type.startsWith('image/')) handleFile(f);
    else toast.error('Please upload an image file.');
  };

  const handleInput = (e) => {
    const f = e.target.files[0];
    if (f) handleFile(f);
  };

  const analyzeImage = async () => {
    if (!file) { toast.error('Please upload an image first.'); return; }
    setAnalyzing(true);
    setAnalyzeStep(0);
    setResults(null);

    for (let i = 0; i <= 4; i++) {
      await new Promise(r => setTimeout(r, 600));
      setAnalyzeStep(i);
    }

    const r = MOCK_RESULTS[Math.floor(Math.random() * MOCK_RESULTS.length)];
    setResults(r);
    setAnalyzing(false);
    toast.success('Analysis complete!');
  };

  const faultInfo = results ? FAULT_TYPES[results.fault] : null;

  return (
    <div style={s.page}>
      <div style={s.header}>
        <h2>🔍 Fault Detection</h2>
        <p style={s.sub}>Upload a solar panel image. Our CNN model detects faults in under 2 seconds.</p>
      </div>

      {/* Drop zone */}
      <div
        style={s.dropzone(drag)}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={handleDrop}
        onClick={() => document.getElementById('panel-upload').click()}
      >
        <input id="panel-upload" type="file" accept="image/*" style={{ display: 'none' }} onChange={handleInput} />
        <span style={s.dzIcon}>{file ? '🖼️' : '📷'}</span>
        {file ? (
          <>
            <div style={s.dzTitle}>{file.name}</div>
            <p style={s.dzSub}>{(file.size / 1024).toFixed(1)} KB · Click to change image</p>
          </>
        ) : (
          <>
            <div style={s.dzTitle}>Drag & drop a panel image</div>
            <p style={s.dzSub}>Supports JPG, PNG, TIFF — max 20MB<br />Works with thermal IR images too</p>
          </>
        )}
        <span className="tag tag-teal" style={{ fontSize: '0.65rem' }}>CNN · ResNet-50 backbone · 98.4% accuracy</span>
      </div>

      {/* Analyze button */}
      {file && !analyzing && !results && (
        <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginBottom: '1.5rem', padding: '0.9rem' }} onClick={analyzeImage}>
          ⚡ Analyze Panel
        </button>
      )}

      {/* Analyzing state */}
      {analyzing && (
        <div style={s.analyzing}>
          <div style={s.spinner} />
          <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '1rem' }}>Analyzing panel...</div>
          <p style={{ color: 'var(--muted)', fontSize: '0.82rem', marginTop: '0.5rem' }}>Running convolutional neural network inference</p>
          <AnalyzeSteps step={analyzeStep} />
        </div>
      )}

      {/* Results */}
      {results && faultInfo && (
        <>
          <div style={s.resultCard}>
            <div style={s.resultHeader}>
              <div>
                <span style={s.faultBadge(faultInfo.color)}>{faultInfo.label}</span>
                <div style={{ marginTop: '0.75rem', fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '1.15rem' }}>
                  Analysis Complete
                </div>
                <p style={{ color: 'var(--muted)', fontSize: '0.85rem', marginTop: '0.35rem', maxWidth: '400px', lineHeight: 1.6 }}>
                  {faultInfo.desc}
                </p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.7rem', color: 'var(--muted)', display: 'block', marginBottom: '4px' }}>CONFIDENCE</span>
                <span style={{ fontFamily: 'Syne, sans-serif', fontSize: '2.2rem', fontWeight: 800, color: faultInfo.color }}>
                  {results.confidence}%
                </span>
                <div style={s.confBar}>
                  <div style={s.confFill(results.confidence, faultInfo.color)} />
                </div>
              </div>
            </div>

            <div style={s.detailGrid}>
              <div style={s.detailBox}>
                <span style={s.detailLabel}>Severity</span>
                <span style={{ ...s.detailVal, color: faultInfo.color }}>{faultInfo.severity}</span>
              </div>
              <div style={s.detailBox}>
                <span style={s.detailLabel}>Location</span>
                <span style={s.detailVal}>{results.location}</span>
              </div>
              <div style={s.detailBox}>
                <span style={s.detailLabel}>Affected Area</span>
                <span style={s.detailVal}>{results.affectedArea}</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <button className="btn btn-primary" onClick={() => { setFile(null); setResults(null); }}>
              Analyze another
            </button>
            <button className="btn btn-ghost">Download report →</button>
          </div>
        </>
      )}

      {/* History */}
      <div style={s.historySection}>
        <h3 style={{ fontFamily: 'Syne, sans-serif', marginBottom: '1rem', fontSize: '1rem' }}>Recent Analyses</h3>
        {[
          { panel: 'Panel A-07', fault: 'Micro-crack', severity: 'High', time: '09:14', conf: '94.2%' },
          { panel: 'Panel B-22', fault: 'Soiling', severity: 'Medium', time: '10:32', conf: '88.7%' },
          { panel: 'Panel D-15', fault: 'No Fault', severity: 'None', time: '11:45', conf: '99.1%' },
        ].map((r, i) => (
          <div key={i} style={s.histRow}>
            <span style={{ fontWeight: 600 }}>{r.panel}</span>
            <span style={{ color: 'var(--muted)', fontFamily: 'DM Mono, monospace', fontSize: '0.75rem' }}>{r.fault}</span>
            <span style={{
              color: r.severity === 'High' ? 'var(--danger)' : r.severity === 'None' ? 'var(--teal)' : 'var(--warning)',
              fontFamily: 'DM Mono, monospace', fontSize: '0.72rem',
            }}>{r.severity}</span>
            <span style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>{r.conf} confidence</span>
            <span style={{ color: 'var(--muted)', fontFamily: 'DM Mono, monospace', fontSize: '0.72rem' }}>Today {r.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
