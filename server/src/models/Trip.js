
const mongoose = require("mongoose");

const destinationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  location: String,
  description: String,
  rating: { type: Number, min: 0, max: 5, default: 0 },
  notes: String,
  latitude: Number,
  longitude: Number,
  estimatedCost: { type: Number, default: 0, min: 0 }
});

const activitySchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  date: { type: String, required: true },
  startTime: String,
  endTime: String,
  location: String,
  category: {
    type: String,
    enum: [
      "Adventure",
      "Food",
      "Sightseeing",
      "Transport",
      "Shopping",
      "Accommodation",
      "Nature",
      "Relaxation",
      "Other"
    ],
    default: "Other"
  },
  estimatedCost: { type: Number, default: 0, min: 0 },
  actualCost: { type: Number, default: 0, min: 0 },
  completed: { type: Boolean, default: false }
});

const tripSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  destination: {
    type: String,
    required: true
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  budget: {
    type: Number,
    required: true,
    min: 0
  },
  description: String,
  destinations: [destinationSchema],
  activities: [activitySchema]
}, { timestamps: true });

tripSchema.pre("validate", function(next) {
  if (this.startDate && this.endDate && this.endDate < this.startDate) {
    this.invalidate("endDate", "End date cannot precede start date");
  }
  next();
});

module.exports = mongoose.model("Trip", tripSchema);
