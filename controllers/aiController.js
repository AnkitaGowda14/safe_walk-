const aiService = require('../services/aiService');

/**
 * AI CONTROLLER
 * AI-powered safety insights
 * Integrated with Anushka's frontend
 */

/**
 * POST /api/ai/ai-summary
 * Generate AI safety summary for a route
 */
exports.getAISummary = async (req, res) => {
  try {
    const { routeData } = req.body;

    if (!routeData) {
      return res.status(400).json({
        success: false,
        error: 'Route data is required'
      });
    }

    console.log(`🤖 Generating AI summary for route...`);

    // Generate AI summary
    const summaryResult = await aiService.generateSafetySummary(routeData);

    // Generate quick tips
    const quickTips = aiService.generateQuickTips({
      safetyScore: routeData.safetyScore,
      lightingCoverage: routeData.lighting?.coverage,
      isIsolated: routeData.isolation?.isIsolated,
      weather: routeData.weather
    });

    res.json({
      success: summaryResult.success,
      summary: summaryResult.summary,
      quickTips: quickTips,
      timestamp: summaryResult.timestamp
    });

  } catch (error) {
    console.error('AI Summary Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to generate AI summary',
      summary: 'AI service temporarily unavailable.'
    });
  }
};

/**
 * POST /api/ai/chat
 * AI chatbot for safety questions
 */
exports.chat = async (req, res) => {
  try {
    const { message, location, time } = req.body;

    if (!message) {
      return res.status(400).json({
        success: false,
        error: 'Message is required'
      });
    }

    const context = {
      location: location || 'unknown',
      time: time || new Date().toLocaleTimeString()
    };

    const chatResult = await aiService.chat(message, context);

    res.json(chatResult);

  } catch (error) {
    console.error('AI Chat Error:', error.message);
    res.status(500).json({
      success: false,
      response: 'Sorry, I cannot respond right now.'
    });
  }
};

module.exports = exports;