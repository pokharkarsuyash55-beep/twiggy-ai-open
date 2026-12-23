import calculateDistance from "./distanceCalculator.js";

const distance = calculateDistance(
  18.5204,
  73.8567,
  19.0760,
  72.8777
);

console.log("Distance:", distance, "KM");

if (distance > 0) {
  console.log("Distance calculation successful");
} else {
  console.log("Distance calculation failed");
}