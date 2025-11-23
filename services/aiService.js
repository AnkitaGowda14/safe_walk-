const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

class AIService {
  
  /**
   * Generate AI safety summary for a route
   * Integrated with Anushka's frontend
   */
  async generateSafetySummary(routeData) {
    try {
      const model = genAI.getGenerativeModel({ model: "gemini-pro" });

      const prompt = `You are a safety assistant for SafeWalk app. Analyze this route and provide safety insights.

Route Details:
- Distance: ${(routeData.distance / 1000).toFixed(2)} km
- Duration: ${Math.round(routeData.duration / 60)} minutes
- Safety Score: ${routeData.safetyScore}/100
- Risk Level: ${routeData.riskLevel}
- Lighting Coverage: ${routeData.lightingCoverage || 'N/A'}%
- Weather: ${routeData.weather?.condition || 'Unknown'}
- Time: ${new Date().getHours()}:00

Provide:
1. Overall safety assessment (2 sentences)
2. 3 specific safety tips
3. 1 alternative suggestion if risk is high

Keep response concise and actionable.`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      return {
        success: true,
        summary: text,
        timestamp: new Date()
      };

    } catch (error) {
      console.error('AI Service Error:', error.message);
      return {
        success: false,
        summary: 'Unable to generate AI summary at this time.',
        error: error.message
      };
    }
  }

  /**
   * AI Chatbot for safety questions
   */
  async chat(userMessage, context = {}) {
    try {
      const model = genAI.getGenerativeModel({ model: "gemini-pro" });

      const prompt = `You are SafeWalk's safety assistant. User is in ${context.location || 'unknown location'} at ${context.time || 'unknown time'}.

User question: ${userMessage}

Provide helpful, concise safety advice in 3-4 sentences. Focus on practical tips.`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      return {
        success: true,
        response: text
      };

    } catch (error) {
      console.error('AI Chat Error:', error.message);
      return {
        success: false,
        response: 'Sorry, I cannot respond right now. Please try again.'
      };
    }
  }

  /**
   * Generate quick safety tips based on conditions
   */
  generateQuickTips(conditions) {
    const tips = [];

    if (conditions.lightingCoverage < 50) {
      tips.push("🔦 Carry a flashlight or use phone torch");
    }

    if (conditions.isIsolated) {
      tips.push("👥 Consider traveling with someone");
    }

    if (conditions.weather?.visibility < 3000) {
      tips.push("👁️ Poor visibility - wear bright colors");
    }

    const hour = new Date().getHours();
    if (hour >= 22 || hour < 6) {
      tips.push("🌙 Stay on well-lit main roads");
    }

    if (conditions.safetyScore < 50) {
      tips.push("📱 Share live location with emergency contacts");
    }

    return tips.slice(0, 4); // Max 4 tips
  }
}

module.exports = new AIService();