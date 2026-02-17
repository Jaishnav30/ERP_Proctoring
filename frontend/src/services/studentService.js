import api from './api';

const studentService = {
    getAllStudents: async () => {
        const response = await api.get('/students');
        return response.data;
    },

    getMyProfile: async () => {
        const response = await api.get('/students/my-profile');
        return response.data;
    },

    getStudentsByDepartment: async (departmentId) => {
        const response = await api.get(`/students/department/${departmentId}`);
        return response.data;
    },

    getStudentsByStatus: async (status) => {
        const response = await api.get(`/students/status/${status}`);
        return response.data;
    },

    getStudentById: async (id) => {
        const response = await api.get(`/students/${id}`);
        return response.data;
    },

    getStudentByRollNumber: async (rollNumber) => {
        const response = await api.get(`/students/roll/${rollNumber}`);
        return response.data;
    },

    createStudent: async (data) => {
        const response = await api.post('/students', data);
        return response.data;
    },

    updateStudent: async (id, data) => {
        const response = await api.put(`/students/${id}`, data);
        return response.data;
    },

    deleteStudent: async (id) => {
        const response = await api.delete(`/students/${id}`);
        return response.data;
    },
};

export default studentService;
