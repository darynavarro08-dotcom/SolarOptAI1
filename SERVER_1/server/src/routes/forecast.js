const express = require('express');
const axios = require('axios');
const { Forecast } = require('../models');
const { protect } = require('../middleware/auth');
const logger = require('../utils/logger');

const router = express.Router();

// ─── Meteomatics API integration ──────────────────────────
async function fetchMeteomatics(lat, lng, hours = 72) {
  const user = process.env.METEOMATICS_USER;
  const pass = process.env.METEOMATICS_PASS;

  if (!user || !pass) {
    logger.warn('Meteomatics credentials not configured — using synthetic forecast');
    return null;
  }

  try {
    const now = new Date();
    const end = new Date(now.getTime() + hours * 3600 * 1000);
    const fmt = d => d.toISOString().replace(/\.\d{3}Z/, 'Z');

    // Parameters: global horizontal irradiance, temperature 2m, cloud cover, wind speed
    const params = [
      'global_rad:W',
      't_2m:C',
      'total_cloud_cover:p',
      'wind_speed_10m:ms',
    ].join(',');

    const url = `https://api.meteomatics.com/${fmt(now)}--${fmt(end)}:PT1H/${params}/${lat},${lng}/json`;

    const { data } = await axios.get(url, {
      auth: { username: user, password: pass },
      timeout: 15000,
    });

    // Parse and zip the time series
    const series = {};
    for (const p of data.data) {
      for (const coord of p.coordinates) {
        for (const { date, value } of coord.dates) {
          if (!series[date]) series[date] = {};
          series[date][p.parameter] = value;
        }
      }
    }

    return Object.entries(series).map(([ts, vals]) => {
      const irr = vals['global_rad:W'] || 0;
      const cloud = vals['total_cloud_cover:p'] || 0;
      // Simple PV model: P = irr * efficiency * (1 - cloud/100) * capacity_factor
      const raw = (irr / 1000) * 0.20 * (1 - cloud / 100) * 14;
      const output = Math.max(0, +raw.toFixed(3));
      return {
        timestamp: new Date(ts),
        output,
        lower:  +(output * 0.88).toFixed(3),
        upper:  +(output * 1.12).toFixed(3),
        weather: cloud < 20 ? 'Sunny' : cloud < 60 ? 'Partly Cloudy' : 'Overcast',
        temp:   vals['t_2m:C'] || 0,
        irradiance: irr,
        cloudCover: cloud,
        windSpeed: vals['wind_speed_10m:ms'] || 0,
      };
    });
  } catch (err) {
    logger.error('Meteomatics API error:', err.message);
    return null;
  }
}

// ─── Synthetic fallback forecast ─────────────────────────
function syntheticForecast(hours = 72) {
  const now = new Date();
  return Array.from({ length: hours }, (_, i) => {
    const ts = new Date(now.getTime() + i * 3600000);
    const h = ts.getHours();
    const day = ts.getDay();
    const cloudFactor = day === 0 ? 0.4 : 1;
    const sun = (h >= 6 && h <= 18)
      ? Math.sin(((h - 6) / 12) * Math.PI) * 14 * cloudFactor * (0.9 + Math.random() * 0.2)
      : 0;
    const output = Math.max(0, +sun.toFixed(3));
    return {
      timestamp: ts,
      output,
      lower:  +(output * 0.88).toFixed(3),
      upper:  +(output * 1.12).toFixed(3),
      weather: cloudFactor < 0.5 ? 'Overcast' : output > 8 ? 'Sunny' : 'Partly Cloudy',
      temp:   +(22 + Math.random() * 10).toFixed(1),
      irradiance: +(output * 70).toFixed(0),
      cloudCover: cloudFactor < 0.5 ? 75 : 15,
      windSpeed:  +(10 + Math.random() * 10).toFixed(1),
    };
  });
}

// GET /api/forecast?lat=32.5&lng=-110.3&hours=72
router.get('/', protect, async (req, res, next) => {
  try {
    const lat   = parseFloat(req.query.lat   || 32.5);
    const lng   = parseFloat(req.query.lng   || -110.3);
    const hours = Math.min(parseInt(req.query.hours || 72), 168); // max 7 days

    // Check cache (valid for 2 hours)
    const cutoff = new Date(Date.now() - 2 * 3600 * 1000);
    const cached = await Forecast.findOne({
      latitude: lat, longitude: lng,
      generatedAt: { $gte: cutoff },
    }).sort({ generatedAt: -1 });

    if (cached) {
      logger.info(`Returning cached forecast for ${lat},${lng}`);
      return res.json({
        success: true,
        cached: true,
        generatedAt: cached.generatedAt,
        data: cached.hourly.slice(0, hours),
      });
    }

    // Fetch fresh data
    let hourly = await fetchMeteomatics(lat, lng, hours);
    if (!hourly) hourly = syntheticForecast(hours);

    // Save to cache
    await Forecast.create({
      latitude: lat,
      longitude: lng,
      generatedAt: new Date(),
      expiresAt: new Date(Date.now() + 2 * 3600 * 1000),
      hourly,
    });

    res.json({
      success: true,
      cached: false,
      generatedAt: new Date().toISOString(),
      data: hourly,
    });
  } catch (err) { next(err); }
});

// GET /api/forecast/summary?lat=&lng=
router.get('/summary', protect, async (req, res, next) => {
  try {
    const lat = parseFloat(req.query.lat || 32.5);
    const lng = parseFloat(req.query.lng || -110.3);

    const cutoff = new Date(Date.now() - 2 * 3600 * 1000);
    let cached = await Forecast.findOne({ latitude: lat, longitude: lng, generatedAt: { $gte: cutoff } });
    if (!cached) {
      const hourly = syntheticForecast(72);
      cached = await Forecast.create({ latitude: lat, longitude: lng, generatedAt: new Date(), hourly });
    }

    const group = (start, end) => cached.hourly
      .filter((_, i) => i >= start && i < end)
      .reduce((s, h) => s + h.output, 0).toFixed(2);

    res.json({
      success: true,
      data: {
        today:    { totalMwh: +group(0, 24),  peakMwh: +Math.max(...cached.hourly.slice(0,24).map(h => h.output)).toFixed(2) },
        tomorrow: { totalMwh: +group(24, 48), peakMwh: +Math.max(...cached.hourly.slice(24,48).map(h => h.output)).toFixed(2) },
        day3:     { totalMwh: +group(48, 72), peakMwh: +Math.max(...cached.hourly.slice(48,72).map(h => h.output)).toFixed(2) },
      },
    });
  } catch (err) { next(err); }
});

// Service export for cron
const refreshAllForecasts = async () => {
  const { GridNode } = require('../models');
  const nodes = await GridNode.find({ latitude: { $exists: true } });
  const unique = [...new Map(nodes.map(n => [`${n.latitude},${n.longitude}`, n])).values()];
  for (const node of unique) {
    let data = await fetchMeteomatics(node.latitude, node.longitude, 72);
    if (!data) data = syntheticForecast(72);
    await Forecast.create({ latitude: node.latitude, longitude: node.longitude, generatedAt: new Date(), hourly: data });
  }
};

module.exports = router;
module.exports.refreshAllForecasts = refreshAllForecasts;
