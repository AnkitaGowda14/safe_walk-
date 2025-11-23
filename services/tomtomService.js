const axios = require('axios');

/**
 * TomTom Routing API Integration
 * Handles route calculation between origin and destination
 */

const TOMTOM_BASE = 'https://api.tomtom.com';
const API_KEY = process.env.TOMTOM_API_KEY;

class TomTomService {
  
  /**
   * Calculate route between two points
   * @param {Object} origin - {lat, lng}
   * @param {Object} destination - {lat, lng}
   * @returns {Promise<Object>} Route data with geometry
   */
  async calculateRoute(origin, destination) {
    try {
      const url = `${TOMTOM_BASE}/routing/1/calculateRoute/${origin.lat},${origin.lng}:${destination.lat},${destination.lng}/json`;
      
      const response = await axios.get(url, {
        params: {
          key: API_KEY,
          travelMode: 'pedestrian',
          routeType: 'fastest',
          traffic: true,
          instructionsType: 'text'
        },
        timeout: 10000
      });

      if (!response.data.routes || response.data.routes.length === 0) {
        throw new Error('No routes found');
      }

      const route = response.data.routes[0];
      
      return {
        success: true,
        route: {
          distance: route.summary.lengthInMeters,
          duration: route.summary.travelTimeInSeconds,
          geometry: {
            type: 'LineString',
            coordinates: route.legs[0].points.map(p => [p.longitude, p.latitude])
          },
          instructions: route.guidance?.instructions || []
        }
      };

    } catch (error) {
      console.error('TomTom API Error:', error.message);
      return {
        success: false,
        error: 'Failed to calculate route'
      };
    }
  }

  /**
   * Get multiple alternative routes
   */
  async getAlternatives(origin, destination, maxAlternatives = 2) {
    try {
      const url = `${TOMTOM_BASE}/routing/1/calculateRoute/${origin.lat},${origin.lng}:${destination.lat},${destination.lng}/json`;
      
      const response = await axios.get(url, {
        params: {
          key: API_KEY,
          maxAlternatives: maxAlternatives,
          travelMode: 'pedestrian',
          traffic: true
        }
      });

      return {
        success: true,
        routes: response.data.routes.map(r => ({
          distance: r.summary.lengthInMeters,
          duration: r.summary.travelTimeInSeconds,
          geometry: {
            coordinates: r.legs[0].points.map(p => [p.longitude, p.latitude])
          }
        }))
      };

    } catch (error) {
      console.error('TomTom Alternatives Error:', error.message);
      return { success: false, routes: [] };
    }
  }
}

module.exports = new TomTomService();