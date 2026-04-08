const express = require('express');
const router = express.Router();
const { getOrders, createOrder, acceptOrder, updateStatus } = require('../controllers/ordersController');
const { protect, restrictTo } = require('../middleware/auth');

router.use(protect);
router.route('/').get(getOrders).post(restrictTo('user'), createOrder);
router.patch('/:id/accept', restrictTo('master'), acceptOrder);
router.patch('/:id/status', updateStatus);

module.exports = router;
