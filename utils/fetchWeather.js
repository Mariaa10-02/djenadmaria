const axios = require("axios");

async function fetchWeather() {
  const response = await axios.get("https://api.open-meteo.com/v1/forecast", {
    params: {
      latitude: 36.75,
      longitude: 3.06,
      current_weather: true,
      hourly: "relative_humidity_2m",
      timezone: "Africa/Algiers"
    },
    timeout: 15000
  });

  const weather = response.data;
  const current = weather.current_weather;
  const times = weather.hourly.time;
  const humidityValues = weather.hourly.relative_humidity_2m;
  const index = times.indexOf(current.time);

  return {
    temperature: current.temperature,
    humidity: index >= 0 ? humidityValues[index] : humidityValues[humidityValues.length - 1],
    timestamp: new Date(current.time)
  };
}

module.exports = fetchWeather;
