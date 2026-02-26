import React, { useState } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line, ReferenceLine
} from 'recharts';

// Generate 72h forecast data
const generateForecast = () => {
  const data = [];
  const now = new Date();
  for (let h = 0; h < 72; h++) {
    const date = new Date(now.getTime() + h * 3600000);
    const hourOfDay = date.getHours();
    const dayOfWeek = date.getDay();
    const isSunny = dayOfWeek !== 0; // Sunday = cloudy
    const basePeak = isSunny ? 14 : 9;
    const sun = hourOfDay >= 6 && hourOfDay <= 18
      ? Math.sin(((hourOfDay - 6) / 12) * Math.PI) * basePeak + (Math.random() - 0.5)
      : 0;
    data.push({
      label: `${date.toLocaleDateString('en', { weekday: 'short', month: 'numeric', day: 'numeric' })} ${String(hourOfDay).padStart(2,'0')}:00`,
      hour: h,
      output: Math.max(0, +sun.toFixed(2)),
      lower: Math.max(0, +(sun * 0.88).toFixed(2)),
      upper: Math.max(0, +(sun * 1.12).toFixed(2)),
      weather: h < 24 ? 'Sunny' : h < 48 ? 'Partly Cloudy' : 'Overcast',
      temp: (22 + Math.random() * 8).toFixed(0),
      cloud: h < 24 ? 10 : h < 48 ? 45 : 75,
    });
  }
  return data;
};

const FORECAST_DATA = generateForecast();

const WEATHER_ICONS = { 'Sunny': '☀️', 'Partly Cloudy': '⛅', 'Overcast': '☁️' };

const s = {
  page: { maxWidth: '1100px' },
  header: { marginBottom: '2rem' },
  sub: { color: 'var(--muted)', fontSize: '0.9rem', marginTop: '0.35rem' },

  dayCards: {
    display: 'grid', gridTemplateColumns: 'repeat(3,1fr)',
    gap: '1rem', marginBottom: '2rem',
  },
  dayCard: (active) => ({
    background: active ? 'rgba(244,160,18,0.08)' : 'var(--surface)',
    border: `1px solid ${active ? 'rgba(244,160,18,0.35)' : 'var(--border)'}`,
    borderRadius: '12px',
    padding: '1.25rem',
    cursor: 'pointer',
    transition: 'all 0.2s',
  }),
  dayLabel: { fontFamily: 'DM Mono, monospace', fontSize: '0.7rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.5rem', display: 'block' },
  dayMwh: { fontFamily: 'Syne, sans-serif', fontSize: '1.6rem', fontWeight: 800, marginBottom: '4px' },
  dayWeather: { fontSize: '0.8rem', color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '0.5rem' },

  chartCard: {
    background: 'var(--surface)', border: '1px solid var(--border)',
    borderRadius: '12px', padding: '1.5rem', marginBottom: '1.5rem',
  },
  chartTitle: { fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '1rem', marginBottom: '0.25rem' },
  chartSub: { fontSize: '0.78rem', color: 'var(--muted)', marginBottom: '1.25rem', display: 'block' },

  meteomatics: {
    background: 'var(--surface)', border: '1px solid var(--border)',
    borderRadius: '12px', padding: '1.5rem',
    display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '1rem',
  },
  weatherStat: {
    background: 'var(--surface2)', border: '1px solid var(--border)',
    borderRadius: '8px', padding: '1rem', textAlign: 'center',
  },
  wIcon: { fontSize: '1.75rem', display: 'block', marginBottom: '0.5rem' },
  wVal: { fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '1.25rem', display: 'block' },
  wLabel: { fontFamily: 'DM Mono, monospace', fontSize: '0.65rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: '4px', display: 'block' },
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--surface2)', border: '1px solid var(--border)',
      borderRadius: '8px', padding: '0.75rem 1rem',
      fontFamily: 'DM Mono, monospace', fontSize: '0.75rem',
    }}>
      <p style={{ color: 'var(--muted)', marginBottom: '4px', fontSize: '0.65rem' }}>{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color || 'var(--accent)' }}>
          {p.name}: {p.value?.toFixed(2)} MWh
        </p>
      ))}
    </div>
  );
};

