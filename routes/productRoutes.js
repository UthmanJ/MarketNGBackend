const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const { authMiddleware, sellerMiddleware } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');

// GET all approved products (public, buyers can browse)
router.get('/', async (req, res) => {
  try {
    const { category, search, sort } = req.query;
    let query = { isApproved: true, stock: { $gt: 0 } };

    if (category && category !== 'All') query.category = category;
    if (search) query.name = { $regex: search, $options: 'i' };

    let sortOption = { createdAt: -1 };
    if (sort === 'price_low') sortOption = { price: 1 };
    if (sort === 'price_high') sortOption = { price: -1 };
    if (sort === 'rating') sortOption = { averageRating: -1 };

    const products = await Product.find(query)
      .populate('seller', 'fullName shopName')
      .sort(sortOption);
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET single product
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('seller', 'fullName shopName phone')
      .populate('ratings.buyer', 'fullName');
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST new product (sellers only)
router.post('/', authMiddleware, sellerMiddleware, upload.array('images', 4), async (req, res) => {
  try {
    const { name, description, price, category, stock } = req.body;
    const images = req.files ? req.files.map(f => f.path) : [];

    const newProduct = new Product({
      name, description,
      price: Number(price),
      category, stock: Number(stock),
      images,
      seller: req.user._id,
    });

    const saved = await newProduct.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT update product (seller only, their own product)
router.put('/:id', authMiddleware, sellerMiddleware, async (req, res) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, seller: req.user._id });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    Object.assign(product, req.body);
    const updated = await product.save();
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE product (seller only)
router.delete('/:id', authMiddleware, sellerMiddleware, async (req, res) => {
  try {
    const deleted = await Product.findOneAndDelete({ _id: req.params.id, seller: req.user._id });
    if (!deleted) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET seller's own products
router.get('/seller/myproducts', authMiddleware, sellerMiddleware, async (req, res) => {
  try {
    const products = await Product.find({ seller: req.user._id }).sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST add review
router.post('/:id/review', authMiddleware, async (req, res) => {
  try {
    const { rating, review } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    // Check if buyer already reviewed
    const alreadyReviewed = product.ratings.find(r => r.buyer.toString() === req.user._id.toString());
    if (alreadyReviewed) return res.status(400).json({ message: 'Already reviewed this product' });

    product.ratings.push({ buyer: req.user._id, rating, review });
    product.averageRating = product.ratings.reduce((sum, r) => sum + r.rating, 0) / product.ratings.length;
    await product.save();
    res.json({ message: 'Review added' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;