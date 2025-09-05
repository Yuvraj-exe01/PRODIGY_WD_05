// On page load → try user’s location
window.onload = () => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        fetchWeather(lat, lon, "Your Location");
      },
      (err) => {
        console.warn("Location access denied. Please search manually.");
      }
    );
  }
};

// Manual search by city
async function getWeather() {
  const city = document.getElementById("cityInput").value;
  if (city === "") {
    alert("Please enter a city name");
    return;
  }

  try {
    // Step 1: Get coordinates from city name
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${city}`;
    const geoRes = await fetch(geoUrl);
    const geoData = await geoRes.json();

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error("City not found");
    }

    const { latitude, longitude, name, country } = geoData.results[0];
    fetchWeather(latitude, longitude, `${name}, ${country}`);
  } catch (error) {
    document.getElementById("weather").innerHTML = `<p>${error.message}</p>`;
  }
}

// Fetch weather from Open-Meteo
async function fetchWeather(lat, lon, locationName) {
  try {
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;
    const weatherRes = await fetch(weatherUrl);
    const weatherData = await weatherRes.json();
    const weather = weatherData.current_weather;

    const desc = mapWeatherCode(weather.weathercode);

    document.getElementById("weather").innerHTML = `
      <h2>${locationName}</h2>
      <p class="temp">${weather.temperature}°C</p>
      <p class="desc">${desc}</p>
      <p>Wind: ${weather.windspeed} km/h</p>
    `;
  } catch (error) {
    document.getElementById("weather").innerHTML = `<p>${error.message}</p>`;
  }
}

// Translate Open-Meteo weather codes → readable text
function mapWeatherCode(code) {
  const codes = {
    0: "☀️ Clear sky",
    1: "🌤️ Mainly clear",
    2: "⛅ Partly cloudy",
    3: "☁️ Overcast",
    45: "🌫️ Fog",
    48: "🌫️ Depositing rime fog",
    51: "🌦️ Light drizzle",
    53: "🌦️ Moderate drizzle",
    55: "🌧️ Dense drizzle",
    61: "🌦️ Slight rain",
    63: "🌧️ Moderate rain",
    65: "🌧️ Heavy rain",
    71: "❄️ Slight snow",
    73: "❄️ Moderate snow",
    75: "❄️ Heavy snow",
    95: "⛈️ Thunderstorm",
    99: "🌩️ Thunderstorm with hail",
  };
  return codes[code] || "Unknown";
}

