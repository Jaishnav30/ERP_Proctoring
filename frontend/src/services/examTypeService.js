import api from './api';

const examTypeService = {
    getAllExamTypes: () => api.get('/exam-types'),
    getExamTypeById: (id) => api.get(`/exam-types/${id}`),
    createExamType: (data) => api.post('/exam-types', data),
    updateExamType: (id, data) => api.put(`/exam-types/${id}`, data),
    deleteExamType: (id) => api.delete(`/exam-types/${id}`),
};

export default examTypeService;
