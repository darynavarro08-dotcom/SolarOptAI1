/**
 * SolarOptAI — Database Seed Script
 * Run with: node src/seed.js
 * Seeds: 1 admin user + 12 grid nodes
 */

require('dotenv').config();
const mongoose = require('mongoose');
const { User, GridNode } = require('./models');
const logger = require('./utils/logger');

const ADMIN = {
  name: 'Grid Admin',
  email: 'admin@solaroptai.io',
  password: 'SolarOptAI2024!',
  role: 'admin',
};

const NODES = [
  { nodeId: 'A-1', name: 'Node A-1', zone: 'Zone Alpha', latitude: 32.52, longitude: -110.32, capacity: 2.1 },
  { nodeId: 'A-2', name: 'Node A-2', zone: 'Zone Alpha', latitude: 32.53, longitude: -110.31, capacity: 2.1 },
  { nodeId: 'A-3', name: 'Node A-3', zone: 'Zone Alpha', latitude: 32.51, longitude: -110.33, capacity: 2.0 },
  { nodeId: 'B-1', name: 'Node B-1', zone: 'Zone Beta',  latitude: 32.81, longitude: -110.82, capacity: 1.8 },
  { nodeId: 'B-2', name: 'Node B-2', zone: 'Zone Beta',  latitude: 32.82, longitude: -110.81, capacity: 1.8, status: 'warning' },
  { nodeId: 'B-3', name: 'Node B-3', zone: 'Zone Beta',  latitude: 32.80, longitude: -110.83, capacity: 1.8 },
  { nodeId: 'C-1', name: 'Node C-1', zone: 'Zone Gamma', latitude: 32.21, longitude: -110.62, capacity: 1.5 },
  { nodeId: 'C-2', name: 'Node C-2', zone: 'Zone Gamma', latitude: 32.22, longitude: -110.61, capacity: 1.5 },
  { nodeId: 'C-3', name: 'Node C-3', zone: 'Zone Gamma', latitude: 32.20, longitude: -110.63, capacity: 1.5, status: 'warning' },
  { nodeId: 'D-1', name: 'Node D-1', zone: 'Zone Delta', latitude: 33.11, longitude: -110.12, capacity: 1.2 },
  { nodeId: 'D-2', name: 'Node D-2', zone: 'Zone Delta', latitude: 33.12, longitude: -110.11, capacity: 1.2 },
  { nodeId: 'D-3', name: 'Node D-3', zone: 'Zone Delta', latitude: 33.10, longitude: -110.13, capacity: 1.2, status: 'offline' },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/solaroptai');
  logger.info('Connected to MongoDB');

  // Clear existing data
  await Promise.all([User.deleteMany(), GridNode.deleteMany()]);
  logger.info('Cleared existing records');

  // Create admin user
  const admin = await User.create(ADMIN);
  logger.info(`Admin created: ${admin.email}`);

  // Create nodes
  await GridNode.insertMany(NODES);
  logger.info(`${NODES.length} grid nodes created`);

  logger.info('✅ Seed complete!');
  logger.info(`Login: ${ADMIN.email} / ${ADMIN.password}`);
  process.exit(0);
}

seed().catch(err => {
  logger.error('Seed failed:', err.message);
  process.exit(1);
});
