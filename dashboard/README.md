# Smart Pocket Health Companion — Telemetry Dashboard

**Author:** Ali Ahmed (Dashboard, Testing & Documentation)  
**Branch:** `feature/dashboard`  
**Course:** Internet of Things (IoT)  

---

## 1. Overview

The **Smart Pocket Dashboard** is a lightweight, responsive web application designed for real-time visualization of physiological, environmental, and motion telemetry collected from the portable Smart Pocket device (ESP32-C3).

### Key Features
- **Independent Mock Data Engine:** Enables immediate testing with simulated sensor streams without physical hardware.
- **Unified Data Contract:** Normalizes and bounds-checks telemetry against the team's agreed JSON schema.
- **Real-Time Historical Charts:** Powered by Chart.js with proper gap rendering for unavailable readings (`spanGaps: false`).
- **Responsive Layout:** Optimized for both mobile smartphones and desktop screens.
- **Fault-Tolerant:** Handles network dropouts, stale timestamps, malformed JSON, and finger-off sensor states gracefully.
- **Prominent Wellness Notice:** Conforms to medical/wellness prototype guidelines.

---

## 2. Quick Start / How to Run

Because this dashboard is built with standard HTML5, CSS3, and modern Vanilla JavaScript, **no `npm install` or build steps are required**.

### Option A: Open Directly in Any Web Browser
Simply double-click `dashboard/index.html` or open it directly in Google Chrome, Microsoft Edge, Firefox, or Safari:
```text
file:///E:/UNI/LEVEL%203/FIRST%20SEMESTER/INTERNET%20OF%20THINGS/IoT%20Project/dashboard/index.html
```

### Option B: Local Python Development Server (Recommended)
From PowerShell or Terminal in the repository root:
```bash
python -m http.server 8000
```
Then navigate in your browser to:
[http://localhost:8000/dashboard/](http://localhost:8000/dashboard/)

---

## 3. Operational Modes

### 1. Mock Data Mode (Default)
- **Active by default** on initial load.
- Generates realistic live readings every 3 seconds.
- Automatically simulates realistic physical variations, temporary finger-off events (`null` vital signs), and activity states.
- Click **"🎯 Spot-Check"** to trigger a simulated 15-second spot measurement sequence.
- Click **"⏸ Pause"** to freeze the stream for inspection.

### 2. Live REST API Mode
- Toggle by clicking the **"Live API"** button in the top controls bar.
- Polls Amr Ramy's backend server every 5 seconds.
- Configure the backend URL directly in the **API Base URL** input field (defaults to `http://localhost:5000`).
- **Endpoints consumed:**
  - `GET /api/readings/latest` $\rightarrow$ returns newest single telemetry JSON object.
  - `GET /api/readings/history?limit=30` $\rightarrow$ returns historical telemetry array.

---

## 4. Telemetry Schema & Units

| Metric | JSON Field | Typical Range | Normal Display Criteria |
| :--- | :--- | :--- | :--- |
| **Heart Rate** | `heart_rate_bpm` | $40 - 220\text{ BPM}$ | Normal: $60 - 100\text{ BPM}$ |
| **Blood Oxygen** | `spo2_percent` | $70 - 100\%$ | Optimal: $\ge 95\%$, Low: $< 92\%$ |
| **Temperature** | `temperature_c` | $0 - 60^\circ\text{C}$ | Comfort zone: $20 - 26^\circ\text{C}$ |
| **Humidity** | `humidity_percent` | $0 - 100\%$ | Optimal: $30 - 60\%$ |
| **Air Quality** | `air_quality_raw` | $0 - 4095$ raw | Clean: $\le 1000$, Moderate: $1000-2000$ |
| **Activity** | `activity_level` | String | Resting / Walking / Active |

---

## 5. File Structure

```text
dashboard/
├── index.html         # Main semantic responsive HTML structure
├── css/
│   └── style.css      # Dark theme, CSS grid, status badges & pulse animation
├── js/
│   ├── app.js         # Core application controller & DOM updates
│   ├── telemetry.js   # Bounds validation, null handling & normalization
│   ├── mockData.js    # Simulation engine & spot-check generator
│   ├── charts.js      # Chart.js initialization & real-time streaming
│   └── apiService.js  # REST API fetch with timeout & error recovery
└── README.md          # Setup & operational documentation
```

---

## 6. Troubleshooting

- **Charts are not rendering:** Ensure an active internet connection on first load so Chart.js loads from its CDN (`cdn.jsdelivr.net`).
- **Backend disconnected warning:** In Live mode, this is expected if Amr's backend server is not running on the specified URL. The dashboard retains the last valid reading marked as `(Stale)`.
- **Unavailable vital signs (`--`):** Indicates the simulated or real user does not have a finger on the optical sensor. This is normal behavior, not a bug.
