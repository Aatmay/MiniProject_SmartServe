const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema(
  {
    foodLog: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FoodLog',
      required: true,
    },
    surplusQuantity: {
      type: Number,
      required: true,
    },
    leftoverPercentage: {
      type: Number,
      required: true,
    },
    mealType: {
      type: String,
      enum: ['breakfast', 'lunch', 'dinner'],
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'claimed', 'expired'],
      default: 'pending',
    },
    claimedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    claimedAt: {
      type: Date,
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Alert', alertSchema);