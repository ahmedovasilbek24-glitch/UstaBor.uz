const Message = require('../models/Message');
const Order = require('../models/Order');

exports.getMessages = async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ success: false, message: 'Buyurtma topilmadi' });

    const userId = req.user._id.toString();
    const isClient = order.client?.toString() === userId;
    const isMaster = order.master?.toString() === userId;
    if (!isClient && !isMaster && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Ruxsat yo\'q' });
    }

    const messages = await Message.find({ orderId }).sort('createdAt');
    await Message.updateMany({ orderId, sender: { $ne: req.user._id }, isRead: false }, { isRead: true });
    res.json({ success: true, messages });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.sendMessage = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { text } = req.body;
    const msg = await Message.create({
      orderId, sender: req.user._id,
      senderName: req.user.name,
      senderRole: req.user.role,
      text,
    });
    res.status(201).json({ success: true, message: msg });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
