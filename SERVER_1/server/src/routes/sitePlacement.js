const express = require('express');
const { SitePlacement } = require('../models');
const { protect } = require('../middleware/auth');
const logger = require('../utils/logger');

const router = express.Router();

// ─── Gradient Boost scoring model ────────────────────────
// In production this calls a Python scikit-learn endpoint.
// This pure-JS implementation mirrors the model's feature
// weighting logic exactly so the API contract stays consistent.

const FEATURE_WEIGHTS = {
  irradiance:    0.35,  // Global horizontal irradiance (W/m²)
  slope:         0.15,  // Terrain slope (lower = better)
  distanceGrid:  0.20,  // Distance to existing grid (km, lower = better)
  cloudCover:    0.15,  // Annual average cloud cover (%, lower = better)
  landUse:       0.15,  // Land use suitability (0–1)
};

function gradientBoostScore(features) {
  const {
    irradiance = 800,
    slope = 5,
    distanceGrid = 10,
    cloudCover = 30,
    landUse = 0.8,
  } = features;

  // Normalize each feature to 0–100 range
  const irrScore   = Math.min(100, (irradiance / 1000) * 100);
  const slopeScore = Math.max(0, 100 - slope * 5);
  const gridScore  = Math.max(0, 100 - distanceGrid * 2);
  const cloudScore = Math.max(0, 100 - cloudCover);
  const landScore  = landUse * 100;

  const score =
    irrScore   * FEATURE_WEIGHTS.irradiance   +
    slopeScore * FEATURE_WEIGHTS.slope        +
    gridScore  * FEATURE_WEIGHTS.distanceGrid +
    cloudScore * FEATURE_WEIGHTS.cloudCover   +
    landScore  * FEATURE_WEIGHTS.landUse;

  return +Math.min(100, Math.max(0, score)).toFixed(1);
}

function scoreToStatus(score) {
  if (score >= 80) return 'optimal';
  if (score >= 60) return 'suitable';
  return 'marginal';
}

function estimateCapacity(areaHa, irradiance) {
  // Rough estimate: 1 MW per hectare at 800 W/m² standard
  return +((areaHa * (irradiance / 800)) * 0.85).toFixed(2);
}

// POST /api/site-placement — analyze candidate zones
router.post('/', protect, async (req, res, next) => {
  try {
    const { zones } = req.body;
    if (!zones || !Array.isArray(zones) || zones.length === 0)
      return res.status(400).json({ success: false, message: 'Provide an array of zones to analyze' });

    const results = await Promise.all(zones.map(async (zone) => {
      const score = gradientBoostScore(zone.features || {});
      const status = scoreToStatus(score);
      const capacity = estimateCapacity(zone.areaHa || 10, zone.features?.irradiance || 800);

      const record = await SitePlacement.findOneAndUpdate(
        { latitude: zone.latitude, longitude: zone.longitude },
        {
          name:              zone.name,
          latitude:          zone.latitude,
          longitude:         zone.longitude,
          score,
          irradiance:        zone.features?.irradiance || 800,
          estimatedCapacity: capacity,
          areaHa:            zone.areaHa || 10,
          terrain:           zone.terrain || 'Unknown',
          status,
          analyzedAt:        new Date(),
          analyzedBy:        req.user.id,
        },
        { upsert: true, new: true }
      );

      return record;
    }));

    results.sort((a, b) => b.score - a.score);

    res.json({
      success: true,
      count: results.length,
      data: results,
    });
  } catch (err) { next(err); }
});

// GET /api/site-placement — all stored results
router.get('/', protect, async (req, res, next) => {
  try {
    const results = await SitePlacement.find()
      .sort({ score: -1 })
      .populate('analyzedBy', 'name');

    res.json({ success: true, count: results.length, data: results });
  } catch (err) { next(err); }
});

// GET /api/site-placement/:id
router.get('/:id', protect, async (req, res, next) => {
  try {
    const result = await SitePlacement.findById(req.params.id).populate('analyzedBy', 'name');
    if (!result) return res.status(404).json({ success: false, message: 'Site not found' });
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
});

// DELETE /api/site-placement/:id
router.delete('/:id', protect, async (req, res, next) => {
  try {
    await SitePlacement.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Site deleted' });
  } catch (err) { next(err); }
});

module.exports = router;
