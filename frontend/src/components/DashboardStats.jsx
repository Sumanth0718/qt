import React from 'react';
import { Fuel, Package, TrendingUp, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function DashboardStats({ activeRoute, tripState }) {
    
    // Derived states
    const fuelPct = Math.min((tripState.fuelUsage / activeRoute.fuelNeeded) * 100, 100) || 0;
    const storagePct = Math.min((tripState.storageUsage / activeRoute.expectedCatch) * 100, 100) || 0;

    return (
        <div className="flex flex-col gap-4 mt-auto border-t border-slate-700 pt-4">
            <div className="flex justify-between items-end">
                <h2 className="text-lg font-semibold text-slate-200">Trip Dashboard</h2>
                {tripState.isSimulating && (
                    <span className="flex h-3 w-3 relative mb-1.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                    </span>
                )}
            </div>

            <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-800/60 rounded-xl p-3 border border-slate-700 flex flex-col items-center">
                    <Fuel size={20} className="text-blue-400 mb-2" />
                    <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-300">
                        {Math.round(tripState.fuelUsage)}L
                    </span>
                    <span className="text-xs text-slate-400 mt-1">/{Math.round(activeRoute.fuelNeeded)}L Fuel</span>
                </div>
                
                <div className="bg-slate-800/60 rounded-xl p-3 border border-slate-700 flex flex-col items-center">
                    <Package size={20} className="text-emerald-400 mb-2"/>
                    <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-teal-300">
                        {Math.round(tripState.storageUsage)}kg
                    </span>
                    <span className="text-xs text-slate-400 mt-1">/{Math.round(activeRoute.expectedCatch)}kg Catch</span>
                </div>
            </div>

            <div className="bg-slate-800/40 rounded-xl p-3 border border-slate-700/50">
                <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">Sustainability Score</span>
                    <span className="text-emerald-400 font-bold">{Math.round(tripState.sustainabilityScore)}/100</span>
                </div>
                <div className="w-full bg-slate-900 rounded-full h-2">
                    <motion.div 
                        className="bg-gradient-to-r from-rose-500 via-yellow-400 to-emerald-500 h-2 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${tripState.sustainabilityScore}%` }}
                        transition={{ duration: 0.5 }}
                    />
                </div>
            </div>

            <AnimatePresence>
                {activeRoute.warning && !tripState.isSimulating && (
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-start gap-3 mt-2"
                    >
                        <AlertTriangle className="text-rose-400 shrink-0" size={18} />
                        <p className="text-xs text-rose-300">{activeRoute.warning}</p>
                    </motion.div>
                )}

                {tripState.sustainabilityScore > 80 && !tripState.isSimulating && (
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-start gap-3 mt-2"
                    >
                        <CheckCircle2 className="text-emerald-400 shrink-0" size={18} />
                        <p className="text-xs text-emerald-300">Highly sustainable route selected. Great job protecting marine resources!</p>
                    </motion.div>
                )}
            </AnimatePresence>

        </div>
    );
}
