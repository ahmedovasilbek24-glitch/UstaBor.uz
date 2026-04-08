const express = require('express');
const router = express.Router();
const { createPayment, clickWebhook, getPayments } = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');

router.post('/create', protect, createPayment);
router.get('/my', protect, getPayments);
router.post('/click/webhook', clickWebhook);

module.exports = router;
