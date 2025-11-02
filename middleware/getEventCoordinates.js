const axios = require("axios");

async function getEventCoordinates(req, res, next) {
  try {
    const { location } = req.body;

    if (!location) {
      return res.status(400).json({ success: false, message: "Location is required" });
    }

    // Call Nominatim API
    const response = await axios.get("https://nominatim.openstreetmap.org/search", {
      params: {
        q: location,
        format: "json",
        limit: 1,
      },
      headers: { "User-Agent": "EventFinderApp/1.0" },
    });

    if (response.data.length > 0) {
      const { lat, lon } = response.data[0];
      req.body.latitude = parseFloat(lat);
      req.body.longitude = parseFloat(lon);
    } else {
      req.body.latitude = null;
      req.body.longitude = null;
    }

    next();
  } catch (error) {
    console.error("Error fetching event coordinates:", error.message);
    next();
  }
}

module.exports = getEventCoordinates;
