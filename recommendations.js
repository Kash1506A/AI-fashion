// backend/routes/recommendations.js
const express = require('express');
const authMiddleware = require('../middleware/auth');
const axios = require('axios');

const router = express.Router();

// Helper function to search real products using alternative API
async function searchRealProducts(occasion, bodyShape) {
  try {
    // Using a different RapidAPI endpoint that exists
    const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY;
    
    const searchQuery = `${occasion} dress ${bodyShape}`;
    
    // Alternative: Using Google Shopping Results API
    const response = await axios.get('https://google-search74.p.rapidapi.com/', {
      params: {
        query: searchQuery,
        limit: '10',
        related_keywords: 'true'
      },
      headers: {
        'X-RapidAPI-Key': RAPIDAPI_KEY,
        'X-RapidAPI-Host': 'real-time-product-search.p.rapidapi.com'
      }
    });

    return response.data.results || [];
  } catch (error) {
    console.error('Product Search Error:', error.response?.data || error.message);
    // Return empty array to trigger fallback
    return [];
  }
}

// Get AI-powered occasion-based dress recommendations
router.post('/occasion-dress', authMiddleware, async (req, res) => {
  try {
    const { occasion, bodyShape } = req.body;

    if (!occasion) {
      return res.status(400).json({
        success: false,
        message: 'Please provide occasion'
      });
    }

    const userBodyShape = bodyShape || req.user.data.bodyShape || 'Hourglass';
    const userSkinTone = req.user.data.skinTone || 'Neutral';

    // Try to search for real products
    let products = await searchRealProducts(occasion, userBodyShape);
    
    let recommendations;
    
    // If API call fails or returns no results, use curated recommendations
    if (products.length === 0) {
      recommendations = generateCuratedRecommendations(occasion, userBodyShape);
    } else {
      // Format real products
      recommendations = products.slice(0, 8).map(product => ({
        name: product.title || `${occasion} Dress for ${userBodyShape}`,
        price: product.price || 'Check Store',
        store: extractStoreName(product.link),
        rating: product.rating || '4.5',
        bodyShape: userBodyShape,
        image: product.thumbnail || 'https://via.placeholder.com/400x600/ec4899/ffffff?text=Dress',
        url: product.link || 'https://www.myntra.com',
        description: product.snippet || `Perfect ${occasion} outfit for ${userBodyShape} body shape`
      }));
    }

    res.json({
      success: true,
      message: 'Recommendations generated successfully',
      recommendations,
      occasion,
      bodyShape: userBodyShape,
      source: products.length > 0 ? 'live_search' : 'curated'
    });
  } catch (error) {
    console.error('Recommendations Error:', error);
    
    // Fallback to curated recommendations
    const fallbackRecommendations = generateCuratedRecommendations(
      req.body.occasion,
      req.user.data.bodyShape || 'Hourglass'
    );
    
    res.json({
      success: true,
      message: 'Showing curated recommendations',
      recommendations: fallbackRecommendations,
      occasion: req.body.occasion,
      bodyShape: req.user.data.bodyShape || 'Hourglass',
      source: 'curated'
    });
  }
});

// Helper function to extract store name from URL
function extractStoreName(url) {
  if (!url) return 'Online Store';
  if (url.includes('myntra')) return 'myntra';
  if (url.includes('flipkart')) return 'flipkart';
  if (url.includes('amazon')) return 'amazon';
  if (url.includes('ajio')) return 'ajio';
  return 'online';
}

