// backend/routes/analysis.js
const express = require('express');
const authMiddleware = require('../middleware/auth');
const User = require('../models/User');
const axios = require('axios');

const router = express.Router();

// Helper function to analyze body shape using Google Gemini Vision API (FIXED)
async function analyzeBodyShapeWithGemini(imageData) {
  try {
    const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
    
    // Remove data URL prefix if present
    const base64Image = imageData.replace(/^data:image\/\w+;base64,/, '');
    
    // FIXED: Changed to v1beta API endpoint
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        contents: [{
          parts: [
            {
              text: `Analyze this person's body shape and skin tone. Provide your response in this exact JSON format:
{
  "bodyShape": "one of: Hourglass, Pear, Apple, Rectangle, Inverted Triangle",
  "skinTone": "one of: Warm, Cool, Neutral",
  "confidence": "percentage as number",
  "analysis": "brief explanation"
}

Be precise and choose only from the specified options.`
            },
            {
              inline_data: {
                mime_type: "image/jpeg",
                data: base64Image
              }
            }
          ]
        }]
      }
    );

    const text = response.data.candidates[0].content.parts[0].text;
    
    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    throw new Error('Unable to parse AI response');
  } catch (error) {
    console.error('Gemini API Error:', error.response?.data || error.message);
    throw error;
  }
}

// Helper function for virtual try-on - MOCK VERSION (Segmind requires credits)
async function virtualTryOnMock(userPhoto, outfitPhoto) {
  // Since Segmind API requires credits, return a mock response
  console.log('⚠️ Using mock virtual try-on (Segmind requires credits)');
  
  // In production, you would use the real API when you have credits
  // For now, return the user photo with a watermark effect
  return userPhoto; // Return original photo as mock
}

