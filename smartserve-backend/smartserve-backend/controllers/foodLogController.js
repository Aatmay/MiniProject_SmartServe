const FoodLog = require('../models/FoodLog');
const Alert = require('../models/Alert');

// @route   POST /api/food-logs
// @access  Admin only
const createFoodLog = async (req, res) => {
  try {
    const {
      date,
      mealType,
      menuItems,
      expectedAttendance,
      actualAttendance,
      foodPrepared,
      foodConsumed,
    } = req.body;

    const leftover = Math.max(0, foodPrepared - foodConsumed);
    const leftoverPercentage = foodPrepared > 0
      ? parseFloat(((leftover / foodPrepared) * 100).toFixed(2))
      : 0;

    const foodLog = await FoodLog.create({
      date,
      mealType,
      menuItems,
      expectedAttendance,
      actualAttendance,
      foodPrepared,
      foodConsumed,
      leftover,
      leftoverPercentage,
      createdBy: req.user._id,
    });

    res.status(201).json({
      message: 'Food log created successfully',
      foodLog,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @route   GET /api/food-logs
// @access  Admin only — only returns THIS admin's logs
const getAllFoodLogs = async (req, res) => {
  try {
    const logs = await FoodLog.find({ createdBy: req.user._id })
      .populate('createdBy', 'name email')
      .sort({ date: -1 });

    res.status(200).json({ count: logs.length, logs });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @route   GET /api/food-logs/:id
// @access  Admin only — only if this log belongs to them
const getFoodLogById = async (req, res) => {
  try {
    const log = await FoodLog.findOne({
      _id: req.params.id,
      createdBy: req.user._id,
    }).populate('createdBy', 'name email');

    if (!log) {
      return res.status(404).json({ message: 'Food log not found' });
    }

    res.status(200).json({ log });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @route   DELETE /api/food-logs/:id
// @access  Admin only — only if this log belongs to them
const deleteFoodLog = async (req, res) => {
  try {
    const log = await FoodLog.findOne({
      _id: req.params.id,
      createdBy: req.user._id,
    });

    if (!log) {
      return res.status(404).json({ message: 'Food log not found' });
    }

    // Cascade delete associated alert if exists
    const deletedAlert = await Alert.findOneAndDelete({ foodLog: log._id });

    await FoodLog.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: 'Food log deleted successfully',
      alertAlsoDeleted: deletedAlert ? true : false,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { createFoodLog, getAllFoodLogs, getFoodLogById, deleteFoodLog };