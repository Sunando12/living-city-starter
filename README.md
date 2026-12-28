# THE LIVING CITY

**An Interactive 3D Smart City Digital Twin & Urban Intelligence Platform.**

![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square&logo=react&logoColor=090b0f)
![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?style=flat-square&logo=vite&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-F7DF1E?style=flat-square&logo=javascript&logoColor=090b0f)
![Three.js](https://img.shields.io/badge/Three.js-0.170-000000?style=flat-square&logo=threedotjs&logoColor=white)
![React Three Fiber](https://img.shields.io/badge/React%20Three%20Fiber-8.18-0f172a?style=flat-square)
![Recharts](https://img.shields.io/badge/Recharts-2.15-22c55e?style=flat-square)
![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18-339933?style=flat-square&logo=nodedotjs&logoColor=white)

THE LIVING CITY is a real-time smart city command centre and 3D digital twin built to monitor and manage a simulated urban environment. Every metric, incident, historical chart, and 3D visual state is driven by live REST API communication with the simulation server.

> **Backend Attribution:** The Node.js city simulation backend (`server/`) was provided by **CodeChef VIT** as part of the `living-city-starter` repository and has been preserved without modification.

---

## Project Screenshots

> **Note:** No screenshots are bundled in the repository yet. Genuine captures should be saved inside [`screenshots/`](screenshots/README.md) using the filenames below.

| View | Expected Asset Path |
| --- | --- |
| **1. Main City Command Dashboard** | `screenshots/dashboard-overview.png` |
| **2. Interactive 3D Digital Twin** | `screenshots/digital-twin-3d.png` |
| **3. District Management & Detail Drawer** | `screenshots/district-management.png` |
| **4. Live Incident Monitoring & Event Log** | `screenshots/incident-monitoring.png` |
| **5. Analytics Dashboard** | `screenshots/analytics-dashboard.png` |

---

## Project Overview

The application separates presentation, real-time state synchronization, and 3D rendering inside `client/` while communicating with the unmodified Node.js simulation engine in `server/`:

```mermaid
flowchart LR
  S["Node.js Simulation Server (server/index.js)\nhttp://localhost:4000"]
  API["Fetch API Client (cityApi.js)"]
  Hooks["Polling Hooks\nuseCity (2s) · useEvents (2.5s) · useCityHistory (4s)"]
  UI["React Dashboard\nSummary · DistrictGrid · EventAlerts · EventTimeline · Analytics"]
  Twin["3D Digital Twin\nThree.js · React Three Fiber · Drei"]

  S <-->|JSON / REST| API
  API --> Hooks
  Hooks --> UI
  Hooks --> Twin
  UI -->|POST /api/districts/:id/action| API
```

- **React Frontend (`client/`):** Modular components, custom polling hooks with `inFlightRef` overlap protection, and CSS design tokens.
- **Existing Node.js Backend (`server/`):** Zero-dependency HTTP server running a 1-second simulation tick across four districts (`residential`, `commercial`, `industrial`, `green`).
- **3D Visualization (`client/src/components/city3d/`):** Lazy-loaded Three.js / React Three Fiber scene with WebGL detection and graceful fallback to the 2D `CityMap` grid.

---

## Key Features

1. **Real-Time City Monitoring:** Polls `GET /api/city` every 2 seconds without page reloads or overlapping requests.
2. **Four District Visualizations:** Dedicated cards, spatial grid fallback, and 3D zones for **Residential**, **Commercial**, **Industrial**, and **Green Zone**.
3. **City Happiness & Average Metrics:** Composite City Happiness, Average Traffic, Average Power, and Average Pollution with real poll-to-poll deltas.
4. **Traffic Monitoring:** Color-coded progress bars (`0–39` Low/Green, `40–69` Medium/Amber, `70–100` High/Red) with text labels.
5. **Power Monitoring:** Separate `powerOn` boolean state and numeric `power` load; powered-off districts appear visibly darkened/disabled.
6. **Pollution Monitoring:** District-level and city-average particulate/emissions indicators.
7. **District Management Actions:** `Add Bus` (`add_bus`), `Plant Trees` (`plant_trees`), and `Toggle Power` (`toggle_power`) with request locking, server success/error toasts, and post-action district highlighting.
8. **Live Incident Monitoring:** Tracks active `TRAFFIC_JAM` and `POWER_OUTAGE` incidents with live auto-updating durations calculated from `startedAt`.
9. **Event History:** Deduplicated, newest-first chronological log (`ACTION`, `EVENT`, `RESOLVED`) via `GET /api/events?since=<timestamp>`.
10. **Historical Analytics:** Responsive Recharts line charts for City Happiness, Average Pollution, and Average Traffic from `GET /api/city/history?limit=20`.
11. **Interactive 3D Digital Twin:** Orbit, zoom, hover inspection, district selection, and layer controls.
12. **Animated Traffic:** Instanced 3D vehicles with headlights and taillights moving along district road networks at densities and speeds driven by live traffic values.
13. **Dynamic Building Lighting:** Smoothly interpolated window and streetlight illumination that dims when `powerOn` is `false` and restores when powered on.
14. **Pollution Visualization:** Localized translucent atmospheric haze and drifting particulate points scaled by live `pollution` values.
15. **District Camera Transitions:** Smoothly focuses the 3D camera on a clicked district and opens the keyboard-accessible `DistrictDetails` drawer (`Escape` to close).
16. **Connection-Loss Handling:** Displays a `CONNECTION LOST` banner on server failure, preserves the last known telemetry on screen, and reconnects automatically.
17. **Responsive Design:** Adapted layouts for desktop, tablet, and mobile viewports with zero horizontal overflow, plus `prefers-reduced-motion` support.

---

## 3D Digital Twin Showcase

The 3D Digital Twin (`CityDigitalTwin.jsx` + `CityScene.jsx`) renders an isometric dark-navy command-centre environment:

- **Residential (`SEC-01`):** Mid-rise apartment blocks, residential towers with lit window bands, pitched-roof townhouses, streetlights, and pocket-park trees.
- **Commercial (`SEC-02`):** Glass-and-steel office skyscrapers with podiums, illuminated curtain-wall strips, and a central plaza intersection.
- **Industrial (`SEC-03`):** Sawtooth-roof factory hall, logistics warehouses, twin hyperbolic cooling towers, and a grid substation pad.
- **Green Zone (`SEC-04`):** Sculpted park terrain, diagonal walking paths, animated water basin ripples, park benches, solar eco-pavilion, and instanced swaying trees.

**How Live API Data Drives the 3D Scene:**

| Backend Field | 3D Visual Response |
| --- | --- |
| `traffic` (`0–100`) | Controls road strip color (Green/Amber/Red), instanced vehicle count (`2` / `4` / `6`), and vehicle speed. |
| `powerOn` & `power` | Smoothly dims building windows and streetlights to `0` when `powerOn: false`; restores illumination when `true`. |
| `pollution` (`0–100`) | Clear (`0–39`), light haze + 8 particles (`40–69`), denser haze + 16 particles (`70–100`). |
| `activeEvent` | `TRAFFIC_JAM` highlights perimeter roads in red; `POWER_OUTAGE` activates a pulsing red beacon. |

**Visualization Controls:** `Reset`, `Zoom in`, `Zoom out`, `Rotate`, `Labels`, `Traffic`, `Pollution`, `Lights`, and `Effects`.

---

## Technology Stack

| Technology | Purpose |
| --- | --- |
| **React 18** | Component-based UI, state management, and custom polling hooks |
| **Vite 6** | Fast development server and code-split production bundler |
| **JavaScript (ES Modules)** | Application logic, API client, and telemetry formatters |
| **Three.js** | WebGL 3D rendering engine and instanced/shared geometries |
| **React Three Fiber** | Declarative React renderer for Three.js scenes and `useFrame` loops |
| **@react-three/drei** | `OrbitControls` camera rig and `Html` architectural district labels |
| **Recharts** | Responsive historical line charts for happiness, pollution, and traffic |
| **Lucide React** | Crisp, consistent vector iconography across navigation and telemetry |
| **Node.js (>=18)** | Provided zero-dependency city simulation backend (`server/index.js`) |

---

## Project Structure

```text
living-city-starter/
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── components/
│       │   ├── city3d/
│       │   │   ├── CityDigitalTwin.jsx
│       │   │   ├── CityScene.jsx
│       │   │   ├── DistrictModels.jsx
│       │   │   ├── DistrictZone.jsx
│       │   │   ├── PollutionLayer.jsx
│       │   │   ├── TrafficVehicles.jsx
│       │   │   └── districtGeometries.js
│       │   ├── Analytics.jsx
│       │   ├── CityMap.jsx
│       │   ├── CitySummary.jsx
│       │   ├── ConnectionBanner.jsx
│       │   ├── DistrictCard.jsx
│       │   ├── DistrictDetails.jsx
│       │   ├── DistrictGrid.jsx
│       │   ├── EventAlerts.jsx
│       │   ├── EventTimeline.jsx
│       │   ├── Header.jsx
│       │   ├── Sidebar.jsx
│       │   └── SystemStatus.jsx
│       ├── hooks/
│       │   ├── useCity.js
│       │   ├── useCityHistory.js
│       │   └── useEvents.js
│       ├── services/
│       │   └── cityApi.js
│       ├── styles/
│       │   ├── components.css
│       │   ├── dashboard.css
│       │   ├── global.css
│       │   └── variables.css
│       ├── utils/
│       │   ├── formatters.js
│       │   └── statusHelpers.js
│       ├── App.jsx
│       └── main.jsx
├── screenshots/
│   └── README.md
├── server/
│   ├── index.js
│   └── package.json
├── .gitignore
├── AI_USE.md
└── README.md
```

---

## Installation Instructions

Run the backend and frontend in **two separate terminals** (requires **Node.js 18+**).

### 1. Clone the Repository

```powershell
git clone https://github.com/CodeChefVIT/living-city-starter.git
cd living-city-starter
```

### 2. Install & Start the Backend (Terminal 1)

```powershell
cd server
npm install
npm start
```

The simulation API runs at `http://localhost:4000`. (Optional error-simulation mode: `npm run start:chaos`.)

### 3. Install & Start the Frontend (Terminal 2)

```powershell
cd client
npm install
npm run dev
```

### 4. Open the Application

Open the local Vite URL printed in Terminal 2 (default: `http://localhost:5173`).

To create a production build:

```powershell
cd client
npm run build
```

---

## API Documentation

Base URL: `http://localhost:4000` (JSON responses; errors return `{ "error": "..." }`).

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/city` | Returns current `timestamp`, all 4 `districts`, and city `summary` |
| `GET` | `/api/city/history?limit=20` | Returns up to `100` summary readings, oldest first |
| `POST` | `/api/districts/:id/action` | Executes an action on `residential`, `commercial`, `industrial`, or `green` |
| `GET` | `/api/events?since=<timestamp>` | Returns log entries (`ACTION`, `EVENT`, `RESOLVED`) after `since` |

### Supported District Actions (`POST /api/districts/:id/action`)

Request body (`Content-Type: application/json`): `{ "action": "<action_name>" }`

| Action | Effect |
| --- | --- |
| `add_bus` | Reduces district `traffic` by 20 (wears off over time) and clears an active `TRAFFIC_JAM`. |
| `plant_trees` | Reduces district `pollution` by 15 (wears off over time). Returns `400` if `powerOn` is `false`. |
| `toggle_power` | Toggles `powerOn` between `true` and `false`. Turning power back on clears an active `POWER_OUTAGE`. |

---

## Testing

Verification was performed against the live `server/index.js` backend using Playwright browser automation and `npm run build`:

| Category | Scope Verified | Status |
| --- | --- | --- |
| **API & Polling** | `GET /api/city` 2s polling without page reloads, `GET /api/events`, `GET /api/city/history?limit=20` | **PASS** |
| **District Actions** | `add_bus` (all 4 districts), `plant_trees`, `toggle_power`, and `400` error handling when power is off | **PASS** |
| **Active Event Duration** | Observed `startedAt` timer increase (`1m 12s` → `1m 16s` across 2s polls) and clear upon `add_bus` resolution | **PASS** |
| **3D Digital Twin** | WebGL `<canvas>`, 4 district labels, `Reset`/`Zoom`/`Rotate`/`Labels`/`Traffic`/`Pollution`/`Lights`/`Effects` controls, district focus + drawer | **PASS** |
| **Connection Recovery** | Server stop → `CONNECTION LOST` banner + preserved telemetry → server restart → automatic `Live` recovery | **PASS** |
| **Responsive & Console** | Mobile (`375x812`) zero horizontal overflow; `0` console errors and `0` React warnings on clean load | **PASS** |
| **Production Build** | `npm run build` in `client/` (`vite build` exited `0`, code-split `CityScene` chunk) | **PASS** |
| **In-Flight Button Lock** | `disabled={isBusy}` is implemented, but localhost `POST` resolved faster than the macrotask DOM sample | **NOT TESTED** |

---

## Future Improvements (Planned)

- Capture and commit genuine UI screenshots in `screenshots/`.
- Add automated Vitest unit tests for hooks (`useCity`, `useEvents`, `useCityHistory`) and throttling tests for in-flight button disabling.
- Add keyboard shortcuts for 3D camera presets (`1`–`4` for districts, `R` for reset).

---

## AI-Assisted Development

This project was developed with AI assistance from **Google Antigravity** and **ChatGPT** under developer direction and review. See [AI_USE.md](AI_USE.md) for the full disclosure.

---

## License and Attribution

- No separate `LICENSE` file is included in this repository.
- The original `living-city-starter` repository and `server/` simulation backend are provided by **CodeChef VIT** and are preserved without modification.
