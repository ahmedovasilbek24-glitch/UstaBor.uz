const User = require('../models/User');
const { notifyNewMaster } = require('../services/telegram');

exports.getAllMasters = async (req, res) => {
  try {
    const { specialty, district, search } = req.query;
    const filter = { role: 'master' };
    if (specialty) filter.specialty = specialty;
    if (district) filter.district = district;
    if (search) filter.name = { $regex: search, $options: 'i' };
    const masters = await User.find(filter).select('-password').sort('-rating -completedJobs');
    res.json({ success: true, count: masters.length, masters });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getMasterById = async (req, res) => {
  try {
    const master = await User.findOne({ _id: req.params.id, role: 'master' }).select('-password');
    if (!master) return res.status(404).json({ success: false, message: 'Usta topilmadi.' });
    res.json({ success: true, master });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const master = await User.findById(req.params.id);
    if (!master) return res.status(404).json({ success: false, message: 'Usta topilmadi.' });
    master.reviews.push({ client: req.user._id, clientName: req.user.name, rating, comment });
    const total = master.reviews.reduce((s, r) => s + r.rating, 0);
    master.rating = Math.round((total / master.reviews.length) * 10) / 10;
    master.ratingCount = master.reviews.length;
    await master.save();
    res.json({ success: true, master });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.toggleOnline = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.isOnline = !user.isOnline;
    await user.save();
    res.json({ success: true, isOnline: user.isOnline });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.uploadPhoto = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'Rasm yuklanmadi' });
    const photoUrl = `/uploads/${req.file.filename}`;
    await User.findByIdAndUpdate(req.user._id, { $push: { workPhotos: photoUrl } });
    res.json({ success: true, photoUrl });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deletePhoto = async (req, res) => {
  try {
    const { photoUrl } = req.body;
    await User.findByIdAndUpdate(req.user._id, { $pull: { workPhotos: photoUrl } });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
