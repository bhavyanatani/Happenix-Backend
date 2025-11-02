const connectToMongo = require('./db');
const express = require('express');
const cors = require('cors');
require('dotenv').config();

connectToMongo();
const app = express();
const port = process.env.PORT || 5000;

// CORS configuration - allow all origins in development, configure for production
const allowedOrigins = [
  "http://localhost:8080", // for local dev
  "http://localhost:5173", // Vite default dev server port
  process.env.FRONTEND_URL, // your deployed frontend
].filter(Boolean); // Remove undefined values

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "*", // Allow all origins in dev, restrict in production
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);
app.use(express.json());

app.use('/api', require('./route/event'));

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
