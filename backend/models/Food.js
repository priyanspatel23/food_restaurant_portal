const mongoose = require('mongoose');

const foodSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    image: { type: String, required: true },
    category: {
        type: String,
        enum: ['Starter', 'Main Course', 'Dessert', 'Beverages', 'Snacks', 'Other'],
        required: true
    },
    isAvailable: { type: Boolean, default: true },
    restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Food', foodSchema);
