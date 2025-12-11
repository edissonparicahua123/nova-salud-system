const express = require('express');
const { getDashboardStats, getSalesChart } = require('../controllers/dashboardController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/stats', getDashboardStats);
router.get('/chart', getSalesChart);

module.exports = router;
