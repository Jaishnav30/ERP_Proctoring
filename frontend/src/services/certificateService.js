import api from './api';

const certificateService = {
    generateCertificate: async (data) => {
        const response = await api.post('/certificates/generate', data);
        return response.data;
    },

    getStudentCertificates: async (studentId) => {
        const response = await api.get(`/certificates/student/${studentId}`);
        return response.data;
    },

    downloadCertificate: async (certificateId) => {
        const response = await api.get(`/certificates/${certificateId}/download`, {
            responseType: 'blob',
        });
        return response.data;
    },
};

export default certificateService;
