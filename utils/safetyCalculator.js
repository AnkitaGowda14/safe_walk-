const { RISK_WEIGHTS, SAFETY_LEVELS, TIME_RISK } = require('../config/constants');

/**
 * ANKITA'S CORE SAFETY CALCULATION ENGINE
 * This is the heart of SafeWalk's intelligence
 */

class SafetyCalculator {
  
  /**
   * Calculate overall safety score (0-100)
   * Higher score = Safer route
   * 
   * Formula: 100 - (weighted sum of risk factors)
   */
  calculateSafetyScore(data) {
    const {
      lightingData,
      isolationData,
      weatherData,
      timeOfDay
    } = data;

    // 1. Calculate individual risk scores (0-100, higher = more risky)
    const lightingRisk = this.calculateLightingRisk(lightingData);
    const isolationRisk = this.calculateIsolationRisk(isolationData);
    const weatherRisk = this.calculateWeatherRisk(weatherData);
    const timeRisk = this.calculateTimeRisk(timeOfDay);

    // 2. Apply weights
    const totalRisk = (
      lightingRisk * RISK_WEIGHTS.LIGHTING +
      isolationRisk * RISK_WEIGHTS.ISOLATION +
      weatherRisk * RISK_WEIGHTS.WEATHER +
      timeRisk * RISK_WEIGHTS.TIME_OF_DAY
    );

    // 3. Convert to safety score (invert risk)
    const safetyScore = Math.max(0, Math.min(100, Math.round(100 - totalRisk)));

    // 4. Determine risk level
    const riskLevel = this.getRiskLevel(safetyScore);

    // 5. Generate specific warnings
    const warnings = this.generateWarnings({
      lightingRisk,
      isolationRisk,
      weatherRisk,
      timeRisk,
      safetyScore
    });

    return {
      safetyScore,
      riskLevel,
      breakdown: {
        lighting: Math.round(lightingRisk),
        isolation: Math.round(isolationRisk),
        weather: Math.round(weatherRisk),
        timeOfDay: Math.round(timeRisk)
      },
      warnings,
      recommendation: this.getRecommendation(safetyScore)
    };
  }

  /**
   * Calculate lighting risk (0-100)
   * Based on streetlight coverage
   */
  calculateLightingRisk(lightingData) {
    if (!lightingData || lightingData.coverage === undefined) {
      return 50; // Default moderate risk
    }

    const coverage = lightingData.coverage;

    // Better coverage = lower risk
    if (coverage >= 80) return 10;  // Excellent lighting
    if (coverage >= 60) return 30;  // Good lighting
    if (coverage >= 40) return 50;  // Moderate lighting
    if (coverage >= 20) return 75;  // Poor lighting
    return 95; // Very poor lighting
  }

  /**
   * Calculate isolation risk (0-100)
   * Based on building/POI density
   */
  calculateIsolationRisk(isolationData) {
    if (!isolationData) return 40; // Default

    return isolationData.isolationScore || 40;
  }

  /**
   * Calculate weather risk (0-100)
   * From weatherService
   */
  calculateWeatherRisk(weatherData) {
    if (!weatherData || !weatherData.risk) {
      return 25; // Default low-moderate
    }

    return weatherData.risk;
  }

  /**
   * Calculate time-based risk (0-100)
   */
  calculateTimeRisk(timeOfDay) {
    const hour = timeOfDay || new Date().getHours();

    // Night: 10 PM - 5 AM (High Risk)
    if (hour >= 22 || hour < 5) return 80;

    // Evening: 6 PM - 10 PM (Moderate-High)
    if (hour >= 18 && hour < 22) return 50;

    // Early Morning: 5 AM - 7 AM (Moderate)
    if (hour >= 5 && hour < 7) return 40;

    // Day: 7 AM - 6 PM (Low Risk)
    return 15;
  }

  /**
   * Determine risk level from safety score
   */
  getRiskLevel(score) {
    if (score >= 86) return 'very_safe';
    if (score >= 61) return 'safe';
    if (score >= 31) return 'moderate';
    return 'high_risk';
  }

  /**
   * Generate specific warnings based on risk factors
   */
  generateWarnings(risks) {
    const warnings = [];

    if (risks.lightingRisk > 70) {
      warnings.push({
        type: 'lighting',
        severity: 'high',
        message: 'Poor lighting on this route',
        icon: '💡'
      });
    }

    if (risks.isolationRisk > 70) {
      warnings.push({
        type: 'isolation',
        severity: 'high',
        message: 'Isolated area with few buildings',
        icon: '🏚️'
      });
    }

    if (risks.weatherRisk > 60) {
      warnings.push({
        type: 'weather',
        severity: 'medium',
        message: 'Poor weather visibility',
        icon: '🌧️'
      });
    }

    if (risks.timeRisk > 70) {
      warnings.push({
        type: 'time',
        severity: 'high',
        message: 'Late night hours - high risk time',
        icon: '🌙'
      });
    }

    if (risks.safetyScore < 40) {
      warnings.push({
        type: 'overall',
        severity: 'critical',
        message: 'High risk route - consider alternatives',
        icon: '⚠️'
      });
    }

    return warnings;
  }

  /**
   * Get safety recommendation
   */
  getRecommendation(score) {
    if (score >= 80) {
      return 'This route is safe for travel';
    } else if (score >= 60) {
      return 'Generally safe, but stay alert';
    } else if (score >= 40) {
      return 'Moderate risk - take precautions';
    } else {
      return 'High risk - consider alternative route or transportation';
    }
  }

  /**
   * Get safety color for UI
   */
  getSafetyColor(score) {
    if (score >= 86) return SAFETY_LEVELS.VERY_SAFE.color;
    if (score >= 61) return SAFETY_LEVELS.SAFE.color;
    if (score >= 31) return SAFETY_LEVELS.MODERATE.color;
    return SAFETY_LEVELS.HIGH_RISK.color;
  }
}

module.exports = new SafetyCalculator();