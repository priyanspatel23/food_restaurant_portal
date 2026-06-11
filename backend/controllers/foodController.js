const Food = require('../models/Food');

exports.getFoods = async (req, res) => {
    try {
        const { category, isAvailable, search } = req.query;
        let query = { restaurantId: req.restaurant.id };

        if (category) {
            query.category = category;
        }

        if (isAvailable !== undefined) {
            query.isAvailable = isAvailable === 'true';
        }

        if (search) {
            query.title = { $regex: search, $options: 'i' };
        }

        const foods = await Food.find(query).sort('-createdAt');
        res.status(200).json({
            success: true,
            count: foods.length,
            data: foods
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message || 'Server Error' });
    }
};

exports.addFood = async (req, res) => {
    try {
        const { title, price, category, description } = req.body;
        let image = '';

        if (req.file) {
            image = `/uploads/${req.file.filename}`;
        } else {
            return res.status(400).json({ success: false, message: 'Please provide an image' });
        }

        if (!title || !price || !category || !description) {
            return res.status(400).json({ success: false, message: 'Please provide all required fields' });
        }

        const food = await Food.create({
            title,
            price: Number(price),
            category,
            description,
            image,
            restaurantId: req.restaurant.id
        });

        res.status(201).json({
            success: true,
            message: 'Food item added successfully',
            data: food
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message || 'Server Error' });
    }
};

exports.updateFood = async (req, res) => {
    try {
        const foodId = req.params.id;
        let food = await Food.findById(foodId);

        if (!food) {
            return res.status(404).json({ success: false, message: 'Food item not found' });
        }

        if (food.restaurantId.toString() !== req.restaurant.id) {
            return res.status(403).json({ success: false, message: 'Not authorized to update this food' });
        }

        const updateData = { ...req.body };
        if (req.file) {
            updateData.image = `/uploads/${req.file.filename}`;
        }

        if (updateData.isAvailable !== undefined) {
            updateData.isAvailable = updateData.isAvailable === 'true' || updateData.isAvailable === true;
        }

        food = await Food.findByIdAndUpdate(foodId, updateData, { new: true, runValidators: true });

        res.status(200).json({
            success: true,
            message: 'Food item updated',
            data: food
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message || 'Server Error' });
    }
};

exports.deleteFood = async (req, res) => {
    try {
        const foodId = req.params.id;
        const food = await Food.findById(foodId);

        if (!food) {
            return res.status(404).json({ success: false, message: 'Food item not found' });
        }

        if (food.restaurantId.toString() !== req.restaurant.id) {
            return res.status(403).json({ success: false, message: 'Not authorized to delete this food' });
        }

        await food.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Food item deleted'
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message || 'Server Error' });
    }
};
