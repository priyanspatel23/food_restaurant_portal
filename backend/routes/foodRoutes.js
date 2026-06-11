const express = require('express');
const router = express.Router();
const { getFoods, addFood, updateFood, deleteFood } = require('../controllers/foodController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.use(protect);

router.route('/')
    .get(getFoods)
    .post(upload.single('image'), addFood);

router.route('/:id')
    .put(upload.single('image'), updateFood)
    .delete(deleteFood);

module.exports = router;
