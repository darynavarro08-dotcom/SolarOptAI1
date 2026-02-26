# ⚡ SolarOptAI — CLIENT (React Frontend)

> Intelligent Solar Grid Optimization Platform  
> Redesigned from [SolarOps](https://github.com/KanzaAkram/SolarOps-Empowering-Solar-Grids-for-a-Cleaner-Tomorrow) · MERN Stack · v2.0

---

## 🚀 Getting Started

```bash
cd CLIENT
npm install
npm start          # Development server → http://localhost:3000
npm run build      # Production build
```

Set your backend URL in `.env`:
```
REACT_APP_API_URL=http://localhost:5000/api
```

---

## 📁 Project Structure

```
src/
├── App.jsx                  # Root component + routing
├── index.css                # Global design tokens & styles
├── context/
│   └── AppContext.jsx        # Global state (stats, nodes, faults)
├── components/
│   ├── Navbar.jsx            # Top nav with live clock
│   └── Sidebar.jsx           # Collapsible navigation sidebar
├── pages/
│   ├── Landing.jsx           # Marketing landing page
│   ├── Dashboard.jsx         # KPI cards + area/bar charts
│   ├── FaultDetection.jsx    # CNN image upload & results
│   ├── EnergyForecast.jsx    # 72h forecast + Meteomatics weather
│   ├── SitePlacement.jsx     # Heatmap + zone scoring
│   └── Monitoring.jsx        # Live node grid + alert feed
└── utils/
    └── api.js                # Axios client for backend API
```

---

## 🧠 Features (same as SolarOps, new design)

| Feature | Technology | Page |
|---|---|---|
| Optimal site placement | Gradient Boost | `/site-placement` |
| Fault detection from images | CNN (ResNet-50) | `/fault-detection` |
| 72h energy forecasting | Meteomatics API + ML | `/forecast` |
| Real-time grid monitoring | WebSocket / polling | `/monitoring` |

---

## 🎨 Design System

| Token | Value |
|---|---|
| Background | `#050a0e` |
| Surface | `#0c1419` |
| Accent | `#f4a012` (amber-orange) |
| Teal | `#00d4aa` |
| Fonts | Syne (headings), Instrument Sans (body), DM Mono (data) |

---

## 🔌 API Endpoints (connects to `SERVER_1`)

```
GET  /api/dashboard/stats
POST /api/detect-fault          (multipart/form-data)
GET  /api/forecast?lat&lng&hours
POST /api/site-placement
GET  /api/monitoring/status
GET  /api/monitoring/node/:id/history
```

---

## 📦 Key Dependencies

- `react-router-dom` — client-side routing
- `recharts` — area, bar, and line charts
- `react-hot-toast` — notifications
- `axios` — API client
- `framer-motion` — animations

---

Made with ☀️ by SolarOptAI Team
