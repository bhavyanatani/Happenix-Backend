const axios = require("axios");

async function getUserCoordinates(req, res, next) {
  try {
    const { userLocation, latitude, longitude } = req.query;
    console.log('getUserCoordinates - Received query params:', { userLocation, latitude, longitude });

    // If coordinates are provided directly, use them
    if (latitude && longitude) {
      const lat = parseFloat(latitude);
      const lon = parseFloat(longitude);
      
      // Validate coordinates
      if (!isNaN(lat) && !isNaN(lon) && lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180) {
        req.userCoordinates = {
          latitude: lat,
          longitude: lon,
        };
        console.log('User coordinates set from query params:', req.userCoordinates);
        return next();
      }
    }

    // Otherwise, try to geocode the location string
    if (userLocation) {
      const response = await axios.get("https://nominatim.openstreetmap.org/search", {
        params: {
          q: userLocation,
          format: "json",
          limit: 1,
        },
        headers: { "User-Agent": "EventFinderApp/1.0" },
      });

      if (response.data.length > 0) {
        const { lat, lon } = response.data[0];
        req.userCoordinates = {
          latitude: parseFloat(lat),
          longitude: parseFloat(lon),
        };
        return next();
      }
    }

    // No coordinates available
    req.userCoordinates = null;
    console.log('No user coordinates available');
    next();
  } catch (error) {
    console.error("Error fetching user coordinates:", error.message);
    req.userCoordinates = null;
    next();
  }
}

module.exports = getUserCoordinates;
