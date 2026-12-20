const express = require('express');
const {
  listReadings,
  getReading,
  createReading,
  updateReading,
  deleteReading,
} = require('../controllers/readingController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);

router.get('/', listReadings);
router.get('/:id', getReading);
router.post('/', createReading);
router.put('/:id', updateReading);
router.patch('/:id', updateReading);
router.delete('/:id', deleteReading);

module.exports = router;
