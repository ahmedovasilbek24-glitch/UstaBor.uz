const express = require('express');
const router = express.Router();
const { getDashboard, getUsers, deleteUser, verifyMaster, getOrders, getPayments, getSubscriptions } = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);
router.get('/dashboard', getDashboard);
router.get('/users', getUsers);
router.delete('/users/:id', deleteUser);
router.patch('/users/:id/verify', verifyMaster);
router.get('/orders', getOrders);
router.get('/payments', getPayments);
router.get('/subscriptions', getSubscriptions);

module.exports = router;
