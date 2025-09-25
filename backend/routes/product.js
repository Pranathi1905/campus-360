const express = require('express');
const Product = require('../models/Product');
const authMiddleware = require('../middleware/auth');
const Vendor = require('../models/Vendor');
const router = express.Router();

// Get all products
router.get('/', async (req, res) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 });
        res.json({
            success: true,
            count: products.length,
            products
        });
    } catch (err) {
        console.error('❌ Error fetching products:', err);
        res.status(500).json({
            success: false,
            message: 'Error fetching products',
            error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
        });
    }
});

// Test route to check if the endpoint is working (no auth required)
router.post('/test', async (req, res) => {
    try {
        console.log('📝 Test product creation - Request body:', req.body);
        
        const { name, price, description, category, imageUrl, type, inStock } = req.body;
        
        // Validate required fields
        if (!name || !price || !category || !type) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields: name, price, category, and type are required',
                received: { name, price, category, type }
            });
        }
        
        // Validate price
        if (typeof price !== 'number' || price <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Price must be a positive number',
                received: price
            });
        }
        
        // Validate type
        if (!['canteen', 'bookstore', 'stationery'].includes(type)) {
            return res.status(400).json({
                success: false,
                message: 'Type must be one of: canteen, bookstore, stationery',
                received: type
            });
        }
        
        const product = new Product({
            name: name.trim(),
            price,
            description: description || '',
            category: category.trim(),
            imageUrl: imageUrl || null,
            type,
            inStock: inStock !== undefined ? inStock : true
        });
        
        await product.save();
        
        console.log('✅ Test product created successfully:', product._id);
        res.status(201).json({
            success: true,
            message: 'Test product created successfully',
            product
        });
    } catch (err) {
        console.error('❌ Error creating test product:', err);
        
        // Handle Mongoose validation errors
        if (err.name === 'ValidationError') {
            const errors = Object.values(err.errors).map(e => e.message);
            return res.status(400).json({
                success: false,
                message: 'Validation error',
                errors
            });
        }
        
        res.status(500).json({ 
            success: false, 
            message: 'Server error while creating test product', 
            error: err.message
        });
    }
});

router.post('/', authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== 'vendor' && req.user.role !== 'admin') {
            return res.status(403).json({ 
                success: false, 
                message: 'Access denied. Only vendors and admins can add products.' 
            });
        }
        
        const { name, price, description, category, imageUrl, type, inStock } = req.body;
        
        // Validate required fields
        if (!name || !price || !category || !type) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields: name, price, category, and type are required'
            });
        }
        
        // Validate price
        if (typeof price !== 'number' || price <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Price must be a positive number'
            });
        }
        
        // Validate type
        if (!['canteen', 'bookstore', 'stationery'].includes(type)) {
            return res.status(400).json({
                success: false,
                message: 'Type must be one of: canteen, bookstore, stationery'
            });
        }
        
        const product = new Product({
            name: name.trim(),
            price,
            description: description || '',
            category: category.trim(),
            imageUrl: imageUrl || null,
            type,
            inStock: inStock !== undefined ? inStock : true
        });
        
        await product.save();
        
        console.log('✅ Product created successfully:', product._id);
        res.status(201).json({
            success: true,
            message: 'Product created successfully',
            product
        });
    } catch (err) {
        console.error('❌ Error creating product:', err);
        
        // Handle Mongoose validation errors
        if (err.name === 'ValidationError') {
            const errors = Object.values(err.errors).map(e => e.message);
            return res.status(400).json({
                success: false,
                message: 'Validation error',
                errors
            });
        }
        
        res.status(500).json({ 
            success: false, 
            message: 'Server error while creating product', 
            error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
        });
    }
});

router.get('/:type', async (req, res) => {
    try {
        const { type } = req.params;
        if (!['canteen', 'stationery'].includes(type)) {
            return res.status(400).send({ message: 'Invalid product type' });
        }
        
        let vendor = await Vendor.findOne({ type });
        
        if (!vendor) {
            const newVendor = new Vendor({ type: type, isAvailable: false });
            await newVendor.save();
            vendor = newVendor;
        }

        if (!vendor.isAvailable) {
            return res.status(200).send({ message: 'Vendor not available', isAvailable: false });
        }

        const products = await Product.find({ type }).sort({ category: 1 });
        
        res.send(products);
    } catch (err) {
        console.error(err);
        res.status(500).send({ message: 'Server error', error: err.message });
    }
});

router.get('/id/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).send({ message: 'Product not found' });
        }
        res.send(product);
    } catch (err) {
        console.error(err);
        res.status(500).send({ message: 'Server error', error: err.message });
    }
});

router.put('/:id', authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== 'vendor' && req.user.role !== 'admin') {
            return res.status(403).send({ message: 'Access denied' });
        }
        
        const { name, price, description, category, imageUrl, inStock } = req.body;
        
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            { name, price, description, category, imageUrl, inStock },
            { new: true }
        );
        
        if (!product) {
            return res.status(404).send({ message: 'Product not found' });
        }
        
        res.send(product);
    } catch (err) {
        console.error(err);
        res.status(500).send({ message: 'Server error', error: err.message });
    }
});

router.patch('/:id', authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== 'vendor' && req.user.role !== 'admin') {
            return res.status(403).send({ message: 'Access denied' });
        }
        
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true }
        );
        
        if (!product) {
            return res.status(404).send({ message: 'Product not found' });
        }
        
        res.send(product);
    } catch (err) {
        console.error(err);
        res.status(500).send({ message: 'Server error', error: err.message });
    }
});

router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== 'vendor' && req.user.role !== 'admin') {
            return res.status(403).send({ message: 'Access denied' });
        }
        
        const product = await Product.findByIdAndDelete(req.params.id);
        
        if (!product) {
            return res.status(404).send({ message: 'Product not found' });
        }
        
        res.send({ message: 'Product deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).send({ message: 'Server error', error: err.message });
    }
});

module.exports = router;
