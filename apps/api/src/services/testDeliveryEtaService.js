import calculateDeliveryETA from "./deliveryEtaService.js";

const restaurant = {
  lat: 18.5204,
  lng: 73.8567,
  prep_minutes: 20
};

const result = calculateDeliveryETA(
  restaurant,
  18.5314,
  73.8446
);

console.log("DELIVERY ETA TEST");
console.log("=================");
console.log("Distance:", result.distance_km, "KM");
console.log("Preparation:", result.prep_minutes, "minutes");
console.log("Travel:", result.travel_minutes, "minutes");
console.log("Total ETA:", result.total_eta_minutes, "minutes");

if (result.total_eta_minutes > 0) {
  console.log("Delivery ETA calculation successful");
}