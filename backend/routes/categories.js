const express = require('express');
const router = express.Router();

const categories = [
  { id: 1, name: 'Elektrik', icon: 'zap', color: '#F59E0B' },
  { id: 2, name: 'Santexnik', icon: 'droplets', color: '#3B82F6' },
  { id: 3, name: 'Mebelchi', icon: 'hammer', color: '#F97316' },
  { id: 4, name: 'Konditsioner', icon: 'wind', color: '#06B6D4' },
  { id: 5, name: 'Uy tamirlash', icon: 'home', color: '#10B981' },
  { id: 6, name: 'Tozalash', icon: 'sparkles', color: '#8B5CF6' },
  { id: 7, name: 'Bog\'bon', icon: 'leaf', color: '#84CC16' },
  { id: 8, name: 'Haydovchi', icon: 'car', color: '#EC4899' },
];

router.get('/', (req, res) => res.json({ success: true, categories }));

module.exports = router;
