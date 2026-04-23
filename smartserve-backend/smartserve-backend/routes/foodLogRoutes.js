const express = require('express');
const router = express.Router();
const {
  createFoodLog,
  getAllFoodLogs,
  getFoodLogById,
  deleteFoodLog,
} = require('../controllers/foodLogController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

// All routes are admin only
router.post('/', protect, authorizeRoles('admin'), createFoodLog);
router.get('/', protect, authorizeRoles('admin'), getAllFoodLogs);
router.get('/:id', protect, authorizeRoles('admin'), getFoodLogById);
router.delete('/:id', protect, authorizeRoles('admin'), deleteFoodLog);

module.exports = router;