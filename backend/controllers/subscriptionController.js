const Subscription = require('../models/Subscription');
const User = require('../models/User');
const { createClickInvoice, createPaymeInvoice } = require('../services/payment');

const PLANS = {
  free:  { name: 'Bepul',    price: 0,       days: 0,   orderLimit: 3,  features: ['3 ta buyurtma/oy', 'Asosiy profil'] },
  basic: { name: 'Basic',    price: 49000,   days: 30,  orderLimit: 20, features: ['20 ta buyurtma/oy', 'Tasdiqlangan belgi', 'Statistika'] },
  pro:   { name: 'Pro',      price: 99000,   days: 30,  orderLimit: 100,features: ['Cheksiz buyurtma', 'TOP da ko\'rinish', 'Chat', 'Statistika'] },
  vip:   { name: 'VIP',      price: 199000,  days: 30,  orderLimit: 999,features: ['Hamma narsa', 'Shaxsiy menejer', 'Reklama', 'Kafolat'] },
};

exports.getPlans = (req, res) => {
  res.json({ success: true, plans: PLANS });
};

exports.getMySubscription = async (req, res) => {
  try {
    let sub = await Subscription.findOne({ master: req.user._id });
    if (!sub) sub = { plan: 'free', status: 'active', ...PLANS.free };
    res.json({ success: true, subscription: sub, plans: PLANS });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.subscribe = async (req, res) => {
  try {
    const { plan, method } = req.body;
    if (!PLANS[plan]) return res.status(400).json({ success: false, message: "Noto'g'ri plan" });
    if (plan === 'free') return res.status(400).json({ success: false, message: "Bepul plan avtomatik beriladi" });

    const planData = PLANS[plan];
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + planData.days);

    let paymentUrl = null;
    if (method === 'click') {
      const r = await createClickInvoice({ amount: planData.price, orderId: req.user._id.toString(), description: `UstaBor ${planData.name} obuna` });
      paymentUrl = r.url;
    } else if (method === 'payme') {
      const r = await createPaymeInvoice({ amount: planData.price, orderId: req.user._id.toString(), description: `UstaBor ${planData.name} obuna` });
      paymentUrl = r.url;
    } else {
      // Naqd pul - admin tasdiqlaydi
      await Subscription.findOneAndUpdate(
        { master: req.user._id },
        { plan, status: 'active', startDate: new Date(), endDate, price: planData.price, paymentMethod: 'cash' },
        { upsert: true, new: true }
      );
      return res.json({ success: true, message: "Obuna faollashtirildi" });
    }

    res.json({ success: true, paymentUrl, plan, price: planData.price });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.activateSubscription = async (req, res) => {
  try {
    const { masterId, plan } = req.body;
    const planData = PLANS[plan];
    if (!planData) return res.status(400).json({ success: false, message: "Noto'g'ri plan" });
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + planData.days);
    const sub = await Subscription.findOneAndUpdate(
      { master: masterId },
      { plan, status: 'active', startDate: new Date(), endDate, price: planData.price },
      { upsert: true, new: true }
    );
    res.json({ success: true, subscription: sub });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
