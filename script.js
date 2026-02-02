// 🌗 THEME TOGGLE
const toggleBtn = document.getElementById("themeToggle");

// Load saved theme
if (localStorage.getItem("theme") === "light") {
  document.body.classList.add("light");
}

toggleBtn.addEventListener("click", () => {
  document.body.classList.toggle("light");

  // Save preference
  if (document.body.classList.contains("light")) {
    localStorage.setItem("theme", "light");
  } else {
    localStorage.setItem("theme", "dark");
  }
});
  console.log("JS LOADED");

let climateData = [];
let tempChart = null;

document.getElementById("startBtn").addEventListener("click", () => {
  console.log("Button clicked");

  const start = document.getElementById("startDate").value;
  const end = document.getElementById("endDate").value;

  if (!start || !end) {
    document.getElementById("output").innerText =
      "❌ Select start and end month";
    return;
  }

  navigator.geolocation.getCurrentPosition(
    pos => {
      const lat = pos.coords.latitude;
      const lon = pos.coords.longitude;

      document.getElementById("output").innerHTML =
        `📍 Lat: ${lat}<br>📍 Lon: ${lon}<br>⏳ Fetching data...`;

      fetchMonthlyData(lat, lon, start + "-01", end + "-01");
    },
    () => alert("Location permission denied")
  );
});

function fetchMonthlyData(lat, lon, start, end) {
  fetch(
    `https://meteostat.p.rapidapi.com/point/monthly?lat=${lat}&lon=${lon}&start=${start}&end=${end}`,
    {
      method: "GET",
      headers: {
        "X-RapidAPI-Key": "3964bdca7cmsh2c7ae64210ae13ap15cb37jsn7855832a4e0b",
        "X-RapidAPI-Host": "meteostat.p.rapidapi.com"
      }
    }
  )
    .then(res => res.json())
    .then(data => {
      console.log("API DATA:", data);

      climateData = data.data;

      document.getElementById("output").innerHTML +=
        "<br>✅ Data fetched";

      drawGraph(climateData);
    })
    .catch(err => {
      console.error(err);
      document.getElementById("output").innerText =
        "❌ API error";
    });
}

function getExactMonthTemp() {
  const month = document.getElementById("singleMonth").value;

  if (!month) {
    alert("Select a month");
    return;
  }

  const record = climateData.find(d =>
    d.date.startsWith(month)
  );

  if (!record) {
    document.getElementById("output").innerHTML +=
      `<br>❌ No data for ${month}`;
    return;
  }

  document.getElementById("output").innerHTML += `
    <br><b>${month}</b>
    <br>🌡 Avg: ${record.tavg ?? "N/A"} °C
    <br>🔺 Max: ${record.tmax ?? "N/A"} °C
    <br>🔻 Min: ${record.tmin ?? "N/A"} °C
  `;
}

function drawGraph(data) {
  const labels = data.map(d => d.date.substring(0, 7));
  const temps = data.map(d => d.tavg);

  const ctx = document.getElementById("tempChart").getContext("2d");

  // Destroy old chart if exists
  if (tempChart) tempChart.destroy();

  // Gradient
  const gradient = ctx.createLinearGradient(0, 0, 0, 400);
  gradient.addColorStop(0, "rgba(0, 229, 255, 0.6)");
  gradient.addColorStop(1, "rgba(0, 229, 255, 0.05)");

  tempChart = new Chart(ctx, {
    type: "line",
    data: {
      labels: labels,
      datasets: [{
        label: "Avg Monthly Temperature (°C)",
        data: temps,
        borderColor: "#00e5ff",
        backgroundColor: gradient,
        fill: true,
        tension: 0.45,
        pointRadius: 3,
        pointHoverRadius: 6,
        pointBackgroundColor: "#00e5ff"
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: {
            color: "#ffffff",
            font: { size: 14 }
          }
        },
        tooltip: {
          backgroundColor: "#000",
          titleColor: "#00e5ff",
          bodyColor: "#ffffff",
          borderColor: "#00e5ff",
          borderWidth: 1
        }
      },
      scales: {
        x: {
          ticks: {
            color: "#ffffff"
          },
          grid: {
            color: "rgba(255,255,255,0.05)"
          }
        },
        y: {
          ticks: {
            color: "#ffffff"
          },
          grid: {
            color: "rgba(255,255,255,0.05)"
          }
        }
      }
    }
  });
}
function downloadCSV() {
  if (climateData.length === 0) {
    alert("No data to export. Fetch temperature data first.");
    return;
  }

  let csv = "Month,Avg Temperature (°C),Max Temperature (°C),Min Temperature (°C)\n";

  climateData.forEach(d => {
    const month = d.date.substring(0, 7);
    const avg = d.tavg ?? "";
    const max = d.tmax ?? "";
    const min = d.tmin ?? "";

    csv += `${month},${avg},${max},${min}\n`;
  });

  const blob = new Blob([csv], { type: "text/csv" });
  const url = window.URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "temperature-data.csv";
  document.body.appendChild(a);
  a.click();

  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
}
