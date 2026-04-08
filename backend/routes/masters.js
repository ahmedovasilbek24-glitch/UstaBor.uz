const express = require('express');
const router = express.Router();
const { getAllMasters, getMasterById, addReview, toggleOnline, uploadPhoto, deletePhoto } = require('../controllers/mastersController');
const { protect, restrictTo } = require('../middleware/auth');
const upload = require('../services/upload');

router.get('/', getAllMasters);
router.get('/:id', getMasterById);
router.post('/:id/review', protect, restrictTo('user'), addReview);
router.patch('/me/toggle-online', protect, restrictTo('master'), toggleOnline);
router.post('/me/photos', protect, restrictTo('master'), upload.single('photo'), uploadPhoto);
router.delete('/me/photos', protect, restrictTo('master'), deletePhoto);

module.exports = router;
