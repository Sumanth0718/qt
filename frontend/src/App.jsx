import React, { useState, useEffect } from 'react';
import SidebarForm from './components/SidebarForm';
import DashboardStats from './components/DashboardStats';
import MapPanel from './components/MapPanel';
import SimulationControls from './components/SimulationControls';
import { generateRoutes, fetchZones } from './api';

function App() {
  const [zones, setZones] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [activeRoute, setActiveRoute] = useState(null);
  const [tripState, setTripState] = useState({
    fuelUsage: 0,
    storageUsage: 0,
    sustainabilityScore: 100,
    isSimulating: false,
    currentDay: 0,
  });

  const [inputParams, setInputParams] = useState({
    startCoords: [18.9220, 72.8347], // Default: Mumbai
    fuel: 1000,
    storage: 500,
    days: 3,
    state: 'Maharashtra',
  });

  // Fetch zones on mount
  useEffect(() => {
    fetchZones().then(data => {
      if (data) setZones(data);
    });
  }, []);

  const handlePlanTrip = async () => {
    const routeOptions = await generateRoutes(inputParams);
    if (routeOptions && routeOptions.length > 0) {
      setRoutes(routeOptions);
      setActiveRoute(routeOptions[0]); // Default select Eco Route
    }
  };

  return (
    <div className="flex h-screen w-full bg-slate-900 text-slate-100 overflow-hidden relative">
      {/* Sidebar Panel */}
      <div className="w-96 flex flex-col z-20 h-full drop-shadow-2xl">
        <div className="glass-panel h-full flex flex-col p-6 m-4 gap-6 overflow-y-auto">
          <div>
            <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400 tracking-tight mb-1">
              Smart Fishing
            </h1>
            <p className="text-slate-400 text-sm">Trip Planner & Optimizer</p>
          </div>
          
          <SidebarForm 
            inputParams={inputParams} 
            setInputParams={setInputParams} 
            onPlanTrip={handlePlanTrip} 
          />

          {routes.length > 0 && (
            <div className="flex flex-col gap-3">
              <h3 className="text-sm font-semibold text-slate-300">Route Options</h3>
              {routes.map(r => (
                <button
                  key={r.id}
                  onClick={() => setActiveRoute(r)}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    activeRoute?.id === r.id 
                      ? 'bg-blue-600/20 border-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.2)]' 
                      : 'bg-slate-800/50 border-slate-700 hover:border-slate-500'
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-medium text-slate-100">{r.name}</span>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      r.sustainabilityScore > 80 ? 'bg-emerald-500/20 text-emerald-400' :
                      r.sustainabilityScore > 60 ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-rose-500/20 text-rose-400'
                    }`}>
                      {r.sustainabilityScore} Eco
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 flex justify-between">
                    <span>{r.durationDays} Days</span>
                    <span>{r.totalDistance} km</span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {activeRoute && <DashboardStats activeRoute={activeRoute} tripState={tripState} />}
          
        </div>
      </div>

      {/* Main Map View */}
      <div className="flex-1 relative z-10 w-full h-full">
        <MapPanel zones={zones} activeRoute={activeRoute} inputParams={inputParams} tripState={tripState} />
        
        {/* Simulation Controls Overlay */}
        {activeRoute && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-[1000]">
             <SimulationControls activeRoute={activeRoute} setTripState={setTripState} tripState={tripState} />
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
