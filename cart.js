// backend/routes/cart.js
const express = require('express');
const authMiddleware = require('../middleware/auth');
const User = require('../models/User');

const router = express.Router();

// Add item to cart
router.post('/add', authMiddleware, async (req, res) => {
  try {
    const { item } = req.body;

    if (!item) {
      return res.status(400).json({
        success: false,
        message: 'Item data required'
      });
    }

    const user = await User.findById(req.user._id);
    
    // Initialize cart if not exists
    if (!user.data.cart) {
      user.data.cart = [];
    }

    // Add item with unique ID
    const cartItem = {
      ...item,
      cartId: Date.now().toString(),
      addedAt: new Date()
    };

    user.data.cart.push(cartItem);
    await user.save();

    res.json({
      success: true,
      message: 'Item added to cart',
      cart: user.data.cart
    });
  } catch (error) {
    console.error('Add to Cart Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add item to cart',
      error: error.message
    });
  }
});

// Get cart items
router.get('/', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    res.json({
      success: true,
      cart: user.data.cart || []
    });
  } catch (error) {
    console.error('Get Cart Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch cart',
      error: error.message
    });
  }
});

// Remove item from cart
router.delete('/remove/:cartId', authMiddleware, async (req, res) => {
  try {
    const { cartId } = req.params;
    const user = await User.findById(req.user._id);

    user.data.cart = user.data.cart.filter(item => item.cartId !== cartId);
    await user.save();

    res.json({
      success: true,
      message: 'Item removed from cart',
      cart: user.data.cart
    });
  } catch (error) {
    console.error('Remove from Cart Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove item',
      error: error.message
    });
  }
});

// Clear cart
router.delete('/clear', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.data.cart = [];
    await user.save();

    res.json({
      success: true,
      message: 'Cart cleared'
    });
  } catch (error) {
    console.error('Clear Cart Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to clear cart',
      error: error.message
    });
  }
});

module.exports = router;