import calculateDistance from "../utils/distanceCalculator.js";

const calculateDeliveryETA = (
  restaurant,
  userLatitude,
  userLongitude
) => {
  if (
    !restaurant ||
    !Number.isFinite(restaurant.lat) ||
    !Number.isFinite(restaurant.lng) ||
    !Number.isFinite(userLatitude) ||
    !Number.isFinite(userLongitude)
  ) {
    throw new Error("Valid restaurant and user coordinates are required");
  }

  const distance = calculateDistance(
    restaurant.lat,
    restaurant.lng,
    userLatitude,
    userLongitude
  );

  const averageDeliverySpeed = 20;

  const travelMinutes = Math.ceil(
    (distance / averageDeliverySpeed) * 60
  );

  const prepMinutes = Number(restaurant.prep_minutes ?? 0);

  if (!Number.isFinite(prepMinutes) || prepMinutes < 0) {
    throw new Error("Invalid preparation time");
  }

  const totalETA = prepMinutes + travelMinutes;

  return {
    distance_km: distance,
    prep_minutes: prepMinutes,
    travel_minutes: travelMinutes,
    total_eta_minutes: totalETA
  };
};

export default calculateDeliveryETA;