const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please add a product name'],
        trim: true
    },
    description: {
        type: String,
        required: [true, 'Please add a product description']
    },
    price: {
        type: Number,
        required: [true, 'Please add a product price'],
        default: 0.0
    },
    category: {
        type: String,
        required: [true, 'Please select a category for this product']
    },
    stock: {
        type: Number,
        required: [true, 'Please add stock inventory count'],
        default: 0
    },
    imageUrl: {
        type: String,
        default: 'https://via.placeholder.com/150'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// ⚡ CLEAN COMMONJS EXPORT (Prevents the 500 error!)
module.exports = mongoose.models.Product || mongoose.model('Product', productSchema);