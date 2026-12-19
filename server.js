const express = require("express");
const mongoose = require("mongoose");
const readingRoutes = require("./routes/readingRoutes");
const fetchWeather = require("./utils/fetchWeather");

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI;

app.use(express.json());
app.use(express.static("public"));
app.use("/api/readings", readingRoutes);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", database: mongoose.connection.readyState === 1 ? "connected" : "disconnected" });
});

async function fetchAndStore() {
  if (mongoose.connection.readyState !== 1) return;
  try {
    const weather = await fetchWeather();
    const Reading = require("./models/Reading");
    await Reading.create(weather);
    console.log("Weather reading stored");
  } catch (error) {
    console.error("Weather collection failed:", error.message);
  }
}

async function start() {
  if (!MONGODB_URI) {
    console.error("MONGODB_URI environment variable is required");
    process.exit(1);
  }
  await mongoose.connect(MONGODB_URI);
  console.log("Connected to MongoDB");
  await fetchAndStore();
  setInterval(fetchAndStore, 60 * 60 * 1000);
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

start();
