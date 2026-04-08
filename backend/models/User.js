const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const reviewSchema = new mongoose.Schema({
  client: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  clientName: String,
  rating: { type: Number, min: 1, max: 5 },
  comment: String,
  createdAt: { type: Date, default: Date.now }
});

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    role: { type: String, enum: ['user', 'master'], default: 'user' },
    avatar: { type: String, default: '' },
    balance: { type: Number, default: 0 },
    specialty: { type: String, default: '' },
    bio: { type: String, default: '' },
    location: { type: String, default: '' },
    district: { type: String, default: '' },
    experience: { type: Number, default: 0 },
    jobsCount: { type: Number, default: 0 },
    rating: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    isOnline: { type: Boolean, default: false },
    isVerified: { type: Boolean, default: false },
    priceFrom: { type: Number, default: 0 },
    skills: [String],
    reviews: [reviewSchema],
    completedJobs: { type: Number, default: 0 },
    responseTime: { type: String, default: '~30 daqiqa' },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
