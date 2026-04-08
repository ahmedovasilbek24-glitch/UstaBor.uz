const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  method: { type: String, enum: ['click', 'payme', 'cash'], default: 'cash' },
  status: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
  transactionId: String,
  paymentUrl: String,
}, { timestamps: true });

module.exports = mongoose.model('Payment', paymentSchema);
