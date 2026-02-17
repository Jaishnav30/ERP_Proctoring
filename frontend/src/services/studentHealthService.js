import api from './api';

const studentHealthService = {
    getHealthRecord: async (studentId) => {
        const response = await api.get(`/students/${studentId}/health-record`);
        return response.data;
    },

    createOrUpdateHealthRecord: async (studentId, data) => {
        const response = await api.post(`/students/${studentId}/health-record`, data);
        return response.data;
    },
};

export default studentHealthService;
