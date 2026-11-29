
const express = require("express");
const router = express.Router();

const {
  getTrips,
  getTrip,
  createTrip,
  updateTrip,
  deleteTrip,
  addDestination,
  updateDestination,
  deleteDestination,
  addActivity,
  updateActivity,
  deleteActivity,
  getBudget
} = require("../controllers/tripController");

router.get("/", getTrips);
router.post("/", createTrip);

router.get("/:id", getTrip);
router.put("/:id", updateTrip);
router.delete("/:id", deleteTrip);

router.get("/:id/budget", getBudget);

router.post("/:id/destinations", addDestination);
router.put("/:id/destinations/:destinationId", updateDestination);
router.delete("/:id/destinations/:destinationId", deleteDestination);

router.post("/:id/activities", addActivity);
router.put("/:id/activities/:activityId", updateActivity);
router.delete("/:id/activities/:activityId", deleteActivity);

module.exports = router;
