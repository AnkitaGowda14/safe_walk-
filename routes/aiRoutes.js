const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');

/**
 * AI ROUTES
 * AI-powered safety features
 */

// POST /api/ai/ai-summary
// Generate AI safety summary
router.post('/ai-summary', aiController.getAISummary);

// POST /api/ai/chat
// AI chatbot
router.post('/chat', aiController.chat);

module.exports = router;