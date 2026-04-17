const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true },
  author:      { type: String, required: true, trim: true },
  description: { type: String, required: true },
  price:       { type: Number, required: true, min: 0 },
  genre:       { type: String, required: true },
  coverImage:  { type: String, default: 'https://via.placeholder.com/200x300?text=Book' },
  stock:       { type: Number, default: 10, min: 0 },
  isbn:        { type: String, unique: true, sparse: true },
  rating: {
    average: { type: Number, default: 0 },
    count:   { type: Number, default: 0 },
  },
}, { timestamps: true });

// Text index for search
bookSchema.index({ title: 'text', author: 'text', genre: 'text' });

module.exports = mongoose.model('Book', bookSchema);
