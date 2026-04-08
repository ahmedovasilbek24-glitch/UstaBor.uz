const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
  master: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  plan: { type: String, enum: ['free', 'basic', 'pro', 'vip'], default: 'free' },
  status: { type: String, enum: ['active', 'expired', 'cancelled'], default: 'active' },
  startDate: { type: Date, default: Date.now },
  endDate: { type: Date },
  autoRenew: { type: Boolean, default: false },
  paymentMethod: { type: String, enum: ['click', 'payme', 'cash'], default: 'cash' },
  transactionId: String,
  price: Number,
}, { timestamps: true });

subscriptionSchema.methods.isActive = function() {
  return this.status === 'active' && (!this.endDate || this.endDate > new Date());
};

module.exports = mongoose.model('Subscription', subscriptionSchema);
