const temperatureEl = document.getElementById("temperature");
const humidityEl = document.getElementById("humidity");
const lastCollectedEl = document.getElementById("lastCollected");
const readingsEl = document.getElementById("readings");
const countEl = document.getElementById("count");
const fetchBtn = document.getElementById("fetchBtn");
const messageEl = document.getElementById("message");

function formatDate(value) {
  return new Date(value).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
}

function showMessage(message, type) {
  messageEl.textContent = message;
  messageEl.className = `message show ${type}`;
  setTimeout(() => messageEl.className = "message", 4500);
}

async function loadCurrent() {
  const response = await fetch("/api/readings/current");
  if (!response.ok) throw new Error("Could not load current reading");
  const reading = await response.json();
  if (!reading) {
    temperatureEl.innerHTML = `--<small> °C</small>`;
    humidityEl.innerHTML = `--<small> %</small>`;
    lastCollectedEl.textContent = "No data yet";
    return;
  }
  temperatureEl.innerHTML = `${reading.temperature}<small> °C</small>`;
  humidityEl.innerHTML = `${reading.humidity}<small> %</small>`;
  lastCollectedEl.textContent = formatDate(reading.timestamp);
}

async function loadReadings() {
  const response = await fetch("/api/readings/last24");
  if (!response.ok) throw new Error("Could not load history");
  const readings = await response.json();
  countEl.textContent = `${readings.length} ${readings.length === 1 ? "reading" : "readings"}`;
  if (!readings.length) {
    readingsEl.innerHTML = '<tr><td colspan="4" class="empty">No readings stored yet. Click Fetch Now to collect the first one.</td></tr>';
    return;
  }
  readingsEl.innerHTML = readings.map((reading, index) => `
    <tr>
      <td>${formatDate(reading.timestamp)}</td>
      <td><strong>${reading.temperature} °C</strong></td>
      <td><strong>${reading.humidity} %</strong></td>
      <td><span class="reading-badge">${index === 0 ? "Latest" : "Stored"}</span></td>
    </tr>
  `).join("");
}

async function refreshDashboard() {
  await Promise.all([loadCurrent(), loadReadings()]);
}

fetchBtn.addEventListener("click", async () => {
  fetchBtn.disabled = true;
  fetchBtn.innerHTML = "<span>↻</span> Collecting…";
  try {
    const response = await fetch("/api/readings/fetch-now", { method: "POST" });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Fetch failed");
    await refreshDashboard();
    showMessage("New weather reading fetched and saved to MongoDB.", "success");
  } catch (error) {
    showMessage(error.message, "error");
  } finally {
    fetchBtn.disabled = false;
    fetchBtn.innerHTML = "<span>↻</span> Fetch Now";
  }
});

refreshDashboard().catch(error => showMessage(error.message, "error"));
