const express = require('express');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

// Since there's no Inventory model, we'll use the Product model
const Product = require('../models/Product');

// Get all inventory items
router.get('/', authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== 'admin' && req.user.role !== 'vendor') {
            return res.status(403).send({ message: 'Access denied' });
        }

        const products = await Product.find({}).sort({ createdAt: -1 });
        
        // Transform to match the frontend expected format
        const inventoryItems = products.map(product => ({
            id: product._id,
            name: product.name,
            price: product.price,
            quantity: product.inStock ? 100 : 0, // Default quantity since Product model doesn't have quantity
            category: product.category
        }));

        res.send(inventoryItems);
    } catch (err) {
        console.error(err);
        res.status(500).send({ message: 'Server error', error: err.message });
    }
});

// Add new inventory item
router.post('/', authMiddleware, async (req, res) => {
    try {
        console.log('POST /inventory - Request body:', req.body);
        console.log('User:', req.user);
        
        if (req.user.role !== 'admin' && req.user.role !== 'vendor') {
            console.log('Access denied for user role:', req.user.role);
            return res.status(403).send({ message: 'Access denied' });
        }

        const { name, price, quantity, category } = req.body;

        if (!name || !price || !category) {
            console.log('Missing required fields:', { name, price, category });
            return res.status(400).send({ message: 'Name, price, and category are required' });
        }

        console.log('Creating product with data:', { name, price, quantity, category });

        const product = new Product({
            name,
            price: parseFloat(price),
            description: '',
            category,
            imageUrl: null,
            type: 'canteen', // Default type, can be updated
            inStock: quantity > 0
        });

        await product.save();
        console.log('Product saved successfully:', product._id);

        // Return in the format expected by frontend
        const inventoryItem = {
            id: product._id,
            name: product.name,
            price: product.price,
            quantity: quantity || 0,
            category: product.category
        };

        console.log('Sending response:', inventoryItem);
        res.status(201).send(inventoryItem);
    } catch (err) {
        console.error('Error in POST /inventory:', err);
        res.status(500).send({ message: 'Server error', error: err.message });
    }
});

// Update inventory item
router.put('/:id', authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== 'admin' && req.user.role !== 'vendor') {
            return res.status(403).send({ message: 'Access denied' });
        }

        const { name, price, quantity, category } = req.body;

        const product = await Product.findByIdAndUpdate(
            req.params.id,
            {
                name,
                price: parseFloat(price),
                category,
                inStock: quantity > 0
            },
            { new: true }
        );

        if (!product) {
            return res.status(404).send({ message: 'Product not found' });
        }

        const inventoryItem = {
            id: product._id,
            name: product.name,
            price: product.price,
            quantity: quantity || 0,
            category: product.category
        };

        res.send(inventoryItem);
    } catch (err) {
        console.error(err);
        res.status(500).send({ message: 'Server error', error: err.message });
    }
});

// Delete inventory item
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== 'admin' && req.user.role !== 'vendor') {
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