// Curated recommendations with real structure
function generateCuratedRecommendations(occasion, bodyShape) {
  const recommendations = {
    Wedding: [
      {
        name: `Elegant Wedding Lehenga for ${bodyShape}`,
        price: '₹4,999',
        store: 'myntra',
        rating: '4.7',
        bodyShape: bodyShape,
        image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=400',
        url: 'https://www.myntra.com',
        description: 'Beautiful traditional lehenga perfect for weddings'
      },
      {
        name: `Designer Wedding Saree`,
        price: '₹6,499',
        store: 'flipkart',
        rating: '4.8',
        bodyShape: bodyShape,
        image: 'https://images.unsplash.com/photo-1583391733981-8b1d0d4e235f?w=400',
        url: 'https://www.flipkart.com',
        description: 'Exquisite designer saree for special occasions'
      },
      {
        name: `Wedding Anarkali Suit`,
        price: '₹3,999',
        store: 'amazon',
        rating: '4.6',
        bodyShape: bodyShape,
        image: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=400',
        url: 'https://www.amazon.in',
        description: 'Graceful anarkali suit for wedding functions'
      },
      {
        name: `Bridal Gown Collection`,
        price: '₹8,999',
        store: 'myntra',
        rating: '4.9',
        bodyShape: bodyShape,
        image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400',
        url: 'https://www.myntra.com',
        description: 'Premium bridal gown for modern weddings'
      }
    ],
    Party: [
      {
        name: `Sequin Party Dress for ${bodyShape}`,
        price: '₹2,499',
        store: 'myntra',
        rating: '4.5',
        bodyShape: bodyShape,
        image: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=400',
        url: 'https://www.myntra.com',
        description: 'Glamorous sequin dress for party nights'
      },
      {
        name: `Cocktail Party Wear`,
        price: '₹3,299',
        store: 'ajio',
        rating: '4.7',
        bodyShape: bodyShape,
        image: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400',
        url: 'https://www.ajio.com',
        description: 'Stylish cocktail dress for evening parties'
      },
      {
        name: `Party Jumpsuit`,
        price: '₹2,799',
        store: 'amazon',
        rating: '4.6',
        bodyShape: bodyShape,
        image: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=400',
        url: 'https://www.amazon.in',
        description: 'Trendy jumpsuit for party occasions'
      },
      {
        name: `Designer Party Gown`,
        price: '₹4,499',
        store: 'flipkart',
        rating: '4.8',
        bodyShape: bodyShape,
        image: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400',
        url: 'https://www.flipkart.com',
        description: 'Elegant designer gown for special parties'
      }
    ],
    Office: [
      {
        name: `Formal Office Blazer Set`,
        price: '₹2,999',
        store: 'myntra',
        rating: '4.6',
        bodyShape: bodyShape,
        image: 'https://images.unsplash.com/photo-1591369822096-ffd140ec948f?w=400',
        url: 'https://www.myntra.com',
        description: 'Professional blazer set for office wear'
      },
      {
        name: `Office Shirt & Trouser`,
        price: '₹1,999',
        store: 'amazon',
        rating: '4.5',
        bodyShape: bodyShape,
        image: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400',
        url: 'https://www.amazon.in',
        description: 'Classic office wear combo'
      },
      {
        name: `Formal Pencil Skirt`,
        price: '₹1,499',
        store: 'flipkart',
        rating: '4.4',
        bodyShape: bodyShape,
        image: 'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=400',
        url: 'https://www.flipkart.com',
        description: 'Elegant pencil skirt for office'
      },
      {
        name: `Business Casual Dress`,
        price: '₹2,299',
        store: 'ajio',
        rating: '4.7',
        bodyShape: bodyShape,
        image: 'https://images.unsplash.com/photo-1590736969955-71cc94901144?w=400',
        url: 'https://www.ajio.com',
        description: 'Comfortable business casual dress'
      }
    ],
    Casual: [
      {
        name: `Casual Denim Dress`,
        price: '₹1,499',
        store: 'myntra',
        rating: '4.5',
        bodyShape: bodyShape,
        image: 'https://images.unsplash.com/photo-1560243563-062bfc001d68?w=400',
        url: 'https://www.myntra.com',
        description: 'Comfortable casual denim dress'
      },
      {
        name: `Cotton Casual Wear`,
        price: '₹999',
        store: 'amazon',
        rating: '4.4',
        bodyShape: bodyShape,
        image: 'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=400',
        url: 'https://www.amazon.in',
        description: 'Breathable cotton casual outfit'
      },
      {
        name: `Casual T-Shirt & Jeans`,
        price: '₹1,299',
        store: 'flipkart',
        rating: '4.6',
        bodyShape: bodyShape,
        image: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400',
        url: 'https://www.flipkart.com',
        description: 'Classic casual combo'
      },
      {
        name: `Casual Maxi Dress`,
        price: '₹1,799',
        store: 'myntra',
        rating: '4.7',
        bodyShape: bodyShape,
        image: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=400',
        url: 'https://www.myntra.com',
        description: 'Flowy casual maxi dress'
      }
    ]
  };

  // Return recommendations for the occasion, or default casual
  return recommendations[occasion] || recommendations['Casual'];
}

// Save outfit to user profile
router.post('/save-outfit', authMiddleware, async (req, res) => {
  try {
    const { outfit } = req.body;

    if (!outfit) {
      return res.status(400).json({
        success: false,
        message: 'Please provide outfit data'
      });
    }

    const User = require('../models/User');
    const user = await User.findById(req.user._id);
    
    // Initialize favorites if not exists
    if (!user.data.favorites) {
      user.data.favorites = [];
    }

    user.data.favorites.push({
      ...outfit,
      savedAt: new Date()
    });

    await user.save();

    res.json({
      success: true,
      message: 'Outfit saved to favorites',
      favorites: user.data.favorites
    });
  } catch (error) {
    console.error('Save Outfit Error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Get saved favorites
router.get('/favorites', authMiddleware, async (req, res) => {
  try {
    res.json({
      success: true,
      favorites: req.user.data.favorites || []
    });
  } catch (error) {
    console.error('Get Favorites Error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Get accessory recommendations
router.post('/accessories', authMiddleware, async (req, res) => {
  try {
    const { occasion, outfit } = req.body;
    
    const accessories = {
      Wedding: [
        { name: 'Statement Necklace', price: '₹1,999', image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=300' },
        { name: 'Elegant Earrings', price: '₹1,499', image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=300' },
        { name: 'Designer Clutch', price: '₹2,499', image: 'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=300' },
        { name: 'Wedding Heels', price: '₹2,999', image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=300' }
      ],
      Party: [
        { name: 'Party Clutch', price: '₹1,299', image: 'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=300' },
        { name: 'Sparkle Earrings', price: '₹999', image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=300' },
        { name: 'High Heels', price: '₹1,999', image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=300' },
        { name: 'Statement Ring', price: '₹799', image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=300' }
      ],
      Office: [
        { name: 'Professional Watch', price: '₹2,499', image: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=300' },
        { name: 'Office Bag', price: '₹1,999', image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=300' },
        { name: 'Simple Earrings', price: '₹699', image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=300' },
        { name: 'Formal Shoes', price: '₹1,799', image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=300' }
      ],
      Casual: [
        { name: 'Casual Bag', price: '₹1,299', image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=300' },
        { name: 'Sunglasses', price: '₹999', image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=300' },
        { name: 'Casual Sneakers', price: '₹1,499', image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=300' },
        { name: 'Simple Necklace', price: '₹599', image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=300' }
      ]
    };

    res.json({
      success: true,
      accessories: accessories[occasion] || accessories['Casual']
    });
  } catch (error) {
    console.error('Accessories Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch accessories',
      error: error.message
    });
  }
});

module.exports = router;