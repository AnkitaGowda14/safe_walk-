const mongoose = require('mongoose');

const routeSchema = new mongoose.Schema({
  origin: {
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    address: { type: String }
  },
  
  destination: {
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    address: { type: String }
  },

  distance: { type: Number, required: true },
  distanceKm: { type: String, required: true },
  duration: { type: Number, required: true },
  durationMin: { type: Number, required: true },

  geometry: {
    type: { type: String, enum: ['LineString'], default: 'LineString' },
    coordinates: { type: [[Number]], required: true }
  },

  safetyScore: { type: Number, required: true, min: 0, max: 100 },
  riskLevel: { type: String, enum: ['very_safe', 'safe', 'moderate', 'high_risk'], required: true },
  safetyColor: { type: String, required: true },

  breakdown: {
    lighting: { type: Number, default: 0 },
    isolation: { type: Number, default: 0 },
    weather: { type: Number, default: 0 },
    timeOfDay: { type: Number, default: 0 }
  },

  warnings: [{
    type: { type: String },
    severity: { type: String },
    message: { type: String },
    icon: { type: String }
  }],

  recommendation: { type: String, required: true },

  weather: {
    condition: String,
    temperature: Number,
    visibility: Number
  },

  lighting: {
    coverage: Number,
    streetlightCount: Number
  },

  isolation: {
    score: Number,
    isIsolated: Boolean
  },

  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
  ipAddress: String,
  timesViewed: { type: Number, default: 1 }
}, {
  timestamps: true
});

routeSchema.index({ safetyScore: 1 });
routeSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Route', routeSchema);