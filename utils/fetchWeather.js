
const axios = require("axios");

let cachedWeather = null;
let cachedAt = 0;
let pendingRequest = null;

async function fetchWeather() {
  if (cachedWeather && Date.now() - cachedAt < 5 * 60 * 1000) {
    return cachedWeather;
  }

  if (pendingRequest) {
    return pendingRequest;
  }

  pendingRequest = (async () => {
    try {
      let weather;

      try {
        const response = await axios.get("https://api.open-meteo.com/v1/forecast", {
          params: {
            latitude: 36.75,
            longitude: 3.06,
            current: "temperature_2m,relative_humidity_2m",
            timezone: "Africa/Algiers"
          },
          timeout: 15000
        });

        const current = response.data.current;

        weather = {
          temperature: current.temperature_2m,
          humidity: current.relative_humidity_2m,
          timestamp: new Date(current.time)
        };
      } catch (error) {
        console.log("Open-Meteo unavailable. Trying backup weather source.");

        const response = await axios.get(
          "https://wttr.in/Algiers?format=j1",
          { timeout: 20000 }
        );

        const data = response.data.data || response.data;
        const current = data.current_condition?.[0];

        if (!current) {
          throw new Error("Backup weather data unavailable");
        }

        weather = {
          temperature: Number(current.temp_C),
          humidity: Number(current.humidity),
          timestamp: new Date()
        };
      }

      cachedWeather = weather;
      cachedAt = Date.now();

      return weather;
    } finally {
      pendingRequest = null;
    }
  })();

  return pendingRequest;
}

module.exports = fetchWeather;
