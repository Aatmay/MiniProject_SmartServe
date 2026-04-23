const FoodLog = require('../models/FoodLog');
const Prediction = require('../models/Prediction');
const axios = require('axios');

// @route   POST /api/predictions/generate
// @access  Admin only
const generatePrediction = async (req, res) => {
  try {
    const { date, mealType, expectedAttendance } = req.body;

    // Call Python ML API
    const mlResponse = await axios.post(`${process.env.ML_API_URL || 'http://localhost:8000'}/predict`, {
      meal_type: mealType,
      expected_attendance: expectedAttendance,
      date: date,
    });

    const mlResult = mlResponse.data;

    // Save prediction to MongoDB
    const prediction = await Prediction.create({
      date,
      mealType,
      expectedAttendance,
      predictedQuantity: mlResult.predicted_quantity,
      confidence: mlResult.confidence,
      r2Score: mlResult.r2_score,
      maeKg: mlResult.mae_kg,
      datasetSize: mlResult.dataset_size,
      modelType: mlResult.model,
      reason: mlResult.reason,
      createdBy: req.user._id,
    });

    res.status(201).json({
      message: 'Prediction generated successfully',
      prediction,
    });

  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      return res.status(503).json({
        message: 'ML API is not running. Please start the Python server on port 8000.',
        error: 'ML service unavailable'
      });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @route   GET /api/predictions
// @access  Admin only
const getAllPredictions = async (req, res) => {
  try {
    const predictions = await Prediction.find({ createdBy: req.user._id })
      .populate('createdBy', 'name email')
      .sort({ date: -1 });

    res.status(200).json({ count: predictions.length, predictions });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { generatePrediction, getAllPredictions };