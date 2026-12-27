const express = require('express');
const { register, login, getMe, toggleWatchlist } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.post('/watchlist/:ipoId', protect, toggleWatchlist);

module.exports = router;
