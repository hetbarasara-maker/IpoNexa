require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const ipoRoutes = require('./routes/ipoRoutes');

const app = express();

connectDB();

const normalizeOrigin = (url) => (url ? url.trim().replace(/\/+$/, '') : '');

const allowedOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map(normalizeOrigin)
  .filter(Boolean);

// Always include the deployed Vercel frontend and local dev origins
const defaultOrigins = [
  'https://ipo-nexa-biel.vercel.app',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
];

const corsOptions = {
  origin(origin, callback) {
    // Allow non-browser requests (curl, health checks, server-to-server)
    if (!origin) return callback(null, true);

    const normalized = normalizeOrigin(origin);
    const isAllowed =
      allowedOrigins.includes('*') ||
      allowedOrigins.includes(normalized) ||
      defaultOrigins.includes(normalized) ||
      /^https:\/\/[a-z0-9-]+(?:-[a-z0-9-]+)*\.vercel\.app$/i.test(normalized);

    if (isAllowed) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'IpoNexa API',
    dataSource: 'ipoguru',
    ipoguruConfigured: Boolean(process.env.IPOGURU_API_KEY),
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/ipos', ipoRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'API route not found' });
});

const PORT = process.env.PORT || 5000;
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`IpoNexa API running on port ${PORT}`);
  });
}

module.exports = app;
