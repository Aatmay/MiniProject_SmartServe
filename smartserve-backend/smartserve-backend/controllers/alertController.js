const Alert = require('../models/Alert');
const FoodLog = require('../models/FoodLog');

// @route   POST /api/alerts/check/:foodLogId
// @access  Admin only
const checkAndCreateAlert = async (req, res) => {
  try {
    // Make sure this food log belongs to this admin
    const foodLog = await FoodLog.findOne({
      _id: req.params.foodLogId,
      createdBy: req.user._id,
    });

    if (!foodLog) {
      return res.status(404).json({ message: 'Food log not found' });
    }

    const threshold = parseFloat(process.env.SURPLUS_THRESHOLD) || 20;

    if (foodLog.leftoverPercentage <= threshold) {
      return res.status(200).json({
        message: `Leftover is ${foodLog.leftoverPercentage}% which is within the ${threshold}% threshold. No alert needed.`,
        alertCreated: false,
      });
    }

    const existingAlert = await Alert.findOne({ foodLog: foodLog._id });
    if (existingAlert) {
      return res.status(400).json({
        message: 'Alert already exists for this food log',
        alert: existingAlert,
      });
    }

    const alert = await Alert.create({
      foodLog: foodLog._id,
      surplusQuantity: foodLog.leftover,
      leftoverPercentage: foodLog.leftoverPercentage,
      mealType: foodLog.mealType,
      date: foodLog.date,
      createdBy: req.user._id,
    });

    res.status(201).json({
      message: `Surplus alert created! ${foodLog.leftover}kg of food available for redistribution.`,
      alertCreated: true,
      alert,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @route   GET /api/alerts
// @access  Admin + NGO
const getAllAlerts = async (req, res) => {
  try {
    let query = {};

    if (req.user.role === 'admin') {
      // Admin only sees alerts created by them
      query = { createdBy: req.user._id };
    } else if (req.user.role === 'ngo') {
      // NGO sees all pending alerts + their own claimed alerts
      query = {
        $or: [
          { status: 'pending' },
          { status: 'claimed', claimedBy: req.user._id }
        ]
      };
    }

    const alerts = await Alert.find(query)
      .populate('foodLog', 'mealType date menuItems')
      .populate('createdBy', 'name organization')
      .populate('claimedBy', 'name organization')
      .sort({ createdAt: -1 });

    res.status(200).json({ count: alerts.length, alerts });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @route   PATCH /api/alerts/:id/claim
// @access  NGO only
const claimAlert = async (req, res) => {
  try {
    const alert = await Alert.findById(req.params.id);

    if (!alert) {
      return res.status(404).json({ message: 'Alert not found' });
    }

    if (alert.status !== 'pending') {
      return res.status(400).json({
        message: `Alert is already ${alert.status} and cannot be claimed`,
      });
    }

    alert.status = 'claimed';
    alert.claimedBy = req.user._id;
    alert.claimedAt = new Date();
    await alert.save();

    res.status(200).json({
      message: 'Alert claimed successfully. Thank you for helping reduce food waste!',
      alert,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @route   GET /api/alerts/stats
// @access  Admin only — only THIS admin's stats
const getAlertStats = async (req, res) => {
  try {
    const total = await Alert.countDocuments({ createdBy: req.user._id });
    const pending = await Alert.countDocuments({ createdBy: req.user._id, status: 'pending' });
    const claimed = await Alert.countDocuments({ createdBy: req.user._id, status: 'claimed' });
    const expired = await Alert.countDocuments({ createdBy: req.user._id, status: 'expired' });

    const redistributed = await Alert.aggregate([
      { $match: { createdBy: req.user._id, status: 'claimed' } },
      { $group: { _id: null, totalKg: { $sum: '$surplusQuantity' } } },
    ]);

    res.status(200).json({
      stats: {
        total,
        pending,
        claimed,
        expired,
        totalKgRedistributed: redistributed[0]?.totalKg || 0,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { checkAndCreateAlert, getAllAlerts, claimAlert, getAlertStats };