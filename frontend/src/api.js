import axios from 'axios';

const API_BASE = 'http://localhost:3001/api';

export const fetchZones = async () => {
    try {
        const { data } = await axios.get(`${API_BASE}/zones`);
        return data.data;
    } catch (e) {
        console.error('Failed to fetch zones. Using fallback.', e);
        // Fallback or empty if needed
        return null;
    }
};

export const generateRoutes = async (params) => {
    try {
        const { data } = await axios.post(`${API_BASE}/routes`, params);
        return data.data;
    } catch (e) {
        console.error('Failed to calculate routes. Check backend.', e);
        return [];
    }
};
