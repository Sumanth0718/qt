import React from 'react';
import { Target, Fuel, Package, Clock, MapPin } from 'lucide-react';

const STATE_COORDS = {
    "Gujarat": [21.0, 70.0],
    "Maharashtra": [18.9220, 72.8347],
    "Goa": [15.4909, 73.8278],
    "Karnataka": [12.9141, 74.8560],
    "Kerala": [9.9312, 76.2673],
    "Tamil Nadu": [13.0827, 80.2707],
    "Andhra Pradesh": [17.6868, 83.2185],
    "Odisha": [19.8134, 85.8312],
    "West Bengal": [21.6266, 88.0062]
};

export default function SidebarForm({ inputParams, setInputParams, onPlanTrip }) {
    
    const handleChange = (e) => {
        const { name, value } = e.target;
        setInputParams(prev => {
            const parsedValue = (name === 'fuel' || name === 'storage' || name === 'days') 
                ? parseInt(value) || 0 
                : value;
            const next = { ...prev, [name]: parsedValue };
            if (name === 'state') next.startCoords = STATE_COORDS[value];
            return next;
        });
    };

    return (
        <div className="flex flex-col gap-4">
            <h2 className="text-lg font-semibold text-slate-200 border-b border-slate-700 pb-2">Trip Parameters</h2>
            
            <div className="flex flex-col gap-3">
                <div className="relative">
                    <label className="text-xs text-slate-400 mb-1 block">Starting State</label>
                    <div className="relative flex items-center">
                        <MapPin size={16} className="absolute left-3 text-slate-400" />
                        <select 
                            name="state"
                            value={inputParams.state}
                            onChange={handleChange}
                            className="glass-input pl-10 appearance-none"
                        >
                            <option value="Gujarat">Gujarat</option>
                            <option value="Maharashtra">Maharashtra</option>
                            <option value="Goa">Goa</option>
                            <option value="Karnataka">Karnataka</option>
                            <option value="Kerala">Kerala</option>
                            <option value="Tamil Nadu">Tamil Nadu</option>
                            <option value="Andhra Pradesh">Andhra Pradesh</option>
                            <option value="Odisha">Odisha</option>
                            <option value="West Bengal">West Bengal</option>
                        </select>
                    </div>
                </div>

                <div className="relative">
                    <label className="text-xs text-slate-400 mb-1 block">Fuel Capacity (Liters)</label>
                    <div className="relative flex items-center">
                        <Fuel size={16} className="absolute left-3 text-blue-400" />
                        <input 
                            type="number" 
                            name="fuel"
                            value={inputParams.fuel}
                            onChange={handleChange}
                            className="glass-input pl-10"
                        />
                    </div>
                </div>

                <div className="relative">
                    <label className="text-xs text-slate-400 mb-1 block">Storage Capacity (kg)</label>
                    <div className="relative flex items-center">
                        <Package size={16} className="absolute left-3 text-emerald-400" />
                        <input 
                            type="number" 
                            name="storage"
                            value={inputParams.storage}
                            onChange={handleChange}
                            className="glass-input pl-10"
                        />
                    </div>
                </div>

                <div className="relative">
                    <label className="text-xs text-slate-400 mb-1 block">Duration (Days)</label>
                    <div className="relative flex items-center">
                        <Clock size={16} className="absolute left-3 text-rose-400" />
                        <input 
                            type="number" 
                            name="days"
                            value={inputParams.days}
                            onChange={handleChange}
                            className="glass-input pl-10"
                        />
                    </div>
                </div>
            </div>

            <button 
                onClick={onPlanTrip}
                className="glass-button flex items-center justify-center gap-2 mt-2"
            >
                <Target size={18} />
                Generate Optimized Routes
            </button>
        </div>
    );
}
