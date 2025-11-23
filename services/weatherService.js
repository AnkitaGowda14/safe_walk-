const axios = require('axios');
const NodeCache = require('node-cache');
const { WEATHER_CONDITIONS, CACHE_DURATION } = require('../config/constants');

const OPENWEATHER_BASE = 'https://api.openweathermap.org/data/2.5';
const API_KEY = process.env.OPENWEATHER_API_KEY;

// Cache weather data for 30 minutes
const cache = new NodeCache({ stdTTL: CACHE_DURATION.WEATHER });

class WeatherService {
  
  /**
   * Get current weather for a location
   * @param {Object} location - {lat, lng}
   * @returns {Promise<Object>} Weather data with visibility
   */
  async getCurrentWeather(location) {
    try {
      // Check cache
      const cacheKey = `${location.lat},${location.lng}`;
      const cached = cache.get(cacheKey);
      if (cached) return { success: true, data: cached, cached: true };

      const response = await axios.get(`${OPENWEATHER_BASE}/weather`, {
        params: {
          lat: location.lat,
          lon: location.lng,
          appid: API_KEY,
          units: 'metric'
        },
        timeout: 8000
      });

      const data = response.data;
      const weatherData = {
        temperature: Math.round(data.main.temp),
        condition: data.weather[0].main,
        description: data.weather[0].description,
        visibility: data.visibility, // meters (max 10000)
        humidity: data.main.humidity,
        windSpeed: data.wind.speed,
        clouds: data.clouds.all,
        timestamp: new Date()
      };

      // Cache result
      cache.set(cacheKey, weatherData);

      return { success: true, data: weatherData, cached: false };

    } catch (error) {
      console.error('Weather API Error:', error.message);
      return {
        success: false,
        data: {
          temperature: 25,
          condition: 'Unknown',
          visibility: 5000,
          timestamp: new Date()
        }
      };
    }
  }

  /**
   * Calculate weather risk score (0-100)
   * Higher = more risky
   */
  calculateWeatherRisk(weatherData) {
    if (!weatherData) return 30;

    const condition = weatherData.condition.toUpperCase();
    let riskScore = 0;

    // Base risk from condition
    if (WEATHER_CONDITIONS[condition]) {
      riskScore = WEATHER_CONDITIONS[condition].risk;
    } else {
      riskScore = 20; // Default moderate
    }

    // Visibility impact (poor visibility = higher risk)
    if (weatherData.visibility < 1000) {
      riskScore += 40;
    } else if (weatherData.visibility < 3000) {
      riskScore += 20;
    } else if (weatherData.visibility < 5000) {
      riskScore += 10;
    }

    // Wind impact
    if (weatherData.windSpeed > 15) {
      riskScore += 20;
    } else if (weatherData.windSpeed > 10) {
      riskScore += 10;
    }

    return Math.min(100, Math.round(riskScore));
  }

  /**
   * Get weather safety status
   */
  getWeatherSafety(weatherData) {
    const risk = this.calculateWeatherRisk(weatherData);
    
    if (risk > 70) {
      return {
        safe: false,
        level: 'high_risk',
        message: 'Dangerous weather conditions',
        recommendation: 'Consider postponing travel'
      };
    } else if (risk > 40) {
      return {
        safe: true,
        level: 'moderate',
        message: 'Moderate weather conditions',
        recommendation: 'Stay alert and cautious'
      };
    } else {
      return {
        safe: true,
        level: 'safe',
        message: 'Good weather conditions',
        recommendation: 'Safe to travel'
      };
    }
  }
}

module.exports = new WeatherService();