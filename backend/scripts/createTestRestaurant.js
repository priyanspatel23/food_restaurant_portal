require('dotenv').config();
const dns = require('dns');
// Use public DNS to avoid local resolver issues
dns.setServers(['8.8.8.8', '1.1.1.1']);
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Restaurant = require('../models/Restaurant');

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    const email = 'test@restaurant.local';
    let restaurant = await Restaurant.findOne({ email });
    if (!restaurant) {
      const salt = await bcrypt.genSalt(10);
      const hashed = await bcrypt.hash('password123', salt);
      restaurant = await Restaurant.create({
        name: 'Test Restaurant',
        email,
        password: hashed,
        phone: '9999999999',
        address: 'Test Address',
        image: '/uploads/default.png',
        role: 'restaurant'
      });
      console.log('Created restaurant:', restaurant._id.toString());
    } else {
      console.log('Restaurant already exists:', restaurant._id.toString());
    }

    const token = jwt.sign({ id: restaurant._id }, process.env.JWT_SECRET || 'secret123', { expiresIn: '7d' });
    console.log('Use this token for Authorization header (Bearer <token>):\n' + token);
    process.exit(0);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
};

run();
