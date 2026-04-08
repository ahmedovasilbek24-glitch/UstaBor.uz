const express = require('express');
const router = express.Router();
const { getPlans, getMySubscription, subscribe, activateSubscription } = require('../controllers/subscriptionController');
const { protect, restrictTo, adminOnly } = require('../middleware/auth');

router.get('/plans', getPlans);
router.get('/my', protect, restrictTo('master'), getMySubscription);
router.post('/subscribe', protect, restrictTo('master'), subscribe);
router.post('/activate', protect, adminOnly, activateSubscription);

module.exports = router;
