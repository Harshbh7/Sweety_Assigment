const express = require('express');
const { getReports } = require('../controllers/reportController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);
router.get('/', getReports);

module.exports = router;