export default function EnergyForecast() {
  const [activeDay, setActiveDay] = useState(0);

  const days = [
    { label: 'Today', mwh: 14.2, peak: 3.8, weather: 'Sunny', conf: 96 },
    { label: 'Tomorrow', mwh: 11.8, peak: 3.1, weather: 'Partly Cloudy', conf: 88 },
    { label: 'In 2 days', mwh: 7.4, peak: 1.9, weather: 'Overcast', conf: 74 },
  ];

  const chartSlice = FORECAST_DATA.slice(activeDay * 24, activeDay * 24 + 24).filter(d => d.output > 0);

  return (
    <div style={s.page}>
      <div style={s.header}>
        <h2>📈 Energy Forecast</h2>
        <p style={s.sub}>72-hour solar production forecast powered by Meteomatics API + ML models</p>
      </div>

      {/* Day selector */}
      <div style={s.dayCards}>
        {days.map((d, i) => (
          <div key={d.label} style={s.dayCard(activeDay === i)} onClick={() => setActiveDay(i)}>
            <span style={s.dayLabel}>{d.label} · {WEATHER_ICONS[d.weather]} {d.weather}</span>
            <div style={{ ...s.dayMwh, color: i === 0 ? 'var(--teal)' : i === 1 ? 'var(--accent)' : 'var(--muted)' }}>
              {d.mwh} MWh
            </div>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
              <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.7rem', color: 'var(--muted)' }}>Peak {d.peak} MW</span>
              <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.7rem', color: d.conf > 90 ? 'var(--teal)' : d.conf > 80 ? 'var(--accent)' : 'var(--muted)' }}>
                {d.conf}% confidence
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Main forecast chart */}
      <div style={s.chartCard}>
        <div style={s.chartTitle}>Hourly Production Forecast — {days[activeDay].label}</div>
        <span style={s.chartSub}>Predicted output with 95% confidence interval (MWh)</span>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={chartSlice} margin={{ top: 4, right: 0, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="fg1" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f4a012" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#f4a012" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="fg2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00d4aa" stopOpacity={0.1} />
                <stop offset="95%" stopColor="#00d4aa" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="var(--border)" strokeDasharray="4 4" vertical={false} />
            <XAxis dataKey="label" tick={{ fill: 'var(--muted)', fontSize: 9, fontFamily: 'DM Mono' }} tickLine={false} axisLine={false}
              tickFormatter={v => v.split(' ').slice(-1)[0]} />
            <YAxis tick={{ fill: 'var(--muted)', fontSize: 10, fontFamily: 'DM Mono' }} tickLine={false} axisLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="upper" name="Upper bound" stroke="transparent" fill="url(#fg2)" />
            <Area type="monotone" dataKey="lower" name="Lower bound" stroke="transparent" fill="var(--bg)" />
            <Area type="monotone" dataKey="output" name="Forecast" stroke="#f4a012" strokeWidth={2.5} fill="url(#fg1)" dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* 72h overview */}
      <div style={s.chartCard}>
        <div style={s.chartTitle}>72-Hour Overview</div>
        <span style={s.chartSub}>Full 3-day forecast horizon</span>
        <ResponsiveContainer width="100%" height={160}>
          <LineChart data={FORECAST_DATA} margin={{ top: 4, right: 0, left: -20, bottom: 0 }}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="4 4" vertical={false} />
            <XAxis dataKey="hour" tick={{ fill: 'var(--muted)', fontSize: 9, fontFamily: 'DM Mono' }} tickLine={false} axisLine={false}
              tickFormatter={v => v % 24 === 0 ? `Day ${Math.floor(v/24)+1}` : ''} />
            <YAxis tick={{ fill: 'var(--muted)', fontSize: 9, fontFamily: 'DM Mono' }} tickLine={false} axisLine={false} />
            <ReferenceLine x={24} stroke="var(--border2)" strokeDasharray="4 4" />
            <ReferenceLine x={48} stroke="var(--border2)" strokeDasharray="4 4" />
            <Tooltip content={<CustomTooltip />} />
            <Line type="monotone" dataKey="output" name="Forecast" stroke="#f4a012" strokeWidth={1.5} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Live weather from Meteomatics */}
      <div>
        <h3 style={{ fontFamily: 'Syne, sans-serif', marginBottom: '1rem', fontSize: '1rem' }}>
          Live Weather Data · <span style={{ color: 'var(--teal)', fontFamily: 'DM Mono, monospace', fontSize: '0.75rem' }}>Meteomatics API</span>
        </h3>
        <div style={s.meteomatics}>
          {[
            { icon: '🌡️', val: '29°C', label: 'Temperature' },
            { icon: '☀️', val: '875 W/m²', label: 'Solar Irradiance' },
            { icon: '💨', val: '14 km/h', label: 'Wind Speed' },
            { icon: '💧', val: '38%', label: 'Humidity' },
          ].map(w => (
            <div key={w.label} style={s.weatherStat}>
              <span style={s.wIcon}>{w.icon}</span>
              <span style={s.wVal}>{w.val}</span>
              <span style={s.wLabel}>{w.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
