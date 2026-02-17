import api from './api';

const academicRecordService = {
    getAcademicRecords: async (studentId) => {
        const response = await api.get(`/students/${studentId}/academic-records`);
        return response.data;
    },

    createOrUpdateAcademicRecord: async (studentId, data) => {
        const response = await api.post(`/students/${studentId}/academic-records`, data);
        return response.data;
    },

    deleteAcademicRecord: async (recordId) => {
        const response = await api.delete(`/students/0/academic-records/${recordId}`);
        return response.data;
    },
};

export default academicRecordService;
