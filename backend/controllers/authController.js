const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Restaurant = require('../models/Restaurant');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || 'secret123', { expiresIn: '7d' });
};

exports.register = async (req, res) => {
    try {
        const { name, email, password, phone, address } = req.body;
        let image = '';
        if (req.file) {
            image = `/uploads/${req.file.filename}`;
        }

        if (!name || !email || !password || !phone || !address || !image) {
            return res.status(400).json({ success: false, message: 'Please provide all required fields' });
        }

        const restaurantExists = await Restaurant.findOne({ email });
        if (restaurantExists) {
            return res.status(409).json({ success: false, message: 'Email already registered' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const restaurant = await Restaurant.create({
            name,
            email,
            password: hashedPassword,
            phone,
            address,
            image,
            role: 'restaurant'
        });

        res.status(201).json({
            success: true,
            message: 'Registration successful',
            data: {
                _id: restaurant._id,
                name: restaurant.name,
                email: restaurant.email,
                phone: restaurant.phone,
                address: restaurant.address,
                image: restaurant.image,
                role: restaurant.role,
                token: generateToken(restaurant._id)
            }
        });

    } catch (error) {
        res.status(500).json({ success: false, message: error.message || 'Server Error' });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Please provide email and password' });
        }

        const restaurant = await Restaurant.findOne({ email });
        if (!restaurant) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        const isMatch = await bcrypt.compare(password, restaurant.password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        res.status(200).json({
            success: true,
            message: 'Login successful',
            data: {
                _id: restaurant._id,
                name: restaurant.name,
                email: restaurant.email,
                phone: restaurant.phone,
                address: restaurant.address,
                image: restaurant.image,
                role: restaurant.role,
                token: generateToken(restaurant._id)
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message || 'Server Error' });
    }
};

exports.getMe = async (req, res) => {
    try {
        const restaurant = await Restaurant.findById(req.restaurant.id).select('-password');
        res.status(200).json({
            success: true,
            data: restaurant
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message || 'Server Error' });
    }
};
