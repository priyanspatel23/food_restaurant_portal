const jwt = require('jsonwebtoken');
const Restaurant = require('../models/Restaurant');

exports.protect = async (req, res, next) => {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
        return res.status(401).json({ success: false, message: 'Not authorized, no token provided' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret123');
        req.restaurant = await Restaurant.findById(decoded.id).select('-password');
        if (!req.restaurant) {
            return res.status(401).json({ success: false, message: 'Not authorized, restaurant not found' });
        }
        return next();
    } catch (error) {
        return res.status(401).json({ success: false, message: 'Not authorized, token failed' });
    }
};
