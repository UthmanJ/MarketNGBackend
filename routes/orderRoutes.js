const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const { authMiddleware, sellerMiddleware, adminMiddleware } = require('../middleware/auth');

router.use(authMiddleware);

// POST place order (buyer)
router.post('/', async (req, res) => {
  try {
    const { deliveryAddress, phone, paymentMethod } = req.body;
    const cart = await Cart.findOne({ buyer: req.user._id })
      .populate('items.product', 'name price images seller stock');

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    const orderItems = cart.items.map(item => ({
      product: item.product._id,
      name: item.product.name,
      price: item.product.price,
      quantity: item.quantity,
      image: item.product.images[0] || '',
      seller: item.product.seller,
    }));

    const totalAmount = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const order = new Order({
      buyer: req.user._id,
      items: orderItems,
      totalAmount,
      deliveryAddress,
      phone,
      paymentMethod,
    });

    await order.save();
    await Cart.findOneAndUpdate({ buyer: req.user._id }, { items: [] });
    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET buyer's orders
router.get('/myorders', async (req, res) => {
  try {
    const orders = await Order.find({ buyer: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET seller's incoming orders
router.get('/seller/orders', sellerMiddleware, async (req, res) => {
  try {
    const orders = await Order.find({ 'items.seller': req.user._id })
      .populate('buyer', 'fullName phone address')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT update order status (seller or admin)
router.put('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET all orders (admin only)
router.get('/admin/all', adminMiddleware, async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('buyer', 'fullName phone')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;