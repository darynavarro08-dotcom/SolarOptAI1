# ⚡ SolarOptAI — Intelligent Solar Grid Optimization

> AI-powered platform for solar grid fault detection, energy forecasting, and site placement.  
> Built with MERN Stack · Redesigned from [SolarOps](https://github.com/KanzaAkram/SolarOps-Empowering-Solar-Grids-for-a-Cleaner-Tomorrow)

![SolarOptAI](https://img.shields.io/badge/version-2.0.0-f4a012?style=for-the-badge)
![Stack](https://img.shields.io/badge/stack-MERN-00d4aa?style=for-the-badge)
![License](https://img.shields.io/badge/license-MIT-white?style=for-the-badge)

---

## 🌞 What it does

SolarOptAI is an AI-driven platform that helps solar grid operators make smarter decisions:

| Module | Technology | Description |
|--------|-----------|-------------|
| 🔍 **Fault Detection** | CNN (ResNet-50) | Detects micro-cracks, soiling, hotspots from panel images |
| 📈 **Energy Forecasting** | Meteomatics API + ML | 72-hour solar production forecasts |
| 🗺️ **Site Placement** | Gradient Boost | Scores candidate zones for optimal panel placement |
| 📡 **Live Monitoring** | WebSocket / polling | Real-time telemetry across all grid nodes |

---

## 🏗️ Project Structure

```
SolarOptAI/
├── CLIENT/                  # React frontend (Vite / CRA)
│   ├── src/
│   │   ├── pages/           # Dashboard, FaultDetection, Forecast, SitePlacement, Monitoring
│   │   ├── components/      # Navbar, Sidebar
│   │   ├── context/         # Global app state
│   │   └── utils/api.js     # Axios client
│   └── package.json
│
├── SERVER_1/server/         # Express + Node.js backend
│   ├── src/
│   │   ├── routes/          # auth, dashboard, faultDetection, forecast, sitePlacement, monitoring
│   │   ├── models/          # Mongoose schemas
│   │   ├── middleware/       # JWT, Multer, error handler
│   │   └── utils/           # Winston logger
│   ├── .env.example
│   └── package.json
│
├── railway.json             # Railway deploy config (backend)
├── vercel.json              # Vercel deploy config (frontend)
└── README.md
```

---

## 🚀 Local Development

### Prerequisites
- Node.js ≥ 18
- MongoDB (local or Atlas)
- Git

### 1. Clone the repo
```bash
git clone https://github.com/TU_USUARIO/SolarOptAI.git
cd SolarOptAI
```

### 2. Start the backend
```bash
cd SERVER_1/server
npm install
cp .env.example .env        # fill in your values
node src/seed.js            # populate DB with sample data
npm run dev                 # → http://localhost:5000
```

### 3. Start the frontend
```bash
cd CLIENT
npm install
# create .env with:
# REACT_APP_API_URL=http://localhost:5000/api
npm start                   # → http://localhost:3000
```

---

## 🌐 Production Deployment

### Backend → Railway

1. Go to [railway.app](https://railway.app) → **New Project → Deploy from GitHub**
2. Select this repo, set root directory to `SERVER_1/server`
3. Add environment variables (see `.env.example`):

| Variable | Value |
|---|---|
| `MONGO_URI` | Your MongoDB Atlas connection string |
| `JWT_SECRET` | A long random string |
| `METEOMATICS_USER` | Meteomatics username (optional) |
| `METEOMATICS_PASS` | Meteomatics password (optional) |
| `CORS_ORIGIN` | Your Vercel frontend URL |

4. After deploy, run the seed:
```bash
railway run node src/seed.js
```

### Frontend → Vercel

1. Go to [vercel.com](https://vercel.com) → **New Project → Import from GitHub**
2. Set root directory to `CLIENT`
3. Add environment variable:

| Variable | Value |
|---|---|
| `REACT_APP_API_URL` | `https://your-railway-url.up.railway.app/api` |

4. Click **Deploy** ✅

### Database → MongoDB Atlas

1. Create free cluster at [mongodb.com/atlas](https://mongodb.com/atlas)
2. Create DB user + allow all IPs (`0.0.0.0/0`)
3. Copy connection string → paste as `MONGO_URI` in Railway

---

## 🔌 API Endpoints

```
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me

GET    /api/dashboard/stats
GET    /api/dashboard/chart?hours=24

POST   /api/detect-fault             ← multipart/form-data image
GET    /api/detect-fault/history
PATCH  /api/detect-fault/:id/resolve

GET    /api/forecast?lat=&lng=&hours=72
GET    /api/forecast/summary

POST   /api/site-placement
GET    /api/site-placement

GET    /api/monitoring/status
GET    /api/monitoring/nodes
POST   /api/monitoring/telemetry
GET    /api/monitoring/node/:id/history
```

All endpoints (except `/api/monitoring/telemetry`) require:
```
Authorization: Bearer <JWT>
```

---

## 🔐 Default Credentials (after seed)

```
Email:    admin@solaroptai.io
Password: SolarOptAI2024!
```
> ⚠️ Change these immediately in production.

---

## 🧠 ML Integration

The fault detection route calls a Python inference server if `ML_SERVER_URL` is set.  
Expected contract: `POST /predict` with a panel image → returns `{ fault, confidence, location, affectedArea }`.

If the ML server is unreachable, a weighted fallback classifier runs automatically.

---

## 📦 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router, Recharts, Framer Motion |
| Backend | Node.js, Express 4, Mongoose |
| Database | MongoDB (Atlas in production) |
| Auth | JWT + bcryptjs |
| ML | CNN ResNet-50 (Python), Gradient Boost (scikit-learn) |
| Weather | Meteomatics API |
| Deploy | Vercel (frontend) + Railway (backend) |

---

## 📄 License

MIT © SolarOptAI Team
