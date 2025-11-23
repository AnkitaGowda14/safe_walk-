const tomtomService = require('../services/tomtomService');
const weatherService = require('../services/weatherService');
const osmService = require('../services/osmService');
const safetyCalculator = require('../utils/safetyCalculator');
const Route = require('../models/Route');
const SearchHistory = require('../models/SearchHistory');

/**
 * POST /api/routes/get-route
 * Calculate safe route and SAVE TO MONGODB
 */
exports.getRoute = async (req, res) => {
  try {
    const { origin, destination, userId } = req.body;

    // Validation
    if (!origin || !destination || !origin.lat || !origin.lng || !destination.lat || !destination.lng) {
      return res.status(400).json({
        success: false,
        error: 'Invalid origin or destination coordinates'
      });
    }

    console.log(`🗺️  Calculating route: [${origin.lat}, ${origin.lng}] → [${destination.lat}, ${destination.lng}]`);

    // ============================================
    // CHECK DATABASE FOR CACHED ROUTE (within 1 hour)
    // ============================================
    const existingRoute = await Route.findOne({
      'origin.latitude': origin.lat,
      'origin.longitude': origin.lng,
      'destination.latitude': destination.lat,
      'destination.longitude': destination.lng,
      createdAt: { $gte: new Date(Date.now() - 60 * 60 * 1000) }
    });

    if (existingRoute) {
      console.log('✅ Found cached route in database');
      
      existingRoute.timesViewed += 1;
      await existingRoute.save();

      // Record search
      await SearchHistory.create({
        routeId: existingRoute._id,
        originCoords: { lat: origin.lat, lng: origin.lng },
        destinationCoords: { lat: destination.lat, lng: destination.lng },
        safetyScore: existingRoute.safetyScore,
        userId: userId || null,
        ipAddress: req.ip
      });

      return res.json({
        success: true,
        cached: true,
        route: {
          id: existingRoute._id,
          distance: existingRoute.distance,
          distanceKm: existingRoute.distanceKm,
          duration: existingRoute.duration,
          durationMin: existingRoute.durationMin,
          geometry: existingRoute.geometry,
          safetyScore: existingRoute.safetyScore,
          riskLevel: existingRoute.riskLevel,
          safetyColor: existingRoute.safetyColor,
          breakdown: existingRoute.breakdown,
          warnings: existingRoute.warnings,
          recommendation: existingRoute.recommendation,
          weather: existingRoute.weather,
          lighting: existingRoute.lighting,
          isolation: existingRoute.isolation,
          timestamp: existingRoute.createdAt
        }
      });
    }

    // ============================================
    // STEP 1: Get Route from TomTom
    // ============================================
    const routeResult = await tomtomService.calculateRoute(origin, destination);
    
    if (!routeResult.success) {
      return res.status(400).json({
        success: false,
        error: 'Could not calculate route. Please check coordinates.'
      });
    }

    const route = routeResult.route;
    console.log(`✅ Route calculated: ${(route.distance/1000).toFixed(2)} km`);

    // ============================================
    // STEP 2: Get Weather Data
    // ============================================
    const weatherResult = await weatherService.getCurrentWeather(origin);
    const weatherRisk = weatherService.calculateWeatherRisk(weatherResult.data);
    
    console.log(`🌤️  Weather: ${weatherResult.data.condition}, Risk: ${weatherRisk}`);

    // ============================================
    // STEP 3: Get Streetlight Coverage
    // ============================================
    const lightingResult = await osmService.getStreetlightCoverage(route.geometry.coordinates);
    
    console.log(`💡 Lighting coverage: ${lightingResult.data.coverage}%`);

    // ============================================
    // STEP 4: Check Area Isolation
    // ============================================
    const midIdx = Math.floor(route.geometry.coordinates.length / 2);
    const midPoint = route.geometry.coordinates[midIdx];
    
    const isolationResult = await osmService.checkIsolation({
      lat: midPoint[1],
      lng: midPoint[0]
    });

    console.log(`🏘️  Isolation score: ${isolationResult.data.isolationScore}`);

    // ============================================
    // STEP 5: Calculate Safety Score
    // ============================================
    const safetyAnalysis = safetyCalculator.calculateSafetyScore({
      lightingData: lightingResult.data,
      isolationData: isolationResult.data,
      weatherData: { ...weatherResult.data, risk: weatherRisk },
      timeOfDay: new Date().getHours()
    });

    console.log(`🎯 Safety Score: ${safetyAnalysis.safetyScore}/100 (${safetyAnalysis.riskLevel})`);

    // ============================================
    // STEP 6: SAVE TO MONGODB ⭐
    // ============================================
    const savedRoute = await Route.create({
      origin: {
        latitude: origin.lat,
        longitude: origin.lng,
        address: origin.address || 'Unknown'
      },
      destination: {
        latitude: destination.lat,
        longitude: destination.lng,
        address: destination.address || 'Unknown'
      },
      distance: route.distance,
      distanceKm: (route.distance / 1000).toFixed(2),
      duration: route.duration,
      durationMin: Math.round(route.duration / 60),
      geometry: route.geometry,
      safetyScore: safetyAnalysis.safetyScore,
      riskLevel: safetyAnalysis.riskLevel,
      safetyColor: safetyCalculator.getSafetyColor(safetyAnalysis.safetyScore),
      breakdown: safetyAnalysis.breakdown,
      warnings: safetyAnalysis.warnings,
      recommendation: safetyAnalysis.recommendation,
      weather: {
        condition: weatherResult.data.condition,
        temperature: weatherResult.data.temperature,
        visibility: weatherResult.data.visibility
      },
      lighting: {
        coverage: lightingResult.data.coverage,
        streetlightCount: lightingResult.data.count
      },
      isolation: {
        score: isolationResult.data.isolationScore,
        isIsolated: isolationResult.data.isIsolated
      },
      userId: userId || null,
      ipAddress: req.ip
    });

    console.log(`💾 Route saved to MongoDB with ID: ${savedRoute._id}`);

    // ============================================
    // STEP 7: Record Search History
    // ============================================
    await SearchHistory.create({
      routeId: savedRoute._id,
      originCoords: { lat: origin.lat, lng: origin.lng },
      destinationCoords: { lat: destination.lat, lng: destination.lng },
      safetyScore: savedRoute.safetyScore,
      userId: userId || null,
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });

    // ============================================
    // STEP 8: Send Response to Frontend
    // ============================================
    res.json({
      success: true,
      cached: false,
      route: {
        id: savedRoute._id,
        distance: savedRoute.distance,
        distanceKm: savedRoute.distanceKm,
        duration: savedRoute.duration,
        durationMin: savedRoute.durationMin,
        geometry: savedRoute.geometry,
        safetyScore: savedRoute.safetyScore,
        riskLevel: savedRoute.riskLevel,
        safetyColor: savedRoute.safetyColor,
        breakdown: savedRoute.breakdown,
        warnings: savedRoute.warnings,
        recommendation: savedRoute.recommendation,
        weather: savedRoute.weather,
        lighting: savedRoute.lighting,
        isolation: savedRoute.isolation,
        timestamp: savedRoute.createdAt
      }
    });

  } catch (error) {
    console.error('❌ Route Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to calculate route. Please try again.',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * GET /api/routes/history
 * Get recent routes from database
 */
exports.getHistory = async (req, res) => {
  try {
    const { userId, limit = 10 } = req.query;

    const query = userId ? { userId } : {};
    
    const routes = await Route.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .select('-geometry -warnings');

    res.json({
      success: true,
      count: routes.length,
      routes: routes
    });

  } catch (error) {
    console.error('History Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch history'
    });
  }
};

/**
 * GET /api/routes/:id
 * Get specific route by ID
 */
exports.getRouteById = async (req, res) => {
  try {
    const { id } = req.params;

    const route = await Route.findById(id);

    if (!route) {
      return res.status(404).json({
        success: false,
        error: 'Route not found'
      });
    }

    route.timesViewed += 1;
    await route.save();

    res.json({
      success: true,
      route: route
    });

  } catch (error) {
    console.error('Get Route Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch route'
    });
  }
};

/**
 * POST /api/routes/alternative
 * Get alternative routes
 */
exports.getAlternatives = async (req, res) => {
  try {
    const { origin, destination } = req.body;

    const alternatives = await tomtomService.getAlternatives(origin, destination, 2);

    if (!alternatives.success) {
      return res.status(400).json({
        success: false,
        error: 'No alternative routes found'
      });
    }

    res.json({
      success: true,
      alternatives: alternatives.routes
    });

  } catch (error) {
    console.error('Alternative Routes Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to find alternatives'
    });
  }
};

module.exports = {
  getRoute: exports.getRoute,
  getHistory: exports.getHistory,
  getRouteById: exports.getRouteById,
  getAlternatives: exports.getAlternatives
};