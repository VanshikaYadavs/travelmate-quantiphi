
const calculateBudget = (trip) => {
  const activities = trip.activities || [];

  const totalEstimated = activities.reduce(
    (sum, activity) => sum + Number(activity.estimatedCost || 0),
    0
  );

  const totalActual = activities.reduce(
    (sum, activity) => sum + Number(activity.actualCost || 0),
    0
  );

  const tripBudget = Number(trip.budget || 0);

  const remainingBudget = tripBudget - totalActual;

  const budgetUsedPercentage = tripBudget > 0
    ? (totalActual / tripBudget) * 100
    : 0;

  const estimatedVariance = totalActual - totalEstimated;

  return {
    tripBudget,
    totalEstimated,
    totalActual,
    remainingBudget,
    budgetUsedPercentage: Number(budgetUsedPercentage.toFixed(2)),
    estimatedVariance,
    isOverBudget: totalActual > tripBudget,
    status: totalActual > tripBudget
      ? "Over Budget"
      : budgetUsedPercentage >= 75
        ? "Warning"
        : "Within Budget"
  };
};

module.exports = calculateBudget;
