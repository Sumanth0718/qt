import React, { useRef } from 'react';
import { Play, Square, FastForward } from 'lucide-react';
import { motion } from 'framer-motion';

export default function SimulationControls({ activeRoute, setTripState, tripState }) {

    const intervalRef = useRef(null);

    const startSimulation = () => {
        if (tripState.isSimulating) return;

        // Reset state before starting
        setTripState({
            fuelUsage: 0,
            storageUsage: 0,
            sustainabilityScore: 100, // Starts high, logic could degrade it
            currentDay: 1,
            isSimulating: true
        });

        const totalSteps = activeRoute.durationDays * 10; 
        const fuelStep = activeRoute.fuelNeeded / totalSteps;
        const storageStep = activeRoute.expectedCatch / totalSteps;
        let step = 0;

        intervalRef.current = setInterval(() => {
            step++;
            if (step > totalSteps) {
                stopSimulation();
                return;
            }

            setTripState(prev => {
                // Determine day progress
                const currentDay = Math.ceil((step / totalSteps) * activeRoute.durationDays);
                
                return {
                    ...prev,
                    fuelUsage: prev.fuelUsage + fuelStep,
                    storageUsage: prev.storageUsage + storageStep,
                    sustainabilityScore: activeRoute.sustainabilityScore, // animate it if needed
                    currentDay
                };
            });
        }, 300); // 300ms per simulated tick
    };

    const stopSimulation = () => {
        clearInterval(intervalRef.current);
        setTripState(prev => ({ ...prev, isSimulating: false }));
    };

    const skipSimulation = () => {
        stopSimulation();
        // Jump to final state
        setTripState({
            fuelUsage: activeRoute.fuelNeeded,
            storageUsage: activeRoute.expectedCatch,
            sustainabilityScore: activeRoute.sustainabilityScore,
            currentDay: activeRoute.durationDays,
            isSimulating: false
        });
    };

    return (
        <motion.div 
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="bg-slate-900/80 backdrop-blur-xl border border-slate-700/50 p-4 rounded-2xl shadow-[0_0_30px_rgba(0,0,0,0.5)] flex items-center gap-6"
        >
            <div className="flex flex-col">
                <h3 className="text-slate-200 text-sm font-semibold truncate w-48">{activeRoute.name}</h3>
                <span className="text-slate-400 text-xs">Day {tripState.currentDay || 0} of {activeRoute.durationDays}</span>
            </div>

            <div className="flex items-center gap-2 border-l border-slate-700 pl-6">
                {!tripState.isSimulating ? (
                    <button 
                        onClick={startSimulation}
                        className="bg-emerald-500 hover:bg-emerald-400 text-slate-900 p-2.5 rounded-full transition-colors"
                        title="Simulate Trip"
                    >
                        <Play size={20} fill="currentColor" />
                    </button>
                ) : (
                    <button 
                        onClick={stopSimulation}
                        className="bg-rose-500 hover:bg-rose-400 text-slate-900 p-2.5 rounded-full transition-colors"
                        title="Stop Simulation"
                    >
                        <Square size={20} fill="currentColor" />
                    </button>
                )}

                <button 
                    onClick={skipSimulation}
                    className="bg-slate-700 hover:bg-slate-600 text-slate-200 p-2.5 rounded-full transition-colors"
                    title="Skip to End"
                >
                    <FastForward size={20} />
                </button>
            </div>
            
        </motion.div>
    );
}
