const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Helper for Haversine Distance in km
const getDistanceKm = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // km
    const p = Math.PI / 180;
    const a = 0.5 - Math.cos((lat2 - lat1) * p)/2 + 
              Math.cos(lat1 * p) * Math.cos(lat2 * p) * 
              (1 - Math.cos((lon2 - lon1) * p))/2;
    return 2 * R * Math.asin(Math.sqrt(a));
};

// Helper function to generate DETERMINISTIC zones (Fixed coordinates per State/Index)
const generateZones = async () => {
  const baseAreas = [
    { name: "Gujarat Coast", coords: [21.0, 70.0], risk: "High", coast: "West", seed: 1 },
    { name: "Mumbai Deep Sea", coords: [18.5, 71.5], risk: "Low", coast: "West", seed: 2 },
    { name: "Konkan Strip", coords: [16.5, 72.8], risk: "Medium", coast: "West", seed: 3 },
    { name: "Kerala Off-shore", coords: [10.0, 75.0], risk: "Low", coast: "West", seed: 4 },
    { name: "Gulf of Mannar", coords: [8.5, 78.5], risk: "Restricted", coast: "East", seed: 5 },
    { name: "Chennai Waters", coords: [13.0, 80.5], risk: "High", coast: "East", seed: 6 },
    { name: "Andhra Basin", coords: [16.0, 82.5], risk: "Low", coast: "East", seed: 7 },
    { name: "Odisha Coast", coords: [19.5, 85.5], risk: "Medium", coast: "East", seed: 8 },
  ];

  const allZonesList = [];

  await Promise.all(baseAreas.map(async (a, anchorIdx) => {
    let baseTemp = 27; // fallback
    let baseWind = 15; // fallback
    
    try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${a.coords[0]}&longitude=${a.coords[1]}&current_weather=true`;
        const resp = await fetch(url);
        if (resp.ok) {
            const data = await resp.json();
            if (data.current_weather) {
                baseTemp = data.current_weather.temperature;
                baseWind = data.current_weather.windspeed;
            }
        }
    } catch (err) {
        console.error(`Failed fetching Open-Meteo for ${a.name}, using fallback.`);
    }

    for (let j = 0; j < 6; j++) {
        const offsetLat = (j - 2.5) * 0.45; 
        let offsetLng = 0;
        if (a.coast === 'West') {
            offsetLng = - ( ( (j % 3) + 1) * 0.6 ); 
        } else {
            offsetLng = ( ( (j % 3) + 1) * 0.6 ); 
        }
        
        const newLat = a.coords[0] + offsetLat;
        const newLng = a.coords[1] + offsetLng;
        
        let zoneTemp = baseTemp + ( (j % 3) - 1); 
        let zoneWind = baseWind + ( (j % 2) === 0 ? 2 : -2);
        
        let density = 'Medium';
        if (zoneTemp >= 25 && zoneTemp <= 30 && zoneWind < 20) {
            density = 'High';
        } else if (zoneTemp > 31 || zoneTemp < 22 || zoneWind > 25) {
            density = 'Low';
        }

        if ( (j + a.seed) % 3 === 0) density = 'High';
        if ( (j + a.seed) % 5 === 0) density = 'Low';

        const isRestricted = (j === 5 && a.risk === "Restricted");
        const sizeOffset = 0.08 + ( (j % 2) * 0.02);

        allZonesList.push({
            id: `zone-${anchorIdx}-${j}`,
            name: `${a.name} Block ${j+1}`,
            lat: newLat,
            lng: newLng,
            coast: a.coast,
            fishDensity: density, 
            isRestricted: isRestricted,
            temperature: Math.round(zoneTemp * 10) / 10,
            windspeed: Math.round(zoneWind * 10) / 10,
            depth: 100 + (j * 20),
            polygon: [
                [newLat + sizeOffset, newLng - sizeOffset],
                [newLat - sizeOffset, newLng - sizeOffset],
                [newLat - sizeOffset, newLng + sizeOffset],
                [newLat + sizeOffset, newLng + sizeOffset]
            ]
        });
    }
  }));

  return allZonesList;
};

// GET /api/zones
app.get('/api/zones', async (req, res) => {
  try {
     const zones = await generateZones();
     res.json({ success: true, data: zones });
  } catch(e) {
     res.status(500).json({ success: false });
  }
});

/**
 * STRATEGY 1: ECO ROUTE
 * Only visits High Density Green Zones
 */
const generateEcoRoute = (start, nodes, maxFuel, maxDays, maxStorage) => {
    let currentPos = start;
    let path = [start];
    let visited = new Set();
    let totalDist = 0;
    let totalCatch = 0;
    let currentDay = 0;
    let routeZones = [];

    const CATCH_PER_STOP = 200; // High Density Eco Catch
    const highDensityNodes = nodes.filter(n => n.fishDensity === 'High' && !n.isRestricted);

    // Limit based on storage capacity: stop adding once storage is full
    const storageLimitStops = Math.floor(maxStorage / CATCH_PER_STOP);
    const stopLimit = Math.min(maxDays, storageLimitStops);

    while (currentDay < stopLimit) {
        let bestTarget = null;
        let bestDist = Infinity;

        const targets = highDensityNodes.filter(n => !visited.has(n.id));
        for (let target of targets) {
            const d = getDistanceKm(currentPos[0], currentPos[1], target.lat, target.lng);
            const dReturn = getDistanceKm(target.lat, target.lng, start[0], start[1]);
            
            // Check reachable range (Fuel constraint)
            if (totalDist + d + dReturn <= maxFuel) {
                if (d < bestDist) {
                    bestDist = d;
                    bestTarget = target;
                }
            }
        }

        if (!bestTarget) break; 
        
        visited.add(bestTarget.id);
        path.push([bestTarget.lat, bestTarget.lng]);
        routeZones.push(bestTarget);
        totalDist += bestDist;
        totalCatch += CATCH_PER_STOP;
        currentPos = [bestTarget.lat, bestTarget.lng];
        currentDay++;
    }

    const distToHarbor = getDistanceKm(currentPos[0], currentPos[1], start[0], start[1]);
    path.push(start);
    totalDist += distToHarbor;

    return { path, totalDist, totalCatch, routeZones, durationDays: currentDay };
};

/**
 * STRATEGY 2: FAST ROUTE
 * Visits nearest High/Medium nodes to minimize travel time
 */
const generateFastRoute = (start, nodes, maxFuel, maxDays, maxStorage) => {
    let currentPos = start;
    let path = [start];
    let visited = new Set();
    let totalDist = 0;
    let totalCatch = 0;
    let currentDay = 0;
    let routeZones = [];

    const AVG_CATCH = 150; 
    const availableNodes = nodes.filter(n => 
        (n.fishDensity === 'High' || n.fishDensity === 'Medium') && !n.isRestricted
    );

    const storageLimitStops = Math.floor(maxStorage / AVG_CATCH);
    const stopLimit = Math.min(maxDays, storageLimitStops);

    while (currentDay < stopLimit) {
        let bestTarget = null;
        let bestDist = Infinity;

        const targets = availableNodes.filter(n => !visited.has(n.id));
        for (let target of targets) {
            const d = getDistanceKm(currentPos[0], currentPos[1], target.lat, target.lng);
            const dReturn = getDistanceKm(target.lat, target.lng, start[0], start[1]);
            
            if (totalDist + d + dReturn <= maxFuel) {
                if (d < bestDist) {
                    bestDist = d;
                    bestTarget = target;
                }
            }
        }

        if (!bestTarget) break; 
        
        visited.add(bestTarget.id);
        path.push([bestTarget.lat, bestTarget.lng]);
        routeZones.push(bestTarget);
        totalDist += bestDist;
        totalCatch += (bestTarget.fishDensity === 'High' ? 200 : 100);
        currentPos = [bestTarget.lat, bestTarget.lng];
        currentDay++;
    }

    const distToHarbor = getDistanceKm(currentPos[0], currentPos[1], start[0], start[1]);
    path.push(start);
    totalDist += distToHarbor;

    return { path, totalDist, totalCatch, routeZones, durationDays: currentDay };
};

/**
 * STRATEGY 3: FUEL EFFICIENT
 * Fewer stops. Minimizes DISTANCE even if extra fuel is available.
 */
const generateFuelEfficientRoute = (start, nodes, maxFuel, maxDays, maxStorage) => {
    let currentPos = start;
    let path = [start];
    let visited = new Set();
    let totalDist = 0;
    let totalCatch = 0;
    let currentDay = 0;
    let routeZones = [];

    const AVG_CATCH = 150;
    const availableNodes = nodes.filter(n => 
        (n.fishDensity === 'High' || n.fishDensity === 'Medium') && !n.isRestricted
    );

    // Efficient route is strictly limited by days or storage, with 60% stop ratio
    const storageLimitStops = Math.floor(maxStorage / AVG_CATCH);
    const stopLimit = Math.min(Math.ceil(maxDays * 0.6), storageLimitStops);

    while (currentDay < stopLimit) {
        let bestTarget = null;
        let bestDist = Infinity;

        const targets = availableNodes.filter(n => !visited.has(n.id));
        for (let target of targets) {
            const d = getDistanceKm(currentPos[0], currentPos[1], target.lat, target.lng);
            const dReturn = getDistanceKm(target.lat, target.lng, start[0], start[1]);
            
            if (totalDist + d + dReturn <= maxFuel) {
                if (d < bestDist) {
                    bestDist = d;
                    bestTarget = target;
                }
            }
        }

        if (!bestTarget) break; 
        
        visited.add(bestTarget.id);
        path.push([bestTarget.lat, bestTarget.lng]);
        routeZones.push(bestTarget);
        totalDist += bestDist;
        totalCatch += (bestTarget.fishDensity === 'High' ? 200 : 100);
        currentPos = [bestTarget.lat, bestTarget.lng];
        currentDay++;
    }

    const distToHarbor = getDistanceKm(currentPos[0], currentPos[1], start[0], start[1]);
    path.push(start);
    totalDist += distToHarbor;

    return { path, totalDist, totalCatch, routeZones, durationDays: currentDay };
};

// POST /api/routes
app.post('/api/routes', async (req, res) => {
  try {
      const { startCoords, fuel, storage, days, state } = req.body;
      const parsedDays = parseInt(days) || 3;
      const parsedFuel = parseInt(fuel) || 1000;
      const parsedStorage = parseInt(storage) || 500;

      const eastCoastStates = ['Tamil Nadu', 'Andhra Pradesh', 'Odisha', 'West Bengal'];
      const userCoast = eastCoastStates.includes(state) ? 'East' : 'West';
      
      let allZones = await generateZones();
      let availableZones = allZones.filter(z => !z.isRestricted && z.coast === userCoast);
      
      const routes = [
        { name: "Eco Route", strategy: "Eco", func: generateEcoRoute },
        { name: "Fast Route", strategy: "Fast", func: generateFastRoute },
        { name: "Fuel Efficient", strategy: "Efficient", func: generateFuelEfficientRoute }
      ];

      const data = routes.map(r => {
          const result = r.func(startCoords, availableZones, parsedFuel, parsedDays, parsedStorage);
          return {
            id: r.name.toLowerCase().replace(/\s+/g, '-'),
            name: r.name,
            path: result.path,
            zonesVisited: result.routeZones,
            totalDistance: Math.round(result.totalDist),
            fuelNeeded: Math.round(result.totalDist), 
            expectedCatch: Math.round(Math.min(result.totalCatch, parsedStorage)),
            sustainabilityScore: r.strategy === 'Eco' ? 95 : (r.strategy === 'Fast' ? 65 : 85),
            durationDays: result.durationDays || 1,
            warning: result.totalDist > parsedFuel ? "Critically low fuel!" : (result.totalCatch >= parsedStorage ? "Storage Full!" : null)
          };
      });

      res.json({ success: true, data });
  } catch (e) {
      console.error(e);
      res.status(500).json({ success: false });
  }
});

app.listen(PORT, () => {
    console.log(`Smart Fishing Backend UP (STRATEGY VARIATION ENABLED) on port ${PORT}`);
});
