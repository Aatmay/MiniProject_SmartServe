const express = require('express');
const router = express.Router();
const {
  checkAndCreateAlert,
  getAllAlerts,
  claimAlert,
  getAlertStats,
} = require('../controllers/alertController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

// Admin checks a food log for surplus and creates alert
router.post('/check/:foodLogId', protect, authorizeRoles('admin'), checkAndCreateAlert);

// Both admin and NGO can view alerts
router.get('/', protect, authorizeRoles('admin', 'ngo'), getAllAlerts);

// Only NGO can claim an alert
router.patch('/:id/claim', protect, authorizeRoles('ngo'), claimAlert);

// Admin dashboard stats
router.get('/stats', protect, authorizeRoles('admin'), getAlertStats);

module.exports = router;