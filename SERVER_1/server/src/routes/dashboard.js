const express = require('express');
const { GridNode, Fault, Telemetry } = require('../models');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/dashboard/stats
router.get('/stats', protect, async (req, res, next) => {
  try {
    const nodes = await GridNode.find();
    const totalOutput     = nodes.reduce((s, n) => s + (n.output || 0), 0);
    const avgEfficiency   = nodes.length ? nodes.reduce((s, n) => s + n.efficiency, 0) / nodes.length : 0;
    const activeFaults    = await Fault.countDocuments({ resolvedAt: null, fault: { $ne: 'normal' } });
    const onlineNodes     = nodes.filter(n => n.status === 'online').length;
    const warningNodes    = nodes.filter(n => n.status === 'warning').length;
    const offlineNodes    = nodes.filter(n => n.status === 'offline').length;

    res.json({
      success: true,
      data: {
        totalOutput: +totalOutput.toFixed(2),
        efficiency:  +avgEfficiency.toFixed(1),
        activeFaults,
        gridNodes:   nodes.length,
        onlineNodes,
        warningNodes,
        offlineNodes,
        uptimePercent: nodes.length ? +((onlineNodes / nodes.length) * 100).toFixed(1) : 0,
        lastUpdated: new Date().toISOString(),
      },
    });
  } catch (err) { next(err); }
});

// GET /api/dashboard/chart?hours=24
router.get('/chart', protect, async (req, res, next) => {
  try {
    const hours = parseInt(req.query.hours) || 24;
    const since = new Date(Date.now() - hours * 3600 * 1000);

    const telemetry = await Telemetry.aggregate([
      { $match: { timestamp: { $gte: since } } },
      { $group: {
        _id: { $dateToString: { format: '%H:00', date: '$timestamp' } },
        output: { $avg: '$output' },
        efficiency: { $avg: '$efficiency' },
      }},
      { $sort: { _id: 1 } },
    ]);

    res.json({ success: true, data: telemetry });
  } catch (err) { next(err); }
});

// GET /api/dashboard/recent-faults
router.get('/recent-faults', protect, async (req, res, next) => {
  try {
    const faults = await Fault.find({ fault: { $ne: 'normal' } })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('submittedBy', 'name');

    res.json({ success: true, data: faults });
  } catch (err) { next(err); }
});

module.exports = router;
