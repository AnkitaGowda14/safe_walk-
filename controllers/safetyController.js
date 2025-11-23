const weatherService = require('../services/weatherService');
const osmService = require('../services/osmService');
const safetyCalculator = require('../utils/safetyCalculator');

/**
 * SAFETY CONTROLLER
 * Get safety score for a specific location
 */

/**
 * POST /api/safety/get-safety-score
 * Get safety score for a single location
 */
exports.getSafetyScore = async (req, res) => {
  try {
    const { location } = req.body; // { lat, lng }

    if (!location || !location.lat || !location.lng) {
      return res.status(400).json({
        success: false,
        error: 'Invalid location coordinates'
      });
    }

    console.log(`📍 Getting safety score for: [${location.lat}, ${location.lng}]`);

    // Get all safety data
    const [weatherResult, isolationResult] = await Promise.all([
      weatherService.getCurrentWeather(location),
      osmService.checkIsolation(location)
    ]);

    const weatherRisk = weatherService.calculateWeatherRisk(weatherResult.data);

    // Calculate safety score
    const safetyAnalysis = safetyCalculator.calculateSafetyScore({
      lightingData: { coverage: 50 }, // Default for single location
      isolationData: isolationResult.data,
      weatherData: { ...weatherResult.data, risk: weatherRisk },
      timeOfDay: new Date().getHours()
    });

    res.json({
      success: true,
      location: {
        lat: location.lat,
        lng: location.lng
      },
      safetyScore: safetyAnalysis.safetyScore,
      riskLevel: safetyAnalysis.riskLevel,
      breakdown: safetyAnalysis.breakdown,
      warnings: safetyAnalysis.warnings,
      recommendation: safetyAnalysis.recommendation,
      weather: weatherResult.data,
      isolation: isolationResult.data,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Safety Score Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to calculate safety score'
    });
  }
};

/**
 * GET /api/safety/heatmap
 * Get safety heatmap data (optional - for future)
 */
exports.getHeatmap = async (req, res) => {
  try {
    // TODO: Implement heatmap logic
    res.json({
      success: true,
      message: 'Heatmap feature coming soon',
      data: []
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Heatmap unavailable'
    });
  }
};

module.exports = exports;