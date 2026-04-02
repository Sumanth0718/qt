import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Polygon, Polyline, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { divIcon } from 'leaflet';

// Map component bounding box focusing on India
const INDIA_BOUNDS = [
    [5.0, 65.0],  // South-West
    [25.0, 90.0]  // North-East
];

// Helper to center map
function AutoFitBoundaries({ activeRoute }) {
    const map = useMap();
    useEffect(() => {
        if (activeRoute && activeRoute.path.length > 0) {
            map.fitBounds(activeRoute.path, { padding: [50, 50] });
        }
    }, [activeRoute, map]);
    return null;
}

export default function MapPanel({ zones, activeRoute, inputParams, tripState }) {
    
    // Custom Boat Icon
    const boatIcon = divIcon({
        className: 'custom-boat-icon border-none bg-transparent',
        html: `<div class="bg-slate-900/80 p-1.5 rounded-full border border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.6)] backdrop-blur-sm flex items-center justify-center">
                 <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                   <path d="M22 18v-2a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v2"/>
                   <path d="M22 21c-1-1-2-1-3-1s-2 1-3 1-2-1-3-1-2 1-3 1-2-1-3-1-2 1-3 1-2-1-3-1"/>
                   <path d="M12 2v14"/><path d="M12 2 4 14h8"/>
                 </svg>
               </div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16]
    });

    // Custom Start Point Icon
    const startIcon = divIcon({
        className: 'custom-start-icon',
        html: `<div class="bg-indigo-600 rounded-full w-5 h-5 shadow-[0_0_15px_rgba(79,70,229,0.8)] border-2 border-white flex items-center justify-center"><div class="w-1.5 h-1.5 bg-white rounded-full"></div></div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10]
    });

    // Waypoint Marker Icon
    const createWaypointIcon = (index) => divIcon({
        className: 'custom-waypoint-icon',
        html: `<div class="bg-blue-500 text-white rounded-full w-6 h-6 border-2 border-white flex items-center justify-center text-[10px] font-bold shadow-lg">${index}</div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
    });

    // Calculate Boat Position
    let boatPosition = null;
    if (activeRoute && activeRoute.path && activeRoute.path.length > 0) {
        if (tripState && (tripState.isSimulating || tripState.fuelUsage > 0)) {
            const progress = Math.min((tripState.fuelUsage / activeRoute.fuelNeeded) || 0, 1);
            
            const pathLengths = [];
            let totalLen = 0;
            for (let i = 0; i < activeRoute.path.length - 1; i++) {
                const [lat1, lng1] = activeRoute.path[i];
                const [lat2, lng2] = activeRoute.path[i+1];
                const len = Math.sqrt(Math.pow(lat1-lat2, 2) + Math.pow(lng1-lng2, 2));
                pathLengths.push(len);
                totalLen += len;
            }
            
            const targetLen = progress * totalLen;
            let currentLen = 0;
            let segmentIdx = 0;
            let segmentProgress = 0;
            
            for (let i = 0; i < pathLengths.length; i++) {
                if (currentLen + pathLengths[i] >= targetLen) {
                    segmentIdx = i;
                    segmentProgress = pathLengths[i] === 0 ? 0 : (targetLen - currentLen) / pathLengths[i];
                    break;
                }
                currentLen += pathLengths[i];
            }
            
            if (targetLen >= totalLen || progress === 1) {
                boatPosition = activeRoute.path[activeRoute.path.length - 1];
            } else {
                const [lat1, lng1] = activeRoute.path[segmentIdx];
                const [lat2, lng2] = activeRoute.path[segmentIdx + 1];
                boatPosition = [
                    lat1 + (lat2 - lat1) * segmentProgress,
                    lng1 + (lng2 - lng1) * segmentProgress
                ];
            }
        }
    }

    const visitedZoneIds = new Set(activeRoute?.zonesVisited?.map(z => z.id) || []);

    return (
        <div className="w-full h-full bg-slate-800">
            <MapContainer 
                center={inputParams.startCoords} 
                zoom={5} 
                className="w-full h-full"
                maxBounds={INDIA_BOUNDS}
                minZoom={5}
                maxZoom={12}
                zoomControl={false}
            >
                <TileLayer
                    url="https://{s}.basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}{r}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                />
                
                {/* Dynamically frame route */}
                <AutoFitBoundaries activeRoute={activeRoute} />

                {/* Draw Fishing Zones */}
                {zones.map((zone) => {
                    const isVisited = visitedZoneIds.has(zone.id);
                    let fillColor = '#22c55e'; // default green (eco)
                    if (zone.isRestricted) fillColor = '#ef4444'; // red
                    else if (zone.fishDensity === 'Medium') fillColor = '#eab308'; // yellow
                    else if (zone.fishDensity === 'Low') fillColor = '#f97316'; // orange

                    return (
                        <Polygon 
                            key={zone.id}
                            positions={zone.polygon}
                            pathOptions={{ 
                                fillColor: fillColor, 
                                fillOpacity: isVisited ? 0.6 : 0.2,
                                color: isVisited ? '#ffffff' : fillColor,
                                weight: isVisited ? 3 : 1,
                                dashArray: isVisited ? '0' : '5, 5'
                            }}
                        >
                            <Popup className="glass-popup">
                                <div className="text-slate-800 font-sans p-1">
                                    <h4 className="font-bold text-sm mb-1">{zone.name}</h4>
                                    <p className="text-xs">Density: <b className={`${zone.fishDensity === 'High' ? 'text-emerald-600' : zone.fishDensity === 'Medium' ? 'text-yellow-600' : 'text-rose-600'}`}>{zone.fishDensity}</b></p>
                                    <p className="text-xs">Sea Surface Temp: <b>{zone.temperature}°C</b></p>
                                    <p className="text-xs">Current Wind: <b>{zone.windspeed} km/h</b></p>
                                    <p className="text-xs border-t mt-1 pt-1">Condition: <b>{zone.isRestricted ? "Restricted Area" : "Safe for Navigation"}</b></p>
                                    {isVisited && <p className="text-xs text-blue-600 font-bold mt-1">✓ Scheduled Waypoint</p>}
                                </div>
                            </Popup>
                        </Polygon>
                    );
                })}

                {/* Draw Optimal Route if present */}
                {activeRoute && (
                    <Polyline 
                        positions={activeRoute.path}
                        pathOptions={{ color: '#60a5fa', weight: 5, lineJoin: 'round', opacity: 0.8 }}
                    />
                )}
                
                {/* Visual Waypoint Markers */}
                {activeRoute?.zonesVisited?.map((zone, idx) => (
                    <Marker 
                        key={`waypoint-${zone.id}`}
                        position={[zone.lat, zone.lng]} 
                        icon={createWaypointIcon(idx + 1)}
                    >
                        <Popup>Stop {idx + 1}: {zone.name}</Popup>
                    </Marker>
                ))}

                {/* Start Node */}
                {activeRoute && (
                     <Marker position={activeRoute.path[0]} icon={startIcon}>
                         <Popup>Harbor: Starting Location</Popup>
                     </Marker>
                )}

                {/* Boat Node */}
                {boatPosition && (
                    <Marker position={boatPosition} icon={boatIcon}>
                        <Popup>Vessel Progress</Popup>
                    </Marker>
                )}
            </MapContainer>

            {/* Global Map Styles Fixes for our dark theme */}
            <style>{`
                .leaflet-popup-content-wrapper {
                    background: rgba(255, 255, 255, 0.95);
                    border-radius: 8px;
                    box-shadow: 0 4px 15px rgba(0,0,0,0.3);
                }
                .leaflet-popup-tip {
                    background: rgba(255, 255, 255, 0.95);
                }
            `}</style>
        </div>
    );
}
