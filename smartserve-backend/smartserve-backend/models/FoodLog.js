const mongoose = require('mongoose');

const foodLogSchema = new mongoose.Schema(
  {
    date: {
      type: Date,
      required: [true, 'Date is required'],
      default: Date.now,
    },
    mealType: {
      type: String,
      enum: ['breakfast', 'lunch', 'dinner'],
      required: [true, 'Meal type is required'],
    },
    menuItems: [
      {
        type: String,
        trim: true,
      },
    ],
    expectedAttendance: {
      type: Number,
      required: [true, 'Expected attendance is required'],
      min: 1,
    },
    actualAttendance: {
      type: Number,
      required: [true, 'Actual attendance is required'],
      min: 0,
    },
    foodPrepared: {
      type: Number, // in kg
      required: [true, 'Food prepared quantity is required'],
      min: 0,
    },
    foodConsumed: {
      type: Number, // in kg
      required: [true, 'Food consumed quantity is required'],
      min: 0,
    },
    leftover: {
      type: Number, // auto-calculated
      default: 0,
    },
    leftoverPercentage: {
      type: Number, // auto-calculated
      default: 0,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('FoodLog', foodLogSchema);