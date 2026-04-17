require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const authRoutes   = require('./routes/auth');
const bookRoutes   = require('./routes/books');
const cartRoutes   = require('./routes/cart');
const orderRoutes  = require('./routes/orders');
const reviewRoutes = require('./routes/reviews');

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth',    authRoutes);
app.use('/api/books',   bookRoutes);
app.use('/api/cart',    cartRoutes);
app.use('/api/orders',  orderRoutes);
app.use('/api/reviews', reviewRoutes);

// Health check
app.get('/health', (req, res) => res.json({ status: 'OK', timestamp: new Date() }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

module.exports = app;
