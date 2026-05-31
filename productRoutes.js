const express = require('express');
const router = express.Router();
const Product = require('../models/Product'); // double-check this path matches your structure

// Get all products
router.get('/', async (req, res) => {
    try {
        const products = await Product.find({});
        res.json(products); // 👈 This sends the straight array to your frontend!
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;