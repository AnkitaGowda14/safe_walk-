# SafeWalk Backend API 🛣️

**AI-Powered Route Safety Companion**  
*Backend API built with Node.js, Express, and MongoDB*

**Developer:** Ankita Gowda (UID: 30093)  
**Role:** Node.js Backend Developer - Core Logic & APIs  
**Team:** PathFinders  
**Hackathon:** KATATHON 5.0

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Configuration](#configuration)
- [API Endpoints](#api-endpoints)
- [Safety Score Algorithm](#safety-score-algorithm)
- [Database Schema](#database-schema)
- [Testing](#testing)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)

---

## 🎯 Overview

SafeWalk Backend is the core intelligence system that powers the SafeWalk mobile application. It calculates safe routes by analyzing multiple factors including:

- 🌟 Street lighting coverage (OpenStreetMap)
- 🏘️ Area isolation and population density
- 🌤️ Weather conditions and visibility (OpenWeather)
- ⏰ Time of day risk factors
- 📊 Crowd-sourced safety reports
- 🤖 AI-powered safety insights (Google Gemini)

**Safety Score Range:** 0-100 (Higher = Safer)

---

## ✨ Features

### Core Features
- ✅ **Real-time Route Calculation** - TomTom API integration
- ✅ **Safety Score Analysis** - Multi-factor risk assessment
- ✅ **Route Caching** - Database-backed for faster responses
- ✅ **Weather Integration** - Real-time visibility data
- ✅ **Streetlight Mapping** - OSM Overpass API
- ✅ **AI Safety Assistant** - Google Gemini chatbot
- ✅ **Search History** - Track and analyze popular routes
- ✅ **Alternative Routes** - Find safer alternatives

### Innovations
- 🧠 **Smart Risk Engine** - Weighted multi-factor analysis
- ⚡ **Intelligent Caching** - 1-hour route cache
- 🎯 **Location-based Safety Scores** - Real-time area assessment
- 🤖 **AI-powered Recommendations** - Contextual safety tips

---

## 🛠️ Tech Stack

### Backend Framework
- **Node.js** v18+
- **Express.js** 4.18+
- **Mongoose** 8.0+

### Database
- **MongoDB Atlas** (Cloud Database)

### External APIs
- **TomTom Routing API** - Route calculation
- **OpenWeather API** - Weather data & visibility
- **OpenStreetMap (Overpass API)** - Streetlight & POI data
- **Google Gemini AI** - AI safety insights

### NPM Packages
```json
{
  "express": "^4.18.2",
  "mongoose": "^8.0.0",
  "axios": "^1.6.0",
  "dotenv": "^16.3.1",
  "cors": "^2.8.5",
  "@google/generative-ai": "^0.1.3",
  "node-cache": "^5.1.2"
}
```

---

## 📁 Project Structure

```
safewalk-backend/
├── config/
│   ├── constants.js           # Safety calculation constants
│   └── database.js            # MongoDB connection (optional)
├── controllers/
│   ├── routeController.js     # Route calculation logic
│   ├── safetyController.js    # Safety score logic
│   └── aiController.js        # AI chatbot logic
├── models/
│   ├── Route.js               # Route schema
│   └── SearchHistory.js       # Search tracking schema
├── routes/
│   ├── routeRoutes.js         # Route endpoints
│   ├── safetyRoutes.js        # Safety endpoints
│   └── aiRoutes.js            # AI endpoints
├── services/
│   ├── tomtomService.js       # TomTom API integration
│   ├── weatherService.js      # OpenWeather integration
│   ├── osmService.js          # OpenStreetMap integration
│   └── aiService.js           # Google Gemini integration
├── utils/
│   └── safetyCalculator.js    # Core safety algorithm
├── .env                       # Environment variables
├── .gitignore
├── server.js                  # Main server file
├── package.json
└── README.md
```

---

## 🚀 Installation

### Prerequisites
- Node.js v18 or higher
- npm or yarn
- MongoDB Atlas account
- API keys (TomTom, OpenWeather, Gemini)

### Step 1: Clone Repository
```bash
git clone https://github.com/your-team/safewalk-backend.git
cd safewalk-backend
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Configure Environment Variables
Create `.env` file:
```bash
cp .env.example .env
```

Edit `.env` with your API keys (see Configuration section)

### Step 4: Start Server
```bash
# Development mode
npm run dev

# Production mode
npm start
```

Server runs on: `http://localhost:5000`

---

## ⚙️ Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
# Server
PORT=5000
NODE_ENV=development

# MongoDB Atlas
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/safewalk?appName=Cluster0

# TomTom API (https://developer.tomtom.com/)
TOMTOM_API_KEY=your_tomtom_api_key

# OpenWeather API (https://openweathermap.org/api)
OPENWEATHER_API_KEY=your_openweather_api_key

# Google Gemini AI (https://makersuite.google.com/app/apikey)
GEMINI_API_KEY=your_gemini_api_key

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000
```

### Getting API Keys

#### 1. MongoDB Atlas
1. Sign up at https://www.mongodb.com/cloud/atlas
2. Create free cluster
3. Go to "Connect" → "Connect your application"
4. Copy connection string
5. **Important:** Add `/safewalk` before `?` in connection string

#### 2. TomTom API
1. Sign up at https://developer.tomtom.com/
2. Create new app
3. Copy API key from dashboard
4. Free tier: 2,500 requests/day

#### 3. OpenWeather API
1. Sign up at https://openweathermap.org/api
2. Generate API key
3. Free tier: 1,000 requests/day

#### 4. Google Gemini AI
1. Visit https://makersuite.google.com/app/apikey
2. Create API key
3. Free tier available

---

## 🌐 API Endpoints

### Base URL
```
http://localhost:5000
```

### Health Check
```http
GET /health
```

**Response:**
```json
{
  "status": "OK",
  "message": "SafeWalk Backend is running",
  "developer": "Ankita Gowda",
  "timestamp": "2024-11-23T10:30:00.000Z"
}
```

---

### 1. Calculate Safe Route

**Endpoint:** `POST /api/routes/get-route`

**Description:** Calculate route with safety analysis and save to database

**Request Body:**
```json
{
  "origin": {
    "lat": 18.5204,
    "lng": 73.8567,
    "address": "Pune Railway Station"
  },
  "destination": {
    "lat": 18.5314,
    "lng": 73.8446,
    "address": "Koregaon Park"
  },
  "userId": "optional_user_id"
}
```

**Response:**
```json
{
  "success": true,
  "cached": false,
  "route": {
    "id": "674123abc456def789012345",
    "distance": 1980,
    "distanceKm": "1.98",
    "duration": 1188,
    "durationMin": 20,
    "geometry": {
      "type": "LineString",
      "coordinates": [[73.8567, 18.5204], ...]
    },
    "safetyScore": 75,
    "riskLevel": "safe",
    "safetyColor": "#EAB308",
    "breakdown": {
      "lighting": 45,
      "isolation": 30,
      "weather": 20,
      "timeOfDay": 15
    },
    "warnings": [
      {
        "type": "lighting",
        "severity": "medium",
        "message": "Poor lighting on this route",
        "icon": "💡"
      }
    ],
    "recommendation": "Generally safe, but stay alert",
    "weather": {
      "condition": "Clear",
      "temperature": 25,
      "visibility": 10000
    },
    "lighting": {
      "coverage": 65,
      "streetlightCount": 23
    },
    "isolation": {
      "score": 35,
      "isIsolated": false
    },
    "timestamp": "2024-11-23T10:30:00.000Z"
  }
}
```

---

### 2. Get Alternative Routes

**Endpoint:** `POST /api/routes/alternative`

**Request Body:**
```json
{
  "origin": {
    "lat": 18.5204,
    "lng": 73.8567
  },
  "destination": {
    "lat": 18.5314,
    "lng": 73.8446
  }
}
```

**Response:**
```json
{
  "success": true,
  "alternatives": [
    {
      "distance": 1980,
      "duration": 1188,
      "geometry": { "coordinates": [...] }
    },
    {
      "distance": 2100,
      "duration": 1260,
      "geometry": { "coordinates": [...] }
    }
  ]
}
```

---

### 3. Get Route History

**Endpoint:** `GET /api/routes/history?limit=10`

**Query Parameters:**
- `limit` (optional): Number of routes to return (default: 10)
- `userId` (optional): Filter by user ID

**Response:**
```json
{
  "success": true,
  "count": 5,
  "routes": [
    {
      "_id": "674123abc...",
      "origin": {
        "latitude": 18.5204,
        "longitude": 73.8567
      },
      "destination": {
        "latitude": 18.5314,
        "longitude": 73.8446
      },
      "safetyScore": 75,
      "distance": 1980,
      "distanceKm": "1.98",
      "riskLevel": "safe",
      "timesViewed": 3,
      "createdAt": "2024-11-23T10:30:00.000Z"
    }
  ]
}
```

---

### 4. Get Route by ID

**Endpoint:** `GET /api/routes/:id`

**Example:** `GET /api/routes/674123abc456def789012345`

**Response:** Complete route details (same as calculate route response)

---

### 5. Get Safety Score for Location

**Endpoint:** `POST /api/safety/get-safety-score`

**Request Body:**
```json
{
  "location": {
    "lat": 18.5204,
    "lng": 73.8567
  }
}
```

**Response:**
```json
{
  "success": true,
  "location": {
    "lat": 18.5204,
    "lng": 73.8567
  },
  "safetyScore": 68,
  "riskLevel": "safe",
  "breakdown": {
    "lighting": 40,
    "isolation": 35,
    "weather": 20,
    "timeOfDay": 15
  },
  "warnings": [...],
  "recommendation": "Generally safe, but stay alert",
  "weather": {...},
  "isolation": {...}
}
```

---

### 6. AI Safety Summary

**Endpoint:** `POST /api/ai/ai-summary`

**Request Body:**
```json
{
  "routeData": {
    "distance": 1980,
    "duration": 1188,
    "safetyScore": 75,
    "riskLevel": "safe",
    "lighting": {
      "coverage": 65
    },
    "weather": {
      "condition": "Clear"
    }
  }
}
```

**Response:**
```json
{
  "success": true,
  "summary": "This route is generally safe with a score of 75/100. The area has decent lighting coverage at 65%, and weather conditions are favorable. However, stay alert in isolated areas...",
  "quickTips": [
    "🔦 Carry a flashlight or use phone torch",
    "👥 Share your location with emergency contacts",
    "📱 Keep your phone charged",
    "🚶 Walk confidently and stay aware"
  ],
  "timestamp": "2024-11-23T10:30:00.000Z"
}
```

---

### 7. AI Chatbot

**Endpoint:** `POST /api/ai/chat`

**Request Body:**
```json
{
  "message": "What safety precautions should I take while walking at night?",
  "location": "Pune, India",
  "time": "22:00"
}
```

**Response:**
```json
{
  "success": true,
  "response": "When walking at night in Pune, always stay on well-lit main roads and avoid shortcuts through isolated areas. Share your live location with trusted contacts, keep your phone charged, and stay alert to your surroundings. Carry a flashlight or use your phone's torch, and consider walking with someone if possible."
}
```

---

## 🧠 Safety Score Algorithm

### Formula

```
Safety Score = 100 - (Weighted Risk Score)

Where:
Weighted Risk Score = 
  (Lighting Risk × 0.30) +
  (Isolation Risk × 0.25) +
  (Weather Risk × 0.15) +
  (Time Risk × 0.10) +
  (Crowd Reports × 0.20)
```

### Risk Factors

#### 1. Lighting Risk (30% weight)
- **Data Source:** OpenStreetMap Overpass API
- **Calculation:** Streetlight coverage along route
- **Scoring:**
  - 80%+ coverage → 10 risk (Very Safe)
  - 60-80% coverage → 30 risk (Safe)
  - 40-60% coverage → 50 risk (Moderate)
  - 20-40% coverage → 75 risk (Risky)
  - <20% coverage → 95 risk (Very Risky)

#### 2. Isolation Risk (25% weight)
- **Data Source:** OpenStreetMap building/POI density
- **Calculation:** Number of buildings within 500m radius
- **Scoring:**
  - 50+ buildings → 10 risk (Dense area)
  - 20-50 buildings → 35 risk (Moderate)
  - 5-20 buildings → 65 risk (Sparse)
  - <5 buildings → 90 risk (Isolated)

#### 3. Weather Risk (15% weight)
- **Data Source:** OpenWeather API
- **Factors:** Visibility, condition, wind speed
- **Scoring:**
  - Clear/Good visibility (>5km) → 10 risk
  - Cloudy/Moderate visibility → 20 risk
  - Rain/Poor visibility → 40 risk
  - Heavy rain/fog → 60 risk
  - Thunderstorm → 70 risk

#### 4. Time Risk (10% weight)
- **Data Source:** System clock
- **Scoring:**
  - Day (7 AM - 6 PM) → 15 risk
  - Evening (6 PM - 10 PM) → 50 risk
  - Night (10 PM - 5 AM) → 80 risk
  - Early morning (5 AM - 7 AM) → 40 risk

#### 5. Crowd Reports (20% weight)
- **Data Source:** User-submitted safety reports (future)
- **Calculation:** Average safety rating from nearby reports
- **Scoring:** Based on user feedback (1-5 stars)

### Safety Levels

| Score | Level | Color | Description |
|-------|-------|-------|-------------|
| 86-100 | Very Safe | 🟢 Green | Excellent lighting, populated area |
| 61-85 | Safe | 🟡 Yellow | Good conditions, stay alert |
| 31-60 | Moderate | 🟠 Orange | Some risks, take precautions |
| 0-30 | High Risk | 🔴 Red | Dangerous conditions, avoid if possible |

---

## 💾 Database Schema

### Route Collection

```javascript
{
  _id: ObjectId,
  origin: {
    latitude: Number,
    longitude: Number,
    address: String
  },
  destination: {
    latitude: Number,
    longitude: Number,
    address: String
  },
  distance: Number,        // meters
  distanceKm: String,
  duration: Number,        // seconds
  durationMin: Number,
  geometry: {
    type: "LineString",
    coordinates: [[Number]] // [lng, lat] pairs
  },
  safetyScore: Number,     // 0-100
  riskLevel: String,       // very_safe, safe, moderate, high_risk
  safetyColor: String,
  breakdown: {
    lighting: Number,
    isolation: Number,
    weather: Number,
    timeOfDay: Number
  },
  warnings: [
    {
      type: String,
      severity: String,
      message: String,
      icon: String
    }
  ],
  recommendation: String,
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
  userId: ObjectId,
  ipAddress: String,
  timesViewed: Number,
  createdAt: Date,
  updatedAt: Date
}
```

### SearchHistory Collection

```javascript
{
  _id: ObjectId,
  routeId: ObjectId,
  originCoords: { lat: Number, lng: Number },
  destinationCoords: { lat: Number, lng: Number },
  safetyScore: Number,
  userId: ObjectId,
  ipAddress: String,
  userAgent: String,
  searchedAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🧪 Testing

### Manual Testing with Thunder Client

#### Test 1: Health Check
```
GET http://localhost:5000/health
```

#### Test 2: Calculate Route
```
POST http://localhost:5000/api/routes/get-route
Content-Type: application/json

{
  "origin": {"lat": 18.5204, "lng": 73.8567},
  "destination": {"lat": 18.5314, "lng": 73.8446}
}
```

#### Test 3: Get History
```
GET http://localhost:5000/api/routes/history?limit=5
```

### Test Locations

#### Pune
```json
// Pune Station → Koregaon Park
{"origin": {"lat": 18.5204, "lng": 73.8567}, "destination": {"lat": 18.5314, "lng": 73.8446}}

// Shivaji Nagar → Deccan
{"origin": {"lat": 18.5304, "lng": 73.8497}, "destination": {"lat": 18.5179, "lng": 73.8449}}
```

#### Bangalore
```json
// MG Road → Koramangala
{"origin": {"lat": 12.9716, "lng": 77.5946}, "destination": {"lat": 12.9352, "lng": 77.6245}}
```

---

## 🚢 Deployment

### Deploy to Heroku

```bash
# Install Heroku CLI
npm install -g heroku

# Login
heroku login

# Create app
heroku create safewalk-api

# Set environment variables
heroku config:set MONGODB_URI="your_mongodb_uri"
heroku config:set TOMTOM_API_KEY="your_key"
heroku config:set OPENWEATHER_API_KEY="your_key"
heroku config:set GEMINI_API_KEY="your_key"

# Deploy
git push heroku main

# Open
heroku open
```

### Deploy to Railway

1. Go to https://railway.app/
2. Connect GitHub repository
3. Add environment variables
4. Deploy automatically

### Deploy to Render

1. Go to https://render.com/
2. Create new Web Service
3. Connect repository
4. Add environment variables
5. Deploy

---

## 🐛 Troubleshooting

### MongoDB Connection Issues

**Problem:** "MongoServerError: bad auth"
```bash
# Solution: Check username/password in .env
# URL-encode special characters in password
# Example: MyPass@123 → MyPass%40123
```

**Problem:** Connection timeout
```bash
# Solution 1: Add 0.0.0.0/0 to Network Access in Atlas
# Solution 2: Add your IP to whitelist
```

**Problem:** Database name shows as "test"
```bash
# Solution: Add /safewalk to connection string
MONGODB_URI=mongodb+srv://user:pass@cluster.net/safewalk?...
```

### API Issues

**Problem:** TomTom API returns 403
```bash
# Check API key is correct
# Verify free tier limits not exceeded
```

**Problem:** Weather data unavailable
```bash
# Check OpenWeather API key
# Verify coordinates are valid
```

**Problem:** OSM Overpass timeout (504)
```bash
# This is normal - OSM API can be slow
# System uses default values when timeout occurs
```

### Route Not Saving to Database

```bash
# Run debug script
node test-atlas.js

# Check:
# 1. Connection string has /safewalk
# 2. Database name shows as "safewalk"
# 3. MongoDB user has write permissions
```

---

## 📊 Performance Metrics

- **Route Calculation:** 2-5 seconds (first time)
- **Cached Route:** <100ms (from database)
- **Safety Score Calculation:** 1-3 seconds
- **AI Summary:** 3-8 seconds
- **Database Query:** <50ms

---

## 🤝 Team Integration

### Frontend Integration (Anushka)

**Base URL:** `http://localhost:5000`

**Main Endpoint:**
```javascript
// Calculate route
const response = await fetch('http://localhost:5000/api/routes/get-route', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    origin: { lat: 18.5204, lng: 73.8567 },
    destination: { lat: 18.5314, lng: 73.8446 }
  })
});

const data = await response.json();
console.log(data.route.safetyScore); // 75
```

---

## 📝 License

MIT License - PathFinders Team, KATATHON 5.0

---

## 👥 Contributors

- **Ankita Gowda** (UID: 30093) - Backend Developer
- **Anushka Ghanwat** (UID: 2868) - Frontend Developer
- **Rajkanya Patil** (UID: 2944) - Team Leader
- **Pratiksha Shinde** (UID: 2973) - AI/ML
- **Somya Singh Kushwah** (UID: 4360) - Full Stack

---

## 📞 Support

For issues or questions:
- Create an issue in GitHub repository
- Contact: ankitagowda36@example.com

---

**Built with ❤️ by Team PathFinders for KATATHON 5.0**
