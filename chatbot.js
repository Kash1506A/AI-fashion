// backend/routes/chatbot.js
const express = require('express');
const axios = require('axios');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Chatbot endpoint with Gemini AI (FIXED)
router.post('/chat', authMiddleware, async (req, res) => {
  try {
    const { message, conversationHistory } = req.body;

    if (!message) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a message'
      });
    }

    const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
    
    // Build context from user data
    const userContext = `User Profile:
- Name: ${req.user.name}
- Body Shape: ${req.user.data?.bodyShape || 'Not analyzed yet'}
- Skin Tone: ${req.user.data?.skinTone || 'Not analyzed yet'}
- Suitable Colors: ${req.user.data?.suitableColors?.join(', ') || 'Not determined yet'}

You are FashIntel AI, an expert fashion stylist and personal shopping assistant. Provide personalized fashion advice based on the user's body shape, skin tone, and style preferences. Be friendly, helpful, and specific in your recommendations.`;

    // Prepare conversation history for context
    const contents = [];
    
    // Add system context
    contents.push({
      role: 'user',
      parts: [{ text: userContext }]
    });
    
    contents.push({
      role: 'model',
      parts: [{ text: 'I understand. I\'m FashIntel AI, ready to provide personalized fashion advice.' }]
    });

    // Add conversation history (last 5 messages for context)
    if (conversationHistory && conversationHistory.length > 0) {
      const recentHistory = conversationHistory.slice(-5);
      recentHistory.forEach(msg => {
        contents.push({
          role: msg.role === 'user' ? 'user' : 'model',
          parts: [{ text: msg.text }]
        });
      });
    }

    // Add current message
    contents.push({
      role: 'user',
      parts: [{ text: message }]
    });

    // FIXED: Changed to v1beta API
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        contents: contents,
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1024,
        }
      }
    );

    const aiResponse = response.data.candidates[0].content.parts[0].text;

    res.json({
      success: true,
      message: aiResponse,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Chatbot Error:', error.response?.data || error.message);
    res.status(500).json({
      success: false,
      message: 'Sorry, I encountered an error. Please try again.',
      error: error.message
    });
  }
});

// Get fashion tips based on user profile
router.get('/tips', authMiddleware, async (req, res) => {
  try {
    const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
    
    const prompt = `Generate 5 personalized fashion tips for someone with:
- Body Shape: ${req.user.data?.bodyShape || 'General'}
- Skin Tone: ${req.user.data?.skinTone || 'General'}

Provide practical, actionable tips in a JSON array format:
[
  "Tip 1",
  "Tip 2",
  ...
]`;

    // FIXED: Changed to v1beta API
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        contents: [{
          parts: [{ text: prompt }]
        }]
      }
    );

    const text = response.data.candidates[0].content.parts[0].text;
    
    // Extract JSON array from response
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    const tips = jsonMatch ? JSON.parse(jsonMatch[0]) : [];

    res.json({
      success: true,
      tips
    });
  } catch (error) {
    console.error('Tips Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating tips',
      error: error.message
    });
  }
});

module.exports = router;