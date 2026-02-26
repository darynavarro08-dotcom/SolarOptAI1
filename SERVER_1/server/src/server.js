require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
const cron = require('node-cron');
const path = require('path');

const logger = require('./utils/logger');
const { errorHandler, notFound } = require('./middleware/errorHandler');

// ─── Route imports ───
const authRoutes        = require('./routes/auth');
const dashboardRoutes   = require('./routes/dashboard');
const faultRoutes       = require('./routes/faultDetection');
const forecastRoutes    = require('./routes/forecast');
const sitePlacementRoutes = require('./routes/sitePlacement');
const monitoringRoutes  = require('./routes/monitoring');

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Security & Middleware ───
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
}));
app.use(morgan('dev'));
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// ─── Rate limiting ───
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
});
app.use('/api/', apiLimiter);

// ─── Static (uploaded images) ───
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// ─── Health check ───
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    app: 'SolarOptAI',
    version: '2.0.0',
    timestamp: new Date().toISOString(),
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

// ─── Routes ───
app.use('/api/auth',           authRoutes);
app.use('/api/dashboard',      dashboardRoutes);
app.use('/api/detect-fault',   faultRoutes);
app.use('/api/forecast',       forecastRoutes);
app.use('/api/site-placement', sitePlacementRoutes);
app.use('/api/monitoring',     monitoringRoutes);

// ─── Error handling ───
app.use(notFound);
app.use(errorHandler);

// ─── MongoDB connection ───
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/solaroptai')
  .then(() => {
    logger.info('✅ MongoDB connected');
    app.listen(PORT, () => {
      logger.info(`⚡ SolarOptAI Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    logger.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  });

// ─── Scheduled jobs ───
// Refresh grid telemetry every 30s
cron.schedule('*/30 * * * * *', async () => {
  try {
    const { refreshGridTelemetry } = require('./services/monitoringService');
    await refreshGridTelemetry();
  } catch (e) {
    logger.warn('Telemetry refresh failed:', e.message);
  }
});

// Fetch new Meteomatics forecast every 2 hours
cron.schedule('0 */2 * * *', async () => {
  try {
    const { refreshAllForecasts } = require('./services/forecastService');
    await refreshAllForecasts();
    logger.info('🌤  Forecast refreshed');
  } catch (e) {
    logger.warn('Forecast refresh failed:', e.message);
  }
});

module.exports = app;
