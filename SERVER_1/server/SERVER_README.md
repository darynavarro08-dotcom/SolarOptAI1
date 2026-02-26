# ⚡ SolarOptAI — SERVER_1 (Express Backend)

> Redesigned backend from [SolarOps](https://github.com/KanzaAkram/SolarOps-Empowering-Solar-Grids-for-a-Cleaner-Tomorrow) · Node.js / Express / MongoDB · v2.0

---

## 🚀 Quick Start

```bash
cd SERVER_1/server
npm install

# 1. Configure environment
cp .env.example .env
# → Edit .env with your MongoDB URI and Meteomatics credentials

# 2. Seed the database (creates admin user + 12 nodes)
node src/seed.js

# 3. Start server
npm run dev       # Development with hot-reload (nodemon)
npm start         # Production
```

Server runs at → `http://localhost:5000`

---

## 📁 Project Structure

```
src/
├── server.js              # Express app entry + cron jobs
├── seed.js                # DB seed script
├── models/
│   └── index.js           # Mongoose models (User, GridNode, Telemetry, Fault, Forecast, SitePlacement)
├── routes/
│   ├── auth.js            # Register / Login / Me
│   ├── dashboard.js       # KPI stats + chart data
│   ├── faultDetection.js  # CNN image analysis
│   ├── forecast.js        # Meteomatics 72h forecast
│   ├── sitePlacement.js   # Gradient Boost site scoring
│   └── monitoring.js      # Real-time node telemetry
├── middleware/
│   ├── auth.js            # JWT protect middleware
│   ├── upload.js          # Multer image upload
│   └── errorHandler.js    # Centralized error handling
└── utils/
    └── logger.js          # Winston logger
```

---

## 🔌 API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register operator |
| POST | `/api/auth/login` | Login → returns JWT |
| GET  | `/api/auth/me` | Current user (auth required) |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard/stats` | KPI summary |
| GET | `/api/dashboard/chart?hours=24` | Telemetry chart data |
| GET | `/api/dashboard/recent-faults` | Latest fault records |

### Fault Detection (CNN)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/detect-fault` | Upload panel image → analyze |
| GET  | `/api/detect-fault/history` | All past analyses |
| PATCH| `/api/detect-fault/:id/resolve` | Mark fault resolved |

**Request:** `multipart/form-data` with field `image`  
**Response:**
```json
{
  "fault": "micro-crack",
  "confidence": 94.2,
  "severity": "high",
  "location": "Bottom-left quadrant",
  "affectedArea": "12%",
  "description": "...",
  "recommendation": "..."
}
```

### Energy Forecast (Meteomatics)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/forecast?lat=32.5&lng=-110.3&hours=72` | 72h hourly forecast |
| GET | `/api/forecast/summary?lat=&lng=` | 3-day totals summary |

### Site Placement (Gradient Boost)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/site-placement` | Score candidate zones |
| GET  | `/api/site-placement` | All stored results |
| DELETE | `/api/site-placement/:id` | Remove site |

**POST body:**
```json
{
  "zones": [{
    "name": "Zone Alpha",
    "latitude": 32.52,
    "longitude": -110.32,
    "areaHa": 12.4,
    "terrain": "Flat desert",
    "features": {
      "irradiance": 892,
      "slope": 2,
      "distanceGrid": 5,
      "cloudCover": 12,
      "landUse": 0.95
    }
  }]
}
```

### Monitoring
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET  | `/api/monitoring/status` | All nodes + alerts |
| GET  | `/api/monitoring/nodes` | Paginated node list |
| POST | `/api/monitoring/nodes` | Register new node |
| GET  | `/api/monitoring/node/:id/history` | Node telemetry history |
| POST | `/api/monitoring/telemetry` | Ingest node data |
| PATCH| `/api/monitoring/node/:id/status` | Update node status |

---

## 🔐 Authentication

All routes (except `POST /api/monitoring/telemetry`) require a Bearer token:

```
Authorization: Bearer <JWT>
```

---

## ⚙️ Environment Variables

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | Server port (default: 5000) |
| `MONGO_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Secret for JWT signing |
| `METEOMATICS_USER` | No* | Meteomatics API username |
| `METEOMATICS_PASS` | No* | Meteomatics API password |
| `ML_SERVER_URL` | No* | Python CNN inference server |
| `CORS_ORIGIN` | No | Frontend origin (default: localhost:3000) |

*Falls back to synthetic data if not configured

---

## 🤖 ML Integration

The fault detection route tries to call a Python ML server (set `ML_SERVER_URL`).  
Expected endpoint: `POST /predict` with `multipart/form-data` image field.  
Expected response: `{ fault, confidence, location, affectedArea }`

If the ML server is unreachable, the server falls back to a weighted random classifier that mirrors the real model's output contract.

---

## 📦 Key Dependencies

| Package | Purpose |
|---|---|
| `express` | HTTP framework |
| `mongoose` | MongoDB ODM |
| `jsonwebtoken` | JWT auth |
| `bcryptjs` | Password hashing |
| `multer` | Image file uploads |
| `sharp` | Image pre-processing (resize to 224×224) |
| `axios` | Meteomatics API client |
| `node-cron` | Scheduled telemetry refresh |
| `helmet` | Security headers |
| `winston` | Structured logging |

---

Made with ☀️ by SolarOptAI Team
