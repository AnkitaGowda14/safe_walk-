const express = require('express');
const router = express.Router();
const routeController = require('../controllers/routeController');

// POST /api/routes/get-route
// Calculate safe route and save to MongoDB
router.post('/get-route', routeController.getRoute);

// POST /api/routes/alternative
// Get alternative routes
router.post('/alternative', routeController.getAlternatives);

// GET /api/routes/history
// Get recent route calculations
// Example: GET /api/routes/history?limit=10
router.get('/history', routeController.getHistory);

// GET /api/routes/:id
// Get specific route by ID
// Example: GET /api/routes/507f1f77bcf86cd799439011
router.get('/:id', routeController.getRouteById);

module.exports = router;