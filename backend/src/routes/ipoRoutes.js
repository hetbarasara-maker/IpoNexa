const express = require('express');
const {
  getIpos,
  getDashboardSummary,
  getIpoBySlug,
  createIpo,
  updateIpo,
  checkAllotment,
} = require('../controllers/ipoController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/', getIpos);
router.get('/summary', getDashboardSummary);
router.post('/allotment/check', checkAllotment);
router.get('/:slug', getIpoBySlug);
router.post('/', protect, adminOnly, createIpo);
router.put('/:id', protect, adminOnly, updateIpo);

module.exports = router;
