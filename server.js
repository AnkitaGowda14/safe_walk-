require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();

// ============================================
// MIDDLEWARE
// ============================================
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request Logger
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ============================================
// DATABASE CONNECTION
// ============================================
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.error('❌ MongoDB Error:', err));

// ============================================
// ROUTES - Ankita's API Endpoints
// ============================================
const routeRoutes = require('./routes/routeRoutes');
const safetyRoutes = require('./routes/safetyRoutes');
const aiRoutes = require('./routes/aiRoutes');

app.use('/api/routes', routeRoutes);      // /get-route
app.use('/api/safety', safetyRoutes);     // /get-safety-score
app.use('/api/ai', aiRoutes);             // /ai-summary

// ============================================
// HEALTH CHECK
// ============================================
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'SafeWalk Backend is running',
    developer: 'Ankita Gowda',
    role: 'Node.js Backend Developer',
    timestamp: new Date().toISOString()
  });
});

// ============================================
// ROOT ENDPOINT
// ============================================
app.get('/', (req, res) => {
  res.json({
    message: 'SafeWalk API - Backend by Ankita',
    version: '1.0.0',
    endpoints: {
      'GET /health': 'Health check',
      'POST /api/routes/get-route': 'Calculate safe route',
      'POST /api/safety/get-safety-score': 'Get location safety score',
      'POST /api/ai/ai-summary': 'Get AI safety summary'
    },
    externalAPIs: {
      tomtom: 'Route calculation',
      openweather: 'Weather & visibility',
      osm: 'Streetlights & area safety',
      gemini: 'AI safety insights'
    }
  });
});

// ============================================
// ERROR HANDLING
// ============================================
app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  res.status(err.statusCode || 500).json({
    success: false,
    error: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found'
  });
});

// ============================================
// START SERVER
// ============================================
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════╗
║     SafeWalk Backend - Node.js Server     ║
║     Developer: Ankita Gowda               ║
║     Port: ${PORT}                           ║
║     Environment: ${process.env.NODE_ENV || 'development'}              ║
╚════════════════════════════════════════════╝

🚀 Server is running!
📍 API: http://localhost:${PORT}
🔍 Health: http://localhost:${PORT}/health
  `);
});

module.exports = app;