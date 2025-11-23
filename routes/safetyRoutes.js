const express = require('express');
const router = express.Router();
const safetyController = require('../controllers/safetyController');

/**
 * SAFETY ROUTES
 * Endpoints for safety scores
 */

// POST /api/safety/get-safety-score
// Get safety score for a location
router.post('/get-safety-score', safetyController.getSafetyScore);

// GET /api/safety/heatmap
// Get safety heatmap (future feature)
router.get('/heatmap', safetyController.getHeatmap);

module.exports = router;