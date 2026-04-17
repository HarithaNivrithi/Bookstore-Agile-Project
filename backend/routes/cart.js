const express = require('express');
const router  = express.Router();
const Book    = require('../models/Book');
const { protect } = require('../middleware/auth');

// POST /api/cart/validate  — validates cart items & returns fresh prices
router.post('/validate', protect, async (req, res) => {
  try {
    const { items } = req.body; // [{ bookId, quantity }]
    if (!items || !items.length)
      return res.status(400).json({ message: 'Cart is empty' });

    const validatedItems = [];
    let totalPrice = 0;

    for (const item of items) {
      const book = await Book.findById(item.bookId);
      if (!book)
        return res.status(404).json({ message: `Book ${item.bookId} not found` });
      if (book.stock < item.quantity)
        return res.status(400).json({ message: `Insufficient stock for "${book.title}"` });

      validatedItems.push({
        book:     book._id,
        title:    book.title,
        price:    book.price,
        quantity: item.quantity,
        coverImage: book.coverImage,
      });
      totalPrice += book.price * item.quantity;
    }

    res.json({ validatedItems, totalPrice });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
