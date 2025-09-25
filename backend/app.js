const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
require('dotenv').config();



const userRoutes = require('./routes/users');
const productRoutes = require('./routes/product');
const cartRoutes = require('./routes/cart');
const bookRoutes = require('./routes/book');
const orderRoutes = require('./routes/order');
const vendorRoutes = require('./routes/vendor');
const officeRoutes = require('./routes/office');
const newsRoutes = require('./routes/news');
const inventoryRoutes = require('./routes/inventory');

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB connection with better error handling
const connectDB = async () => {
    try {
        const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/campus-360';
        await mongoose.connect(mongoURI);
        console.log('✅ MongoDB connected successfully');
    } catch (error) {
        console.error('❌ MongoDB connection failed:', error.message);
        console.log('\n🔧 To fix this:');
        console.log('1. Create a free MongoDB Atlas account at: https://www.mongodb.com/atlas');
        console.log('2. Create a cluster and get your connection string');
        console.log('3. Create a .env file with: MONGODB_URI=your_connection_string');
        console.log('4. Or install MongoDB locally and start the service');
        process.exit(1);
    }
};

connectDB();

app.use('/auth', userRoutes);
app.use('/books', bookRoutes);
app.use('/product', productRoutes);
app.use('/cart', cartRoutes);
app.use('/orders', orderRoutes);
app.use('/vendor', vendorRoutes);
app.use('/office', officeRoutes);
app.use('/news', newsRoutes);
app.use('/inventory', inventoryRoutes);

app.post('/verify_token', (req, res) => {
    const { token } = req.body;
    if (!token) {
        return res.status(401).json({ 
            success: false, 
            message: 'No token provided' 
        });
    }
    
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const newToken = jwt.sign(
            { id: decoded.id, role: decoded.role, name: decoded.name },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );
        res.json({ 
            success: true,
            user: decoded, 
            newToken 
        });
    } catch (err) {
        const message = err.name === 'TokenExpiredError' ? 'Session expired' : 'Invalid token';
        res.status(401).json({ 
            success: false, 
            message 
        });
    }
});

const tokenExpirationMiddleware = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return next();

    try {
        jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch (err) {
        if (err.name === 'TokenExpiredError') {
            return res.status(401).send('Token expired');
        }
        next();
    }
};

app.use(tokenExpirationMiddleware);

app.get('/', (req, res) => {
    res.json({
        message: 'Campus 360 API is running',
        version: '1.0.0',
        endpoints: {
            auth: '/auth',
            books: '/books',
            products: '/product',
            cart: '/cart',
            orders: '/orders',
            vendor: '/vendor',
            office: '/office',
            news: '/news',
            inventory: '/inventory'
        }
    });
});

// 404 handler for undefined routes
app.use('*', (req, res) => {
    res.status(404).json({ 
        success: false, 
        message: `Route ${req.originalUrl} not found` 
    });
});

// Global error handling middleware
app.use((err, req, res, next) => {
    console.error('❌ Unhandled error:', err);
    
    // Mongoose validation error
    if (err.name === 'ValidationError') {
        return res.status(400).json({
            success: false,
            message: 'Validation Error',
            errors: Object.values(err.errors).map(e => e.message)
        });
    }
    
    // JWT errors
    if (err.name === 'JsonWebTokenError') {
        return res.status(401).json({
            success: false,
            message: 'Invalid token'
        });
    }
    
    if (err.name === 'TokenExpiredError') {
        return res.status(401).json({
            success: false,
            message: 'Token expired'
        });
    }
    
    // Default error
    res.status(500).json({
        success: false,
        message: process.env.NODE_ENV === 'production' 
            ? 'Internal server error' 
            : err.message
    });
});

module.exports = app;
