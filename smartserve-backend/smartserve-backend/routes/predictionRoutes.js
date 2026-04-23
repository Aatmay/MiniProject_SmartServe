const express = require('express');
const router = express.Router();
const { generatePrediction, getAllPredictions } = require('../controllers/predictionController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.post('/generate', protect, authorizeRoles('admin'), generatePrediction);
router.get('/', protect, authorizeRoles('admin'), getAllPredictions);

module.exports = router;