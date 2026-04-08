const Payment = require('../models/Payment');
const Order = require('../models/Order');
const { createClickInvoice, createPaymeInvoice, verifyClickPayment } = require('../services/payment');

exports.createPayment = async (req, res) => {
  try {
    const { orderId, amount, method } = req.body;
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ success: false, message: 'Buyurtma topilmadi' });

    let paymentData;
    if (method === 'click') {
      paymentData = await createClickInvoice({ amount, orderId, description: `UstaBor - ${order.category}` });
    } else if (method === 'payme') {
      paymentData = await createPaymeInvoice({ amount, orderId, description: `UstaBor - ${order.category}` });
    } else {
      return res.status(400).json({ success: false, message: 'Noto\'g\'ri to\'lov usuli' });
    }

    const payment = await Payment.create({
      orderId, userId: req.user._id, amount, method,
      status: 'pending', paymentUrl: paymentData.url,
    });
    await Order.findByIdAndUpdate(orderId, { price: amount });

    res.json({ success: true, paymentUrl: paymentData.url, paymentId: payment._id });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.clickWebhook = async (req, res) => {
  try {
    const isValid = verifyClickPayment(req);
    if (!isValid) return res.json({ error: -1, error_note: 'Invalid sign' });

    const { merchant_trans_id, action } = req.body;
    if (action === '1') {
      await Payment.findOneAndUpdate({ orderId: merchant_trans_id }, { status: 'paid' });
      await Order.findByIdAndUpdate(merchant_trans_id, { status: 'jarayonda' });
    }
    res.json({ error: 0, error_note: 'Success' });
  } catch (err) {
    res.json({ error: -1, error_note: err.message });
  }
};

exports.getPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ userId: req.user._id }).populate('orderId', 'category status');
    res.json({ success: true, payments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
