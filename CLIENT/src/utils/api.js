import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// ─── Auth token injection ───
api.interceptors.request.use(config => {
  const token = localStorage.getItem('solaroptai_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ─── Error normalization ───
api.interceptors.response.use(
  res => res,
  err => {
    const msg = err.response?.data?.message || err.message || 'Unknown error';
    console.error(`[SolarOptAI API] ${err.response?.status} — ${msg}`);
    return Promise.reject(err);
  }
);

// ─── Fault Detection ───
export const detectFault = async (imageFile) => {
  const form = new FormData();
  form.append('image', imageFile);
  const res = await api.post('/detect-fault', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data; // { fault, confidence, location, affectedArea, severity }
};

// ─── Energy Forecast ───
export const getEnergyForecast = async (lat, lng, hours = 72) => {
  const res = await api.get('/forecast', { params: { lat, lng, hours } });
  return res.data; // [{ timestamp, output, lower, upper, weather }]
};

// ─── Site Placement ───
export const getSitePlacementScores = async (bounds) => {
  const res = await api.post('/site-placement', { bounds });
  return res.data; // [{ name, lat, lng, score, irradiance, capacity }]
};

// ─── Grid Monitoring ───
export const getGridStatus = async () => {
  const res = await api.get('/monitoring/status');
  return res.data; // { nodes: [...], alerts: [...] }
};

export const getNodeHistory = async (nodeId, hours = 24) => {
  const res = await api.get(`/monitoring/node/${nodeId}/history`, { params: { hours } });
  return res.data;
};

// ─── Dashboard ───
export const getDashboardStats = async () => {
  const res = await api.get('/dashboard/stats');
  return res.data;
};

export default api;
