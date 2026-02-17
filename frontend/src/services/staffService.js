import api from './api';

const staffService = {
    getAllStaff: async () => {
        const response = await api.get('/staff');
        return response.data;
    },

    getStaffById: async (id) => {
        const response = await api.get(`/staff/${id}`);
        return response.data;
    },

    getStaffByEmployeeCode: async (employeeCode) => {
        const response = await api.get(`/staff/employee-code/${employeeCode}`);
        return response.data;
    },

    getStaffByDepartment: async (departmentId) => {
        const response = await api.get(`/staff/department/${departmentId}`);
        return response.data;
    },

    getStaffByStatus: async (status) => {
        const response = await api.get(`/staff/status/${status}`);
        return response.data;
    },

    getStaffByType: async (staffType) => {
        const response = await api.get(`/staff/type/${staffType}`);
        return response.data;
    },

    createStaff: async (data) => {
        const response = await api.post('/staff', data);
        return response.data;
    },

    updateStaff: async (id, data) => {
        const response = await api.put(`/staff/${id}`, data);
        return response.data;
    },

    deleteStaff: async (id) => {
        const response = await api.delete(`/staff/${id}`);
        return response.data;
    },
};

export default staffService;
