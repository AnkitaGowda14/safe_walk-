const axios = require('axios');
const NodeCache = require('node-cache');
const { CACHE_DURATION } = require('../config/constants');

const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';

// Cache OSM data for 2 hours
const cache = new NodeCache({ stdTTL: CACHE_DURATION.OSM_DATA });

class OSMService {
  
  /**
   * Get streetlight coverage for a route
   * @param {Array} coordinates - Array of [lng, lat] points
   * @returns {Promise<Object>} Lighting data
   */
  async getStreetlightCoverage(coordinates) {
    try {
      // Create bounding box
      const lats = coordinates.map(c => c[1]);
      const lngs = coordinates.map(c => c[0]);
      
      const bbox = {
        south: Math.min(...lats) - 0.005,
        west: Math.min(...lngs) - 0.005,
        north: Math.max(...lats) + 0.005,
        east: Math.max(...lngs) + 0.005
      };

      // Check cache
      const cacheKey = `lights_${bbox.south}_${bbox.west}`;
      const cached = cache.get(cacheKey);
      if (cached) return { success: true, data: cached, cached: true };

      // Overpass query for streetlights
      const query = `
        [out:json][timeout:25];
        (
          node["highway"="street_lamp"](${bbox.south},${bbox.west},${bbox.north},${bbox.east});
          way["lit"="yes"](${bbox.south},${bbox.west},${bbox.north},${bbox.east});
        );
        out body;
      `;

      const response = await axios.post(
        OVERPASS_URL,
        `data=${encodeURIComponent(query)}`,
        {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          timeout: 30000
        }
      );

      const streetlights = response.data.elements
        .filter(el => el.lat && el.lon)
        .map(light => ({
          lat: light.lat,
          lng: light.lon
        }));

      // Calculate coverage
      const coverage = this.calculateCoverage(coordinates, streetlights);

      const result = {
        count: streetlights.length,
        coverage: coverage,
        streetlights: streetlights
      };

      cache.set(cacheKey, result);

      return { success: true, data: result, cached: false };

    } catch (error) {
      console.error('OSM Streetlight Error:', error.message);
      return {
        success: false,
        data: {
          count: 0,
          coverage: 0,
          streetlights: []
        }
      };
    }
  }

  /**
   * Calculate lighting coverage percentage
   */
  calculateCoverage(routePoints, streetlights) {
    if (streetlights.length === 0) return 0;
    
    const LIGHT_RADIUS = 50; // meters
    let coveredPoints = 0;

    for (const point of routePoints) {
      const hasLight = streetlights.some(light => {
        const distance = this.getDistance(
          point[1], point[0],
          light.lat, light.lng
        );
        return distance <= LIGHT_RADIUS;
      });

      if (hasLight) coveredPoints++;
    }

    return Math.round((coveredPoints / routePoints.length) * 100);
  }

  /**
   * Check if area is isolated (low population)
   */
  async checkIsolation(location) {
    try {
      const radius = 0.005; // ~500m
      const bbox = {
        south: location.lat - radius,
        west: location.lng - radius,
        north: location.lat + radius,
        east: location.lng + radius
      };

      const query = `
        [out:json][timeout:25];
        (
          node["building"](${bbox.south},${bbox.west},${bbox.north},${bbox.east});
          node["shop"](${bbox.south},${bbox.west},${bbox.north},${bbox.east});
          node["amenity"](${bbox.south},${bbox.west},${bbox.north},${bbox.east});
        );
        out count;
      `;

      const response = await axios.post(
        OVERPASS_URL,
        `data=${encodeURIComponent(query)}`,
        {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          timeout: 30000
        }
      );

      const count = response.data.elements.length;

      // Calculate isolation score
      let isolationScore;
      if (count > 50) isolationScore = 10;      // Dense - safe
      else if (count > 20) isolationScore = 35; // Moderate
      else if (count > 5) isolationScore = 65;  // Sparse - risky
      else isolationScore = 90;                  // Very isolated - high risk

      return {
        success: true,
        data: {
          buildingCount: count,
          isolationScore: isolationScore,
          isIsolated: isolationScore > 60
        }
      };

    } catch (error) {
      console.error('OSM Isolation Error:', error.message);
      return {
        success: false,
        data: {
          buildingCount: 0,
          isolationScore: 50,
          isIsolated: false
        }
      };
    }
  }

  /**
   * Calculate distance between two points (Haversine)
   */
  getDistance(lat1, lon1, lat2, lon2) {
    const R = 6371e3; // Earth radius in meters
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  }
}

module.exports = new OSMService();