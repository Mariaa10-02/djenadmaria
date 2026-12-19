
const express = require("express");
const Reading = require("../models/Reading");
const fetchWeather = require("../utils/fetchWeather");

const router = express.Router();

router.post("/fetch-now", async (req, res) => {
  try {
    const weather = await fetchWeather();
    const reading = await Reading.create(weather);
    res.status(201).json(reading);
  } catch (error) {
    console.error("FETCH NOW ERROR:", error.response?.data || error.message);

    res.status(error.response?.status || 500).json({
      message: "Unable to fetch and save weather data",
      status: error.response?.status,
      details: error.response?.data || error.message
    });
  }
});

router.get("/current", async (req, res) => {
  try {
    const reading = await Reading.findOne().sort({ timestamp: -1 });
    res.json(reading);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/last24", async (req, res) => {
  try {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const readings = await Reading.find({ timestamp: { $gte: since } }).sort({ timestamp: -1 });
    res.json(readings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/", async (req, res) => {
  try {
    const readings = await Reading.find().sort({ timestamp: -1 });
    res.json(readings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const result = await Reading.findByIdAndDelete(req.params.id);
    if (!result) return res.status(404).json({ message: "Reading not found" });
    res.json({ message: "Reading deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

});

module.exports = router;
