
const axios = require("axios");

let lastRequest = 0;
let cachedWeather = null;

async function fetchWeather() {
  const now = Date.now();

  if (cachedWeather && now - lastRequest < 60000) {
    return cachedWeather;
  }

  try {
    const response = await axios.get("https://api.open-meteo.com/v1/forecast", {
      params: {
        latitude: 36.75,
        longitude: 3.06,
        current: "temperature_2m,relative_humidity_2m",
        timezone: "Africa/Algiers"
      },
      timeout: 20000
    });

    const current = response.data.current;

    const weather = {
      temperature: current.temperature_2m,
      humidity: current.relative_humidity_2m,
      timestamp: new Date(current.time)
    };

    cachedWeather = weather;
    lastRequest = now;

    return weather;
  } catch (error) {
    if (cachedWeather) return cachedWeather;
    throw error;
  }
}

module.exports = fetchWeather;

