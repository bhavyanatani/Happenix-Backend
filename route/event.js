const express = require("express");
const router = express.Router();
const Event = require("../model/event");
const getEventCoordinates = require("../middleware/getEventCoordinates");
const getUserCoordinates = require("../middleware/getUserCoordinates");
const haversine = require("../utils/haversine");

// ✅ POST /api/events - Add event (with coordinates)
router.post("/events", getEventCoordinates, async (req, res) => {
  try {
    const event = new Event(req.body);
    await event.save();
    res.status(201).json({
      success: true,
      message: "Event added successfully",
      event,
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
});

// ✅ GET /api/events - List all events (supports search, filters, and distance)
router.get("/events", getUserCoordinates, async (req, res) => {
  try {
    const { location, q, search } = req.query;
    const searchTerm = q || search; // Support both `q` and `search`
    const filter = {};

    // Optional location filter
    if (location) {
      filter.location = { $regex: location, $options: "i" };
    }

    // Optional search in title or description
    if (searchTerm) {
      filter.$or = [
        { title: { $regex: searchTerm, $options: "i" } },
        { description: { $regex: searchTerm, $options: "i" } },
      ];
    }

    const events = await Event.find(filter);
    let responseEvents = events.map((event) => event.toObject());

    // ✅ Add distance if user coordinates available
    if (req.userCoordinates) {
      console.log('User coordinates available, calculating distances. User location:', req.userCoordinates);
      responseEvents = responseEvents.map((event) => {
        if (event.latitude && event.longitude) {
          const distance = haversine(
            req.userCoordinates.latitude,
            req.userCoordinates.longitude,
            event.latitude,
            event.longitude
          );
          console.log(`Event "${event.title}" - Distance: ${distance.toFixed(2)} km`);
          return {
            ...event,
            distance: parseFloat(distance.toFixed(2)), // numeric value
          };
        }
        console.log(`Event "${event.title}" - No coordinates available`);
        return { ...event, distance: null };
      });

      // ✅ Sort by distance (nearest first)
      responseEvents.sort((a, b) => {
        const da = a.distance ?? Infinity;
        const db = b.distance ?? Infinity;
        return da - db;
      });
    }

    res.status(200).json(responseEvents);
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
});

// ✅ GET /api/events/:id - get event details + distance
router.get("/events/:id", getUserCoordinates, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event)
      return res.status(404).json({ message: "Event not found" });

    let eventData = event.toObject();

    if (
      req.userCoordinates &&
      event.latitude != null &&
      event.longitude != null
    ) {
      const distance = haversine(
        req.userCoordinates.latitude,
        req.userCoordinates.longitude,
        event.latitude,
        event.longitude
      );
      eventData.distance = parseFloat(distance.toFixed(2));
    } else {
      eventData.distance = null;
    }

    res.status(200).json(eventData);
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
});

module.exports = router;
