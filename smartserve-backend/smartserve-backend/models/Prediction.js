const mongoose = require('mongoose');

const predictionSchema = new mongoose.Schema(
  {
    date: {
      type: Date,
      required: true,
    },
    mealType: {
      type: String,
      enum: ['breakfast', 'lunch', 'dinner'],
      required: true,
    },
    expectedAttendance: {
      type: Number,
      required: true,
    },
    predictedQuantity: {
      type: Number,
      required: true,
    },
    confidence: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'low',
    },
    r2Score: {
      type: Number,
    },
    maeKg: {
      type: Number,
    },
    datasetSize: {
      type: Number,
    },
    modelType: {
      type: String,
    },
    reason: {
      type: String,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Prediction', predictionSchema);