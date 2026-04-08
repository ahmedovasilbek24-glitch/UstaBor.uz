const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { notifyNewMaster } = require('../services/telegram');

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

exports.register = async (req, res) => {
  try {
    const { name, phone, password, role, specialty, location, district, experience, bio, priceFrom, skills } = req.body;
    const existing = await User.findOne({ phone });
    if (existing) return res.status(400).json({ success: false, message: "Bu telefon allaqachon ro'yxatdan o'tgan." });
    const userData = { name, phone, password, role: role || 'user' };
    if (role === 'master') Object.assign(userData, { specialty, location, district, experience: Number(experience)||0, bio, priceFrom: Number(priceFrom)||0, skills: skills||[] });
    const user = await User.create(userData);
    if (role === 'master') notifyNewMaster(user).catch(() => {});
    const token = signToken(user._id);
    res.status(201).json({ success: true, token, user: { id: user._id, name: user.name, phone: user.phone, role: user.role } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.login = async (req, res) => {
  try {
    const { phone, password } = req.body;
    if (!phone || !password) return res.status(400).json({ success: false, message: 'Telefon va parol kiritilishi shart.' });
    const user = await User.findOne({ phone }).select('+password');
    if (!user || !(await user.comparePassword(password))) return res.status(401).json({ success: false, message: "Telefon yoki parol noto'g'ri." });
    const token = signToken(user._id);
    res.json({ success: true, token, user: { id: user._id, name: user.name, phone: user.phone, role: user.role } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getMe = async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json({ success: true, user });
};

exports.updateProfile = async (req, res) => {
  try {
    const allowed = ['name','bio','location','district','specialty','experience','priceFrom','skills','responseTime','isOnline'];
    const updates = {};
    allowed.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true });
    res.json({ success: true, user });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// Admin yaratish (bir marta ishlatiladi)
exports.createAdmin = async (req, res) => {
  try {
    const { name, phone, password, adminSecret } = req.body;
    if (adminSecret !== process.env.ADMIN_SECRET) {
      return res.status(403).json({ success: false, message: "Admin secret noto'g'ri" });
    }
    const existing = await User.findOne({ phone });
    if (existing) return res.status(400).json({ success: false, message: "Bu telefon allaqachon ro'yxatdan o'tgan" });
    const user = await User.create({ name, phone, password, role: 'admin' });
    const token = signToken(user._id);
    res.status(201).json({ success: true, token, user: { id: user._id, name: user.name, role: 'admin' } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
