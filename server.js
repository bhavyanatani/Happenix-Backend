const connectToMongo = require('./db');
const express = require('express');
const cors = require('cors');
require('dotenv').config();

connectToMongo();
const app = express();
const port = process.env.PORT || 5000;

// ✅ Define allowed origins clearly
const allowedOrigins = [
  "http://localhost:8080", // local dev port (yours)
  "http://localhost:5173", // Vite default dev server
  "http://localhost:3000", // in case you ever use Next.js locally
  process.env.FRONTEND_URL || "https://happenix-frontend.vercel.app", // your deployed frontend
];

const isDev = process.env.NODE_ENV !== "production";

app.use(
  cors({
    origin: isDev
      ? ["http://localhost:5173", "http://localhost:3000", "http://localhost:8080"]
      : process.env.FRONTEND_URL,
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);

app.use(express.json());
app.use('/api', require('./route/event'));

app.listen(port, () => {
  console.log(`✅ Server running on port ${port}`);
});
