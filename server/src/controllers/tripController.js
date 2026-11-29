
const Trip = require("../models/Trip");
const calculateBudget = require("../services/budget");

const getTrips = async (req, res, next) => {
  try {
    const trips = await Trip.find().sort({ createdAt: -1 });
    res.json(trips);
  } catch (error) {
    next(error);
  }
};

const getTrip = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id);

    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    res.json(trip);
  } catch (error) {
    next(error);
  }
};

const createTrip = async (req, res, next) => {
  try {
    const { name, destination, startDate, endDate, budget } = req.body;

    if (!name || !destination || !startDate || !endDate) {
      return res.status(400).json({
        message: "Name, destination and travel dates are required"
      });
    }

    if (new Date(endDate) < new Date(startDate)) {
      return res.status(400).json({
        message: "End date cannot be before start date"
      });
    }

    if (Number(budget ?? 0) < 0) {
      return res.status(400).json({
        message: "Budget cannot be negative"
      });
    }

    const trip = await Trip.create(req.body);
    res.status(201).json(trip);
  } catch (error) {
    next(error);
  }
};

const updateTrip = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id);

    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    Object.assign(trip, req.body);
    await trip.save();

    res.json(trip);
  } catch (error) {
    next(error);
  }
};

const deleteTrip = async (req, res, next) => {
  try {
    const trip = await Trip.findByIdAndDelete(req.params.id);

    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    res.json({ message: "Trip deleted successfully" });
  } catch (error) {
    next(error);
  }
};

const addDestination = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id);

    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    trip.destinations.push(req.body);
    await trip.save();

    res.status(201).json(trip);
  } catch (error) {
    next(error);
  }
};

const updateDestination = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id);

    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    const destination = trip.destinations.id(req.params.destinationId);

    if (!destination) {
      return res.status(404).json({ message: "Destination not found" });
    }

    destination.set(req.body);
    await trip.save();

    res.json(trip);
  } catch (error) {
    next(error);
  }
};

const deleteDestination = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id);

    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    trip.destinations.pull({ _id: req.params.destinationId });
    await trip.save();

    res.json(trip);
  } catch (error) {
    next(error);
  }
};

const addActivity = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id);

    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    trip.activities.push(req.body);
    await trip.save();

    res.status(201).json(trip);
  } catch (error) {
    next(error);
  }
};

const updateActivity = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id);

    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    const activity = trip.activities.id(req.params.activityId);

    if (!activity) {
      return res.status(404).json({ message: "Activity not found" });
    }

    activity.set(req.body);
    await trip.save();

    res.json(trip);
  } catch (error) {
    next(error);
  }
};

const deleteActivity = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id);

    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    trip.activities.pull({ _id: req.params.activityId });
    await trip.save();

    res.json(trip);
  } catch (error) {
    next(error);
  }
};

const getBudget = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id);

    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    const budget = calculateBudget(trip);

    res.json(budget);
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
};