// AI Body Shape Analysis
router.post('/body-shape', authMiddleware, async (req, res) => {
  try {
    const { imageData } = req.body;

    if (!imageData) {
      return res.status(400).json({
        success: false,
        message: 'Please provide image data'
      });
    }

    // Call Gemini API for real analysis
    const aiResult = await analyzeBodyShapeWithGemini(imageData);

    const colorsByTone = {
      Warm: ['Coral', 'Peach', 'Gold', 'Olive Green', 'Burgundy', 'Terracotta', 'Rust', 'Caramel'],
      Cool: ['Navy Blue', 'Emerald', 'Magenta', 'Silver', 'Ice Blue', 'Purple', 'Royal Blue', 'Plum'],
      Neutral: ['Jade', 'Soft Pink', 'Taupe', 'Mint Green', 'Lavender', 'Charcoal', 'Sage', 'Dusty Rose']
    };

    const dressesByShape = {
      Hourglass: [
        { type: 'Wrap Dress', desc: 'Accentuates waist perfectly' },
        { type: 'Bodycon Dress', desc: 'Shows your curves beautifully' },
        { type: 'A-Line Skirt', desc: 'Flattering and elegant' },
        { type: 'High-Waisted Pants', desc: 'Defines your waistline' },
        { type: 'Belted Dresses', desc: 'Highlights your shape' },
        { type: 'Fit & Flare', desc: 'Perfect balanced silhouette' }
      ],
      Pear: [
        { type: 'A-Line Dress', desc: 'Balances proportions nicely' },
        { type: 'Boat Neck Top', desc: 'Widens shoulder appearance' },
        { type: 'Dark Bottom Light Top', desc: 'Creates visual balance' },
        { type: 'Structured Jacket', desc: 'Adds volume to upper body' },
        { type: 'Wide Leg Pants', desc: 'Elongates your legs' },
        { type: 'Empire Waist', desc: 'Very flattering cut' }
      ],
      Apple: [
        { type: 'V-Neck Dress', desc: 'Elongates your torso' },
        { type: 'Empire Waist', desc: 'Defines bust area' },
        { type: 'A-Line Tunic', desc: 'Flows freely and comfortably' },
        { type: 'Monochrome Dark Colors', desc: 'Creates slimming effect' },
        { type: 'Wrap Top', desc: 'Creates waist definition' },
        { type: 'Bootcut Jeans', desc: 'Balances your shape' }
      ],
      Rectangle: [
        { type: 'Peplum Top', desc: 'Creates feminine curves' },
        { type: 'Belted Dress', desc: 'Defines waistline' },
        { type: 'Ruffled Blouse', desc: 'Adds volume and interest' },
        { type: 'High-Waisted Skirt', desc: 'Creates curve illusion' },
        { type: 'Layered Look', desc: 'Adds dimension' },
        { type: 'Pleated Dress', desc: 'Adds fullness and movement' }
      ],
      'Inverted Triangle': [
        { type: 'A-Line Skirt', desc: 'Balances broad shoulders' },
        { type: 'Wide Leg Pants', desc: 'Adds volume to lower body' },
        { type: 'V-Neck Top', desc: 'Elongates upper body' },
        { type: 'Fit & Flare', desc: 'Balanced silhouette' },
        { type: 'Bootcut Jeans', desc: 'Proportional balance' },
        { type: 'Wrap Dress', desc: 'Flattering all over' }
      ]
    };

    const descriptions = {
      Hourglass: 'Your hourglass figure features balanced shoulders and hips with a well-defined waist. This is one of the most proportionate body shapes. Emphasize your waist and embrace fitted styles.',
      Pear: 'Your pear shape features wider hips and thighs compared to shoulders. Balance your silhouette by adding volume to your upper body and choosing darker bottoms.',
      Apple: 'Your apple shape carries weight around the midsection with slimmer legs. Create a defined waistline with empire cuts and V-necks to elongate your torso.',
      Rectangle: 'Your rectangle shape has similar measurements for shoulders, waist, and hips. Create curves with belts, peplum styles, and strategic layering.',
      'Inverted Triangle': 'Your inverted triangle shape features broader shoulders compared to hips. Balance your proportions by adding volume to your lower body with A-line skirts and wide-leg pants.'
    };

    const analysis = {
      bodyShape: aiResult.bodyShape,
      skinTone: aiResult.skinTone,
      confidence: aiResult.confidence,
      suitableColors: colorsByTone[aiResult.skinTone],
      description: descriptions[aiResult.bodyShape],
      suitableDresses: dressesByShape[aiResult.bodyShape],
      aiAnalysis: aiResult.analysis,
      analyzedImage: imageData // Store the analyzed image
    };

    // Save to user profile
    const user = await User.findById(req.user._id);
    user.data.bodyShape = analysis.bodyShape;
    user.data.skinTone = analysis.skinTone;
    user.data.suitableColors = analysis.suitableColors;
    user.data.analysisHistory.push({
      date: new Date(),
      result: analysis
    });
    await user.save();

    res.json({
      success: true,
      message: 'Analysis completed successfully',
      analysis
    });
  } catch (error) {
    console.error('Body Shape Analysis Error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during analysis',
      error: error.message
    });
  }
});

// Virtual Try-On
router.post('/virtual-tryon', authMiddleware, async (req, res) => {
  try {
    const { userPhoto, outfitPhoto, selectedPart } = req.body;

    if (!userPhoto || !outfitPhoto) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both user and outfit photos'
      });
    }

    // Use mock version (Segmind requires credits)
    const resultImage = await virtualTryOnMock(userPhoto, outfitPhoto);

    // Save to user history
    const user = await User.findById(req.user._id);
    user.data.savedOutfits.push({
      userPhoto,
      outfitPhoto,
      resultImage,
      selectedPart,
      date: new Date()
    });
    await user.save();

    res.json({
      success: true,
      message: 'Virtual try-on completed (mock version - Segmind API requires credits)',
      resultImage: resultImage,
      metadata: {
        selectedPart,
        processedAt: new Date(),
        note: 'Add credits to Segmind account for real AI try-on'
      }
    });
  } catch (error) {
    console.error('Virtual Try-On Error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during virtual try-on',
      error: error.message
    });
  }
});

module.exports = router;