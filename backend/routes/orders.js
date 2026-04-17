const express = require('express');
const router  = express.Router();
const Order   = require('../models/Order');
const Book    = require('../models/Book');
const { protect } = require('../middleware/auth');

// POST /api/orders  — place order
router.post('/', protect, async (req, res) => {
  try {
    const { items, shippingAddress } = req.body;

    if (!items || !items.length)
      return res.status(400).json({ message: 'No items in order' });

    let totalPrice = 0;
    const orderItems = [];

    for (const item of items) {
      const book = await Book.findById(item.book);
      if (!book) return res.status(404).json({ message: `Book not found: ${item.book}` });
      if (book.stock < item.quantity)
        return res.status(400).json({ message: `Not enough stock for "${book.title}"` });

      // Deduct stock
      book.stock -= item.quantity;
      await book.save();

      orderItems.push({ book: book._id, title: book.title, price: book.price, quantity: item.quantity });
      totalPrice += book.price * item.quantity;
    }

    const order = await Order.create({
      user: req.user.id,
      items: orderItems,
      totalPrice,
      shippingAddress,
    });

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/orders/my  — current user's orders
router.get('/my', protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .populate('items.book', 'title coverImage');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/orders/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('items.book', 'title coverImage');
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.user.toString() !== req.user.id)
      return res.status(403).json({ message: 'Access denied' });
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
