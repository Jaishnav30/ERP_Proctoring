import api from './api';

const academicYearService = {
    getAllAcademicYears: () => api.get('/academic-years'),
    getAcademicYearById: (id) => api.get(`/academic-years/${id}`),
    createAcademicYear: (data) => api.post('/academic-years', data),
    updateAcademicYear: (id, data) => api.put(`/academic-years/${id}`, data),
    deleteAcademicYear: (id) => api.delete(`/academic-years/${id}`),
};

export default academicYearService;
