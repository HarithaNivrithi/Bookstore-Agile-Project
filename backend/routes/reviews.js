const express = require('express');
const router  = express.Router();
const Review  = require('../models/Review');
const Book    = require('../models/Book');
const { protect } = require('../middleware/auth');

// GET /api/reviews/:bookId
router.get('/:bookId', async (req, res) => {
  try {
    const reviews = await Review.find({ book: req.params.bookId })
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/reviews/:bookId  (protected)
router.post('/:bookId', protect, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const bookId = req.params.bookId;

    const existing = await Review.findOne({ book: bookId, user: req.user.id });
    if (existing)
      return res.status(400).json({ message: 'You have already reviewed this book' });

    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ message: 'Book not found' });

    const review = await Review.create({
      book:    bookId,
      user:    req.user.id,
      name:    req.body.name || 'Anonymous',
      rating,
      comment,
    });

    // Update book's average rating
    const allReviews = await Review.find({ book: bookId });
    book.rating.average = allReviews.reduce((acc, r) => acc + r.rating, 0) / allReviews.length;
    book.rating.count   = allReviews.length;
    await book.save();

    res.status(201).json(review);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE /api/reviews/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found' });
    if (review.user.toString() !== req.user.id)
      return res.status(403).json({ message: 'Not allowed' });

    await review.deleteOne();

    // Recalculate book rating
    const book = await Book.findById(review.book);
    const remaining = await Review.find({ book: review.book });
    book.rating.average = remaining.length
      ? remaining.reduce((acc, r) => acc + r.rating, 0) / remaining.length
      : 0;
    book.rating.count = remaining.length;
    await book.save();

    res.json({ message: 'Review deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
