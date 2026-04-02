# 🚤 Smart Fishing Trip Planner (Prototype)

A precision-driven, map-based planning tool for Indian fishermen. This application uses deterministic pathfinding, real-time atmospheric data, and sustainable resource management to optimize fishing routes along the Indian coast.

---

## 🛠️ Tech Stack
*   **Frontend**: React + Vite, Tailwind CSS (v4), Leaflet.js (Map Engine), Framer Motion (Animations).
*   **Backend**: Node.js + Express.js.
*   **API**: [Open-Meteo](https://open-meteo.com/) for real-time Marine & Forecast data.

---

## 🏗️ How to Setup & Run (For Friends)

If you've just unzipped this project, follow these steps to get it running:

### 1. Install Dependencies
Open your terminal in the project root and run:

```zsh
# Install Frontend
cd frontend
npm install

# Install Backend
cd ../backend
npm install
```

### 2. Start the Application
You will need to run both the **Frontend** and **Backend** at the same time:

**Terminal 1 (Frontend)**:
```zsh
cd frontend
npm run dev
```

**Terminal 2 (Backend)**:
```zsh
cd backend
npm run dev
```

---

## ⚓ Key Features
*   **Deterministic Routing**: Precision waypoints that align with fishing zones.
*   **Real-time Weather**: Temperature and wind data influenced by oceanic APIs.
*   **Strategy Variation**: 
    *   **Eco Route**: Sustainable, high-density targeting.
    *   **Fast Route**: Minimal travel time.
    *   **Fuel Efficient**: Maximum catch with minimum fuel burn.
*   **Safety Zones**: Automatic exclusion of restricted (Red) maritime areas.

---

## 📍 Environment Details
*   **Frontend URL**: `http://localhost:5173`
*   **Backend URL**: `http://localhost:3001`

**Developed as a smart planning companion for the Indian fishing community.** 🌊🛶⚓
