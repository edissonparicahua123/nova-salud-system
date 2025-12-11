import api from './api';

const dashboardService = {
    getStats: async () => {
        const response = await api.get('/dashboard/stats');
        return response.data;
    },

    getSalesChart: async (range) => {
        const response = await api.get('/dashboard/chart', { params: { range } });
        return response.data;
    }
};

export default dashboardService;
