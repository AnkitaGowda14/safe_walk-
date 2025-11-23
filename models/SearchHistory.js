const mongoose = require('mongoose');

const searchHistorySchema = new mongoose.Schema({
  routeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Route', required: true },
  originCoords: { lat: Number, lng: Number },
  destinationCoords: { lat: Number, lng: Number },
  safetyScore: { type: Number, min: 0, max: 100 },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
  sessionId: String,
  ipAddress: String,
  userAgent: String,
  searchedAt: { type: Date, default: Date.now }
}, {
  timestamps: true
});

searchHistorySchema.index({ routeId: 1 });
searchHistorySchema.index({ searchedAt: -1 });

module.exports = mongoose.model('SearchHistory', searchHistorySchema);