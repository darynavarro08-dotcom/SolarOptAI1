const express = require('express');
const { GridNode, Telemetry, Fault } = require('../models');
const { protect } = require('../middleware/auth');
const logger = require('../utils/logger');

const router = express.Router();

// ─── GET /api/monitoring/status — all nodes current state ──
router.get('/status', protect, async (req, res, next) => {
  try {
    const nodes = await GridNode.find().sort({ zone: 1, nodeId: 1 });

    const alerts = await Fault.find({
      fault: { $ne: 'normal' },
      resolvedAt: null,
      createdAt: { $gte: new Date(Date.now() - 24 * 3600 * 1000) },
    }).sort({ createdAt: -1 }).limit(10);

    res.json({
      success: true,
      data: {
        nodes,
        alerts,
        summary: {
          total:   nodes.length,
          online:  nodes.filter(n => n.status === 'online').length,
          warning: nodes.filter(n => n.status === 'warning').length,
          offline: nodes.filter(n => n.status === 'offline').length,
        },
      },
    });
  } catch (err) { next(err); }
});

// GET /api/monitoring/node/:nodeId/history?hours=24
router.get('/node/:nodeId/history', protect, async (req, res, next) => {
  try {
    const { nodeId } = req.params;
    const hours = Math.min(parseInt(req.query.hours) || 24, 168);
    const since = new Date(Date.now() - hours * 3600 * 1000);

    const history = await Telemetry.find({ nodeId, timestamp: { $gte: since } })
      .sort({ timestamp: 1 })
      .limit(1000);

    res.json({ success: true, nodeId, data: history });
  } catch (err) { next(err); }
});

// GET /api/monitoring/nodes — paginated node list
router.get('/nodes', protect, async (req, res, next) => {
  try {
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 20;
    const status = req.query.status;

    const filter = status ? { status } : {};
    const total  = await GridNode.countDocuments(filter);
    const nodes  = await GridNode.find(filter)
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ zone: 1 });

    res.json({
      success: true,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      data: nodes,
    });
  } catch (err) { next(err); }
});

// POST /api/monitoring/nodes — register a new node
router.post('/nodes', protect, async (req, res, next) => {
  try {
    const { nodeId, name, zone, latitude, longitude, capacity } = req.body;
    if (!nodeId || !name || !zone)
      return res.status(400).json({ success: false, message: 'nodeId, name, and zone are required' });

    const node = await GridNode.create({ nodeId, name, zone, latitude, longitude, capacity });
    logger.info(`New node registered: ${nodeId}`);
    res.status(201).json({ success: true, data: node });
  } catch (err) { next(err); }
});

// POST /api/monitoring/telemetry — ingest telemetry from a node
router.post('/telemetry', async (req, res, next) => {
  // Note: this endpoint doesn't require JWT so hardware nodes can POST directly
  // In production, secure with an API key header check
  try {
    const { nodeId, output, efficiency, temperature, irradiance, voltage, current } = req.body;
    if (!nodeId) return res.status(400).json({ success: false, message: 'nodeId is required' });

    // Persist telemetry
    await Telemetry.create({ nodeId, output, efficiency, temperature, irradiance, voltage, current });

    // Update node current state
    const statusRule = efficiency < 80 ? 'warning' : 'online';
    await GridNode.findOneAndUpdate(
      { nodeId },
      {
        output:      output || 0,
        efficiency:  efficiency || 100,
        temperature: temperature || 0,
        status:      statusRule,
        lastUpdated: new Date(),
      }
    );

    res.json({ success: true, message: 'Telemetry recorded' });
  } catch (err) { next(err); }
});

// PATCH /api/monitoring/node/:nodeId/status
router.patch('/node/:nodeId/status', protect, async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['online', 'warning', 'offline'].includes(status))
      return res.status(400).json({ success: false, message: 'Invalid status value' });

    const node = await GridNode.findOneAndUpdate(
      { nodeId: req.params.nodeId },
      { status, lastUpdated: new Date() },
      { new: true }
    );
    if (!node) return res.status(404).json({ success: false, message: 'Node not found' });

    res.json({ success: true, data: node });
  } catch (err) { next(err); }
});

// ─── Service for cron-based telemetry simulation ──────────
const refreshGridTelemetry = async () => {
  const nodes = await GridNode.find();
  const hour  = new Date().getHours();
  const sunFactor = (hour >= 6 && hour <= 18)
    ? Math.sin(((hour - 6) / 12) * Math.PI)
    : 0;

  for (const node of nodes) {
    if (node.status === 'offline') continue;
    const output     = +(sunFactor * 14 * (0.85 + Math.random() * 0.15)).toFixed(2);
    const efficiency = +(88 + Math.random() * 11).toFixed(1);
    const temperature = +(30 + Math.random() * 20).toFixed(1);

    await Telemetry.create({ nodeId: node.nodeId, output, efficiency, temperature });
    await GridNode.findByIdAndUpdate(node._id, {
      output, efficiency, temperature, lastUpdated: new Date(),
    });
  }
};

module.exports = router;
module.exports.refreshGridTelemetry = refreshGridTelemetry;
