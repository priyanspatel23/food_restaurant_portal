const Order = require('../models/Order');

exports.createOrder = async (req, res) => {
    try {
        const { items, deliveryAddress, userId } = req.body;

        if (!items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ success: false, message: 'Please add at least one order item' });
        }

        if (!deliveryAddress) {
            return res.status(400).json({ success: false, message: 'Please provide delivery address' });
        }

        const parsedItems = items.map(item => ({
            foodId: item.foodId,
            title: item.title,
            price: Number(item.price),
            quantity: Number(item.quantity)
        }));

        const totalAmount = parsedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

        const order = await Order.create({
            userId: userId || 'customer',
            restaurantId: req.restaurant.id,
            items: parsedItems,
            totalAmount,
            deliveryAddress,
            status: 'pending'
        });

        res.status(201).json({
            success: true,
            message: 'Order placed successfully',
            data: order
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message || 'Server Error' });
    }
};

exports.getOrders = async (req, res) => {
    try {
        const { status, page = 1, limit = 10 } = req.query;
        let query = { restaurantId: req.restaurant.id };

        if (status) {
            query.status = status;
        }

        const startIndex = (page - 1) * limit;
        const total = await Order.countDocuments(query);

        const orders = await Order.find(query)
            .sort('-createdAt')
            .skip(startIndex)
            .limit(Number(limit))
            .populate('items.foodId', 'title price image');

        res.status(200).json({
            success: true,
            total,
            page: Number(page),
            pages: Math.ceil(total / limit),
            data: orders
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message || 'Server Error' });
    }
};

exports.updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const orderId = req.params.id;

        if (!status) {
            return res.status(400).json({ success: false, message: 'Please provide a status' });
        }

        const validStatuses = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid status' });
        }

        let order = await Order.findById(orderId);
        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }

        if (order.restaurantId.toString() !== req.restaurant.id) {
            return res.status(403).json({ success: false, message: 'Not authorized for this order' });
        }

        order.status = status;
        await order.save();

        res.status(200).json({
            success: true,
            message: 'Status updated',
            data: order
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message || 'Server Error' });
    }
};
