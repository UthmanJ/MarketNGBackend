const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

router.use(authMiddleware);
router.use(adminMiddleware);

// GET dashboard stats
router.get('/dashboard', async (req, res) => {
  try {
    const totalBuyers = await User.countDocuments({ role: 'buyer' });
    const totalSellers = await User.countDocuments({ role: 'seller' });
    const pendingSellers = await User.countDocuments({ role: 'seller', isApproved: false });
    const totalProducts = await Product.countDocuments({ isApproved: true });
    const totalOrders = await Order.countDocuments();
    const recentOrders = await Order.find().sort({ createdAt: -1 }).limit(5).populate('buyer', 'fullName');

    res.json({ totalBuyers, totalSellers, pendingSellers, totalProducts, totalOrders, recentOrders });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET pending sellers
router.get('/pending-sellers', async (req, res) => {
  try {
    const sellers = await User.find({ role: 'seller', isApproved: false }).select('-password');
    res.json(sellers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT approve seller
router.put('/approve-seller/:id', async (req, res) => {
  try {
    const seller = await User.findByIdAndUpdate(req.params.id, { isApproved: true }, { new: true }).select('-password');
    if (!seller) return res.status(404).json({ message: 'Seller not found' });
    res.json({ message: 'Seller approved', seller });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT reject/block seller
router.put('/block-user/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { isBlocked: true }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User blocked', user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET all users
router.get('/users', async (req, res) => {
  try {
    const users = await User.find({ role: { $ne: 'admin' } }).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;