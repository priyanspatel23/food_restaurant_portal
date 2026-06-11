const mongoose = require('mongoose');

const restaurantSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    image: { type: String, required: true },
    role: { type: String, enum: ['restaurant', 'admin'], default: 'restaurant' },
}, { timestamps: true });

module.exports = mongoose.model('Restaurant', restaurantSchema);
