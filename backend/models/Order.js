const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    master: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    category: { type: String, required: true },
    description: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, default: '' },
    urgency: {
      type: String,
      enum: ['Zudlik bilan', 'Bugun', 'Keyinroq'],
      default: 'Keyinroq',
    },
    status: {
      type: String,
      enum: ['kutilmoqda', 'qabul_qilindi', 'jarayonda', 'bajarildi', 'bekor'],
      default: 'kutilmoqda',
    },
    price: { type: Number, default: 0 },
    rating: { type: Number, default: 0 },
    review: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
