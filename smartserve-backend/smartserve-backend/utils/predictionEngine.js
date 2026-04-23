/**
 * Prediction Engine — Rule-Based Food Demand Estimator
 * Uses past consumption data and attendance trends
 */

const predictFoodQuantity = (logs, expectedAttendance) => {
    if (!logs || logs.length === 0) {
      // Fallback: no history available
      return {
        predictedQuantity: parseFloat((expectedAttendance * 0.25).toFixed(2)),
        confidence: 'low',
        reason: 'No historical data available. Used default 0.25 kg/person.',
      };
    }
  
    // Rule 1: Calculate average consumption per person from past logs
    const consumptionRates = logs.map((log) => {
      if (log.actualAttendance > 0) {
        return log.foodConsumed / log.actualAttendance;
      }
      return 0;
    });
  
    const avgConsumptionRate =
      consumptionRates.reduce((sum, rate) => sum + rate, 0) / consumptionRates.length;
  
    // Rule 2: Calculate attendance accuracy trend
    // How accurate have past attendance estimates been?
    const attendanceAccuracies = logs.map((log) => {
      if (log.expectedAttendance > 0) {
        return log.actualAttendance / log.expectedAttendance;
      }
      return 1;
    });
  
    const avgAttendanceFactor =
      attendanceAccuracies.reduce((sum, f) => sum + f, 0) / attendanceAccuracies.length;
  
    // Rule 3: Apply 10% buffer to avoid under-preparation
    const BUFFER = 1.1;
  
    const predictedQuantity = parseFloat(
      (expectedAttendance * avgConsumptionRate * avgAttendanceFactor * BUFFER).toFixed(2)
    );
  
    // Determine confidence based on number of past logs
    let confidence;
    if (logs.length >= 10) confidence = 'high';
    else if (logs.length >= 5) confidence = 'medium';
    else confidence = 'low';
  
    return {
      predictedQuantity,
      confidence,
      avgConsumptionRate: parseFloat(avgConsumptionRate.toFixed(4)),
      avgAttendanceFactor: parseFloat(avgAttendanceFactor.toFixed(4)),
      basedOnLogs: logs.length,
      reason: `Predicted using ${logs.length} past log(s). Avg consumption: ${(avgConsumptionRate * 1000).toFixed(0)}g/person. Attendance factor: ${(avgAttendanceFactor * 100).toFixed(1)}%.`,
    };
  };
  
  module.exports = { predictFoodQuantity };