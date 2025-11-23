/**
 * Constants for Safety Score Calculation
 * Used by Ankita's Risk Engine
 */

module.exports = {
  // Risk Weights (must sum to 1.0)
  RISK_WEIGHTS: {
    LIGHTING: 0.30,      // 30% - Street lighting coverage
    ISOLATION: 0.25,     // 25% - Area population/isolation
    WEATHER: 0.15,       // 15% - Weather visibility
    CROWD_REPORTS: 0.20, // 20% - User safety reports
    TIME_OF_DAY: 0.10    // 10% - Day vs Night
  },

  // Safety Score Ranges (0-100)
  SAFETY_LEVELS: {
    VERY_SAFE: { min: 86, color: '#22C55E', label: 'Very Safe' },
    SAFE: { min: 61, color: '#EAB308', label: 'Safe' },
    MODERATE: { min: 31, color: '#F97316', label: 'Moderate Risk' },
    HIGH_RISK: { min: 0, color: '#EF4444', label: 'High Risk' }
  },

  // Weather Risk Mapping
  WEATHER_CONDITIONS: {
    CLEAR: { risk: 0, multiplier: 1.0 },
    CLOUDS: { risk: 10, multiplier: 1.1 },
    RAIN: { risk: 30, multiplier: 1.3 },
    HEAVY_RAIN: { risk: 50, multiplier: 1.5 },
    FOG: { risk: 60, multiplier: 1.6 },
    MIST: { risk: 45, multiplier: 1.4 },
    SNOW: { risk: 40, multiplier: 1.4 },
    THUNDERSTORM: { risk: 70, multiplier: 1.7 }
  },

  // Time-based Risk Multipliers
  TIME_RISK: {
    NIGHT: { start: 22, end: 5, score: 80 },        // 10 PM - 5 AM (High Risk)
    EVENING: { start: 18, end: 22, score: 50 },     // 6 PM - 10 PM (Moderate)
    EARLY_MORNING: { start: 5, end: 7, score: 60 }, // 5 AM - 7 AM (Moderate-High)
    DAY: { start: 7, end: 18, score: 20 }           // 7 AM - 6 PM (Low Risk)
  },

  // Alert Thresholds
  ALERTS: {
    LOW_LIGHT_COVERAGE: 40,      // % - Trigger warning if lighting < 40%
    HIGH_ISOLATION_SCORE: 70,    // Trigger if isolation > 70
    POOR_VISIBILITY: 1000,       // meters - Weather visibility threshold
    HIGH_RISK_THRESHOLD: 70      // Overall risk score threshold
  },

  // API Limits
  CACHE_DURATION: {
    ROUTE: 3600,        // 1 hour (seconds)
    WEATHER: 1800,      // 30 minutes
    OSM_DATA: 7200      // 2 hours (streetlights don't change often)
  }
};