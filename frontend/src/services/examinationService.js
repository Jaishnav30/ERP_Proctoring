import api from './api';

const examinationService = {
    getAllExaminations: () => api.get('/examinations'),

    getExaminationById: (id) => api.get(`/examinations/${id}`),

    getExaminationsByStatus: (status) => api.get(`/examinations/status/${status}`),

    getExaminationsByDepartment: (departmentId) => api.get(`/examinations/department/${departmentId}`),

    createExamination: (data) => api.post('/examinations', data),

    updateExamination: (id, data) => api.put(`/examinations/${id}`, data),

    deleteExamination: (id) => api.delete(`/examinations/${id}`),

    freezeExamination: (id) => api.post(`/examinations/${id}/freeze`),

    publishResults: (id) => api.post(`/examinations/${id}/publish`),

    // Marks operations
    getMarksByExamSubject: (examSubjectId) => api.get(`/marks/exam-subject/${examSubjectId}`),

    getMarksByStudent: (studentId) => api.get(`/marks/student/${studentId}`),

    getMarksByExaminationAndStudent: (examinationId, studentId) =>
        api.get(`/marks/examination/${examinationId}/student/${studentId}`),

    enterMarks: (data) => api.post('/marks', data),

    enterBulkMarks: (dataArray) => api.post('/marks/bulk', dataArray),

    deleteMarks: (id) => api.delete(`/marks/${id}`),

    // Approval operations
    getApprovalsByExamSubject: (examSubjectId) => api.get(`/marks-approval/exam-subject/${examSubjectId}`),

    getPendingApprovals: () => api.get('/marks-approval/pending'),

    getApprovalsByApprover: (approverId) => api.get(`/marks-approval/approver/${approverId}`),

    submitForApproval: (examSubjectId, approvalLevel) =>
        api.post(`/marks-approval/submit/${examSubjectId}/${approvalLevel}`),

    processApproval: (id, data) => api.put(`/marks-approval/${id}`, data),

    // Revaluation operations
    getAllRevaluationRequests: () => api.get('/revaluation'),

    getRevaluationRequestsByStudent: (studentId) => api.get(`/revaluation/student/${studentId}`),

    getRevaluationRequestsByStatus: (status) => api.get(`/revaluation/status/${status}`),

    createRevaluationRequest: (data) => api.post('/revaluation', data),

    approveRevaluationRequest: (id, comments) => api.post(`/revaluation/${id}/approve`, comments),

    rejectRevaluationRequest: (id, comments) => api.post(`/revaluation/${id}/reject`, comments),

    completeRevaluation: (id, revisedMarks) => api.post(`/revaluation/${id}/complete`, revisedMarks),
};

export default examinationService;
