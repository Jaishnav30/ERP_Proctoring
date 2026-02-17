import api from './api';

const semesterService = {
    getAllSemesters: () => api.get('/semesters'),
    getSemesterById: (id) => api.get(`/semesters/${id}`),
    createSemester: (data) => api.post('/semesters', data),
    updateSemester: (id, data) => api.put(`/semesters/${id}`, data),
    deleteSemester: (id) => api.delete(`/semesters/${id}`),
};

export default semesterService;
