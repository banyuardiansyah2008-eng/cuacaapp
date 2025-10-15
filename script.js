// Anda bisa mendapatkannya secara gratis di https://openweathermap.org/appid
const apiKey = 'd1c64a73afa8e147a8b25167d91e924d';

// --- Elemen DOM ---
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const weatherInfo = document.getElementById('weatherInfo');
const initialMessage = document.getElementById('initialMessage');
const errorMessage = document.getElementById('errorMessage');
const loader = document.getElementById('loader');

const cityNameEl = document.getElementById('cityName');
const weatherIconEl = document.getElementById('weatherIcon');
const temperatureEl = document.getElementById('temperature');
const descriptionEl = document.getElementById('description');
const humidityEl = document.getElementById('humidity');
const windSpeedEl = document.getElementById('windSpeed');

let map;
let marker;

// --- Fungsi ambil data cuaca berdasarkan nama kota ---
async function getWeather(city) {
    // Sembunyikan elemen lain, tampilkan loader
    weatherInfo.classList.add('hidden');
    errorMessage.classList.add('hidden');
    initialMessage.classList.add('hidden');
    loader.classList.remove('hidden');

    const apiUrl = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric&lang=id`;

    try {
        const response = await fetch(apiUrl);
        if (!response.ok) throw new Error('Kota tidak ditemukan');

        const data = await response.json();
        updateUI(data);
        showMap(data.coord.lat, data.coord.lon, data.name);
    } catch (error) {
        console.error('Gagal mengambil data cuaca:', error);
        errorMessage.classList.remove('hidden');
    } finally {
        loader.classList.add('hidden');
    }
}

// --- Fungsi update tampilan UI ---
function updateUI(data) {
    const { name, main, weather, wind } = data;
    const iconCode = weather[0].icon;
    const descriptionText = weather[0].description;

    // Update elemen
    cityNameEl.textContent = name;
    weatherIconEl.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
    weatherIconEl.alt = descriptionText;
    temperatureEl.textContent = `${Math.round(main.temp)}°C`;
    descriptionEl.textContent = descriptionText;
    humidityEl.textContent = `${main.humidity}%`;
    windSpeedEl.textContent = `${(wind.speed * 3.6).toFixed(1)} km/h`; // m/s → km/h

    weatherInfo.classList.remove('hidden');
}

// --- Fungsi tampilkan peta dengan Leaflet ---
function showMap(lat, lon, cityName) {
    const mapContainer = document.getElementById('map');

    if (!map) {
        // Inisialisasi peta pertama kali
        map = L.map(mapContainer).setView([lat, lon], 11);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
        }).addTo(map);
    } else {
        // Jika sudah ada, ubah view-nya
        map.setView([lat, lon], 11);
    }

    // Hapus marker sebelumnya (jika ada)
    if (marker) map.removeLayer(marker);

    // Tambahkan marker baru
    marker = L.marker([lat, lon])
        .addTo(map)
        .bindPopup(`<b>${cityName}</b><br>Lokasi saat ini.`)
        .openPopup();
}

// --- Event Listeners ---
searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) getWeather(city);
    else alert('Silakan masukkan nama kota.');
});

cityInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
        const city = cityInput.value.trim();
        if (city) getWeather(city);
    }
});

// --- Deteksi Lokasi Otomatis ---
window.addEventListener('load', () => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const { latitude, longitude } = pos.coords;
                getWeatherByCoords(latitude, longitude);
            },
            () => console.log('Tidak dapat mendeteksi lokasi pengguna.')
        );
    }
});

// --- Ambil cuaca berdasarkan koordinat ---
async function getWeatherByCoords(lat, lon) {
    loader.classList.remove('hidden');
    try {
        const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&lang=id`);
        const data = await res.json();
        updateUI(data);
        showMap(lat, lon, data.name);
    } catch {
        errorMessage.classList.remove('hidden');
    } finally {
        loader.classList.add('hidden');
    }
}
