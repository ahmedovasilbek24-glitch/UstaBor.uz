const User = require('../models/User');
const Order = require('../models/Order');
const Payment = require('../models/Payment');
const Subscription = require('../models/Subscription');

// Dashboard statistika
exports.getDashboard = async (req, res) => {
  try {
    const [totalUsers, totalMasters, totalOrders, completedOrders, pendingOrders, payments] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      User.countDocuments({ role: 'master' }),
      Order.countDocuments(),
      Order.countDocuments({ status: 'bajarildi' }),
      Order.countDocuments({ status: 'kutilmoqda' }),
      Payment.find({ status: 'paid' }),
    ]);
    const totalRevenue = payments.reduce((s, p) => s + p.amount, 0);
    const recentOrders = await Order.find().populate('client', 'name phone').populate('master', 'name specialty').sort('-createdAt').limit(10);
    const recentMasters = await User.find({ role: 'master' }).sort('-createdAt').limit(8).select('-password');

    res.json({ success: true, stats: { totalUsers, totalMasters, totalOrders, completedOrders, pendingOrders, totalRevenue }, recentOrders, recentMasters });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// Barcha foydalanuvchilar
exports.getUsers = async (req, res) => {
  try {
    const { role, search, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (search) filter.name = { $regex: search, $options: 'i' };
    const skip = (page - 1) * limit;
    const [users, total] = await Promise.all([
      User.find(filter).select('-password').sort('-createdAt').skip(skip).limit(Number(limit)),
      User.countDocuments(filter),
    ]);
    res.json({ success: true, users, total, pages: Math.ceil(total / limit) });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// Foydalanuvchini o'chirish
exports.deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Foydalanuvchi o'chirildi" });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// Ustani tasdiqlash
exports.verifyMaster = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { isVerified: true }, { new: true });
    res.json({ success: true, user });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// Barcha buyurtmalar
exports.getOrders = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = status ? { status } : {};
    const skip = (page - 1) * limit;
    const [orders, total] = await Promise.all([
      Order.find(filter).populate('client', 'name phone').populate('master', 'name specialty').sort('-createdAt').skip(skip).limit(Number(limit)),
      Order.countDocuments(filter),
    ]);
    res.json({ success: true, orders, total, pages: Math.ceil(total / limit) });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// Barcha to'lovlar
exports.getPayments = async (req, res) => {
  try {
    const payments = await Payment.find().populate('userId', 'name phone').populate('orderId', 'category').sort('-createdAt').limit(50);
    res.json({ success: true, payments });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// Obunalar
exports.getSubscriptions = async (req, res) => {
  try {
    const subs = await Subscription.find().populate('master', 'name phone specialty').sort('-createdAt');
    res.json({ success: true, subscriptions: subs });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
