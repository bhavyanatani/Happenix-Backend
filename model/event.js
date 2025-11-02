const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Event title is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Event description is required"],
    },
    location: {
      type: String,
      required: [true, "Event location is required"],
    },
    latitude: {
      type: Number,
      default: null, // added later via geocoding middleware
    },
    longitude: {
      type: Number,
      default: null, // added later via geocoding middleware
    },
    date: {
      type: Date,
      required: [true, "Event date is required"],
    },
    maxParticipants: {
      type: Number,
      required: [true, "Maximum participants required"],
      min: [1, "Max participants must be at least 1"],
    },
    currentParticipants: {
      type: Number,
      default: 0,
      min: [0, "Current participants cannot be negative"],
    },
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

module.exports = mongoose.model("Event", eventSchema);
