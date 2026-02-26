const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// ─── User ───────────────────────────────────────────────
const userSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },
  email:    { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 8 },
  role:     { type: String, enum: ['operator', 'admin'], default: 'operator' },
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.matchPassword = async function (plain) {
  return bcrypt.compare(plain, this.password);
};

const User = mongoose.model('User', userSchema);

// ─── Grid Node ──────────────────────────────────────────
const gridNodeSchema = new mongoose.Schema({
  nodeId:     { type: String, required: true, unique: true },
  name:       { type: String, required: true },
  zone:       { type: String, required: true },
  latitude:   Number,
  longitude:  Number,
  capacity:   Number, // MW
  status:     { type: String, enum: ['online', 'warning', 'offline'], default: 'online' },
  output:     { type: Number, default: 0 },   // MWh current
  efficiency: { type: Number, default: 100 }, // %
  temperature:{ type: Number, default: 0 },   // °C
  lastUpdated:{ type: Date, default: Date.now },
}, { timestamps: true });

const GridNode = mongoose.model('GridNode', gridNodeSchema);

// ─── Telemetry (time-series) ─────────────────────────────
const telemetrySchema = new mongoose.Schema({
  nodeId:     { type: String, required: true, index: true },
  timestamp:  { type: Date, default: Date.now, index: true },
  output:     Number,
  efficiency: Number,
  temperature:Number,
  irradiance: Number,
  voltage:    Number,
  current:    Number,
}, { timeseries: { timeField: 'timestamp', granularity: 'minutes' } });

const Telemetry = mongoose.model('Telemetry', telemetrySchema);

// ─── Fault Detection Result ──────────────────────────────
const faultSchema = new mongoose.Schema({
  panelId:     { type: String },
  imagePath:   { type: String, required: true },
  imageUrl:    String,
  fault:       { type: String, enum: ['micro-crack','soiling','hotspot','delamination','normal'], required: true },
  confidence:  { type: Number, required: true },
  severity:    { type: String, enum: ['none','low','medium','high'] },
  location:    String,     // e.g. "Bottom-left quadrant"
  affectedArea:String,     // e.g. "12%"
  description: String,
  resolvedAt:  Date,
  submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

const Fault = mongoose.model('Fault', faultSchema);

// ─── Forecast Cache ──────────────────────────────────────
const forecastSchema = new mongoose.Schema({
  latitude:   { type: Number, required: true },
  longitude:  { type: Number, required: true },
  generatedAt:{ type: Date, default: Date.now },
  expiresAt:  { type: Date },
  hourly: [{
    timestamp: Date,
    output:    Number,
    lower:     Number,
    upper:     Number,
    weather:   String,
    temp:      Number,
    irradiance:Number,
    cloudCover:Number,
    windSpeed: Number,
  }],
}, { timestamps: true });

forecastSchema.index({ latitude: 1, longitude: 1, generatedAt: -1 });

const Forecast = mongoose.model('Forecast', forecastSchema);

// ─── Site Placement ──────────────────────────────────────
const sitePlacementSchema = new mongoose.Schema({
  name:       { type: String, required: true },
  latitude:   { type: Number, required: true },
  longitude:  { type: Number, required: true },
  score:      { type: Number, min: 0, max: 100 },
  irradiance: Number,
  estimatedCapacity: Number, // MW
  areaHa:     Number,
  terrain:    String,
  status:     { type: String, enum: ['optimal','suitable','marginal'], default: 'suitable' },
  analyzedAt: { type: Date, default: Date.now },
  analyzedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

const SitePlacement = mongoose.model('SitePlacement', sitePlacementSchema);

module.exports = { User, GridNode, Telemetry, Fault, Forecast, SitePlacement };
