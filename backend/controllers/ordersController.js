const Order = require('../models/Order');
const User = require('../models/User');
const { notifyNewOrder, notifyOrderAccepted } = require('../services/telegram');

exports.getOrders = async (req, res) => {
  try {
    let query;
    if (req.user.role === 'user') {
      query = Order.find({ client: req.user._id }).populate('master', 'name rating phone specialty');
    } else {
      query = Order.find({ status: 'kutilmoqda' }).populate('client', 'name phone');
    }
    const orders = await query.sort('-createdAt');
    res.json({ success: true, count: orders.length, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createOrder = async (req, res) => {
  try {
    const { category, description, phone, urgency, address } = req.body;
    const order = await Order.create({ client: req.user._id, category, description, phone, urgency, address });
    // Telegram xabar yuborish
    notifyNewOrder(order, req.user).catch(() => {});
    res.status(201).json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.acceptOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Buyurtma topilmadi.' });
    if (order.status !== 'kutilmoqda') return res.status(400).json({ success: false, message: 'Bu buyurtma allaqachon qabul qilingan.' });
    order.master = req.user._id;
    order.status = 'qabul_qilindi';
    await order.save();
    await User.findByIdAndUpdate(req.user._id, { $inc: { jobsCount: 1 } });
    notifyOrderAccepted(order, req.user).catch(() => {});
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const { status, price } = req.body;
    const order = await Order.findByIdAndUpdate(req.params.id, { status, ...(price && { price }) }, { new: true });
    if (!order) return res.status(404).json({ success: false, message: 'Buyurtma topilmadi.' });
    if (status === 'bajarildi') {
      await User.findByIdAndUpdate(order.master, { $inc: { completedJobs: 1 } });
    }
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
