import React, { useState, useEffect } from 'react';
import {
    Container,
    Typography,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Chip,
    Box,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Card,
    CardContent,
    Grid,
    Tabs,
    Tab,
} from '@mui/material';
import {
    Add as AddIcon,
    CheckCircle as ApproveIcon,
    Cancel as RejectIcon,
    Done as CompleteIcon,
} from '@mui/icons-material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import examinationService from '../services/examinationService';

const RevaluationRequests = () => {
    const [tabValue, setTabValue] = useState(0);
    const [requests, setRequests] = useState([]);
    const [myRequests, setMyRequests] = useState([]);
    const [openDialog, setOpenDialog] = useState(false);
    const [openActionDialog, setOpenActionDialog] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [actionType, setActionType] = useState('');
    const [stats, setStats] = useState({
        pending: 0,
        approved: 0,
        rejected: 0,
        completed: 0,
    });

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        try {
            const user = JSON.parse(localStorage.getItem('user') || '{}');

            if (user.role === 'STUDENT') {
                const response = await examinationService.getRevaluationRequestsByStudent(user.id);
                setMyRequests(response.data);
            } else {
                const [allReqs, myReqs] = await Promise.all([
                    examinationService.getAllRevaluationRequests(),
                    examinationService.getRevaluationRequestsByStudent(user.id),
                ]);
                setRequests(allReqs.data);
                setMyRequests(myReqs.data);

                // Calculate stats
                const pending = allReqs.data.filter(r => r.status === 'PENDING').length;
                const approved = allReqs.data.filter(r => r.status === 'APPROVED').length;
                const rejected = allReqs.data.filter(r => r.status === 'REJECTED').length;
                const completed = allReqs.data.filter(r => r.status === 'COMPLETED').length;
                setStats({ pending, approved, rejected, completed });
            }
        } catch (error) {
            toast.error('Failed to fetch revaluation requests');
        }
    };

    const formik = useFormik({
        initialValues: {
            studentMarkId: '',
            reason: '',
        },
        validationSchema: Yup.object({
            studentMarkId: Yup.number().required('Student mark is required'),
            reason: Yup.string().required('Reason is required').min(20, 'Reason must be at least 20 characters'),
        }),
        onSubmit: async (values, { resetForm }) => {
            try {
                await examinationService.createRevaluationRequest(values);
                toast.success('Revaluation request submitted successfully');
                setOpenDialog(false);
                resetForm();
                fetchRequests();
            } catch (error) {
                toast.error(error.response?.data?.message || 'Failed to submit request');
            }
        },
    });

    const handleOpenActionDialog = (request, action) => {
        setSelectedRequest(request);
        setActionType(action);
        setOpenActionDialog(true);
    };

    const handleProcessRequest = async () => {
        try {
            switch (actionType) {
                case 'approve':
                    await examinationService.approveRevaluationRequest(selectedRequest.id);
                    toast.success('Request approved successfully');
                    break;
                case 'reject':
                    await examinationService.rejectRevaluationRequest(selectedRequest.id);
                    toast.success('Request rejected successfully');
                    break;
                case 'complete':
                    // In a real app, you'd have a form to enter revised marks
                    await examinationService.completeRevaluation(selectedRequest.id);
                    toast.success('Revaluation completed successfully');
                    break;
                default:
                    break;
            }
            setOpenActionDialog(false);
            fetchRequests();
        } catch (error) {
            toast.error('Failed to process request');
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'PENDING': return 'warning';
            case 'APPROVED': return 'info';
            case 'REJECTED': return 'error';
            case 'COMPLETED': return 'success';
            default: return 'default';
        }
    };

    const isAdmin = () => {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        return user.role === 'ADMIN' || user.role === 'EXAM_CELL';
    };

    const isStudent = () => {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        return user.role === 'STUDENT';
    };

    const renderRequestsTable = (data, showActions = false) => (
        <TableContainer
            component={Paper}
            elevation={0}
            sx={{
                borderRadius: 3,
                border: '1px solid',
                borderColor: 'divider',
            }}
        >
            <Table>
                <TableHead sx={{ bgcolor: 'grey.50' }}>
                    <TableRow>
                        <TableCell sx={{ fontWeight: 600 }}>Student</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Examination</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Subject</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Original Marks</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Revised Marks</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Request Date</TableCell>
                        {showActions && <TableCell align="right" sx={{ fontWeight: 600 }}>Actions</TableCell>}
                    </TableRow>
                </TableHead>
                <TableBody>
                    {data.map((request) => (
                        <TableRow
                            key={request.id}
                            sx={{
                                '&:hover': { bgcolor: 'action.hover' },
                                transition: 'background-color 0.2s',
                            }}
                        >
                            <TableCell>
                                <Typography variant="body2" fontWeight={600}>
                                    {request.student?.firstName} {request.student?.lastName}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                    {request.student?.rollNumber}
                                </Typography>
                            </TableCell>
                            <TableCell>
                                {request.studentMark?.examSubject?.examination?.examName}
                            </TableCell>
                            <TableCell>
                                {request.studentMark?.examSubject?.subject?.name}
                            </TableCell>
                            <TableCell>
                                <Chip
                                    label={request.originalMarks || 0}
                                    size="small"
                                    variant="outlined"
                                />
                            </TableCell>
                            <TableCell>
                                {request.revisedMarks !== null ? (
                                    <Chip
                                        label={request.revisedMarks}
                                        size="small"
                                        color="success"
                                    />
                                ) : (
                                    '-'
                                )}
                            </TableCell>
                            <TableCell>
                                <Chip
                                    label={request.status}
                                    color={getStatusColor(request.status)}
                                    size="small"
                                />
                            </TableCell>
                            <TableCell>
                                {new Date(request.requestDate).toLocaleDateString()}
                            </TableCell>
                            {showActions && request.status === 'PENDING' && (
                                <TableCell align="right">
                                    <Button
                                        size="small"
                                        variant="outlined"
                                        color="success"
                                        onClick={() => handleOpenActionDialog(request, 'approve')}
                                        sx={{ mr: 1, textTransform: 'none', borderRadius: 2 }}
                                    >
                                        Approve
                                    </Button>
                                    <Button
                                        size="small"
                                        variant="outlined"
                                        color="error"
                                        onClick={() => handleOpenActionDialog(request, 'reject')}
                                        sx={{ textTransform: 'none', borderRadius: 2 }}
                                    >
                                        Reject
                                    </Button>
                                </TableCell>
                            )}
                            {showActions && request.status === 'APPROVED' && (
                                <TableCell align="right">
                                    <Button
                                        size="small"
                                        variant="contained"
                                        color="success"
                                        startIcon={<CompleteIcon />}
                                        onClick={() => handleOpenActionDialog(request, 'complete')}
                                        sx={{ textTransform: 'none', borderRadius: 2 }}
                                    >
                                        Complete
                                    </Button>
                                </TableCell>
                            )}
                        </TableRow>
                    ))}
                    {data.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={8} align="center" sx={{ py: 8 }}>
                                <Typography color="text.secondary">
                                    No revaluation requests found
                                </Typography>
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </TableContainer>
    );

    return (
        <Container maxWidth="lg">
            <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                    <Typography
                        variant="h3"
                        gutterBottom
                        sx={{
                            fontWeight: 700,
                            background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                            backgroundClip: 'text',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                        }}
                    >
                        Revaluation Requests
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        {isStudent() ? 'Request revaluation of your marks' : 'Manage student revaluation requests'}
                    </Typography>
                </Box>
                {isStudent() && (
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => setOpenDialog(true)}
                        sx={{
                            background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                            borderRadius: 2,
                            px: 3,
                            py: 1.5,
                            textTransform: 'none',
                            fontWeight: 600,
                        }}
                    >
                        Request Revaluation
                    </Button>
                )}
            </Box>

            {!isStudent() && (
                <Grid container spacing={3} sx={{ mb: 4 }}>
                    <Grid item xs={12} md={3}>
                        <Card sx={{ borderRadius: 3, border: '2px solid', borderColor: 'warning.light' }}>
                            <CardContent>
                                <Typography variant="caption" color="text.secondary">
                                    Pending
                                </Typography>
                                <Typography variant="h3" fontWeight={700} color="warning.main">
                                    {stats.pending}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid item xs={12} md={3}>
                        <Card sx={{ borderRadius: 3, border: '2px solid', borderColor: 'info.light' }}>
                            <CardContent>
                                <Typography variant="caption" color="text.secondary">
                                    Approved
                                </Typography>
                                <Typography variant="h3" fontWeight={700} color="info.main">
                                    {stats.approved}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid item xs={12} md={3}>
                        <Card sx={{ borderRadius: 3, border: '2px solid', borderColor: 'error.light' }}>
                            <CardContent>
                                <Typography variant="caption" color="text.secondary">
                                    Rejected
                                </Typography>
                                <Typography variant="h3" fontWeight={700} color="error.main">
                                    {stats.rejected}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid item xs={12} md={3}>
                        <Card sx={{ borderRadius: 3, border: '2px solid', borderColor: 'success.light' }}>
                            <CardContent>
                                <Typography variant="caption" color="text.secondary">
                                    Completed
                                </Typography>
                                <Typography variant="h3" fontWeight={700} color="success.main">
                                    {stats.completed}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            )}

            {!isStudent() && (
                <Tabs
                    value={tabValue}
                    onChange={(e, newValue) => setTabValue(newValue)}
                    sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}
                >
                    <Tab label="All Requests" sx={{ textTransform: 'none', fontWeight: 600 }} />
                    <Tab label="My Requests" sx={{ textTransform: 'none', fontWeight: 600 }} />
                </Tabs>
            )}

            {isStudent() ? (
                renderRequestsTable(myRequests, false)
            ) : (
                <>
                    {tabValue === 0 && renderRequestsTable(requests, true)}
                    {tabValue === 1 && renderRequestsTable(myRequests, false)}
                </>
            )}

            <Dialog
                open={openDialog}
                onClose={() => setOpenDialog(false)}
                maxWidth="sm"
                fullWidth
                PaperProps={{ sx: { borderRadius: 3 } }}
            >
                <DialogTitle sx={{ fontWeight: 600, fontSize: '1.5rem' }}>
                    Request Revaluation
                </DialogTitle>
                <form onSubmit={formik.handleSubmit}>
                    <DialogContent dividers>
                        <TextField
                            fullWidth
                            type="number"
                            label="Student Mark ID"
                            name="studentMarkId"
                            value={formik.values.studentMarkId}
                            onChange={formik.handleChange}
                            error={formik.touched.studentMarkId && Boolean(formik.errors.studentMarkId)}
                            helperText={formik.touched.studentMarkId && formik.errors.studentMarkId}
                            sx={{ mb: 3 }}
                        />
                        <TextField
                            fullWidth
                            multiline
                            rows={4}
                            label="Reason for Revaluation"
                            name="reason"
                            value={formik.values.reason}
                            onChange={formik.handleChange}
                            error={formik.touched.reason && Boolean(formik.errors.reason)}
                            helperText={formik.touched.reason && formik.errors.reason}
                            placeholder="Please provide a detailed reason for requesting revaluation (minimum 20 characters)"
                        />
                    </DialogContent>
                    <DialogActions sx={{ p: 3 }}>
                        <Button onClick={() => setOpenDialog(false)} sx={{ textTransform: 'none' }}>
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="contained"
                            sx={{
                                background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                                textTransform: 'none',
                                px: 3,
                            }}
                        >
                            Submit Request
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>

            <Dialog
                open={openActionDialog}
                onClose={() => setOpenActionDialog(false)}
                maxWidth="xs"
                fullWidth
                PaperProps={{ sx: { borderRadius: 3 } }}
            >
                <DialogTitle sx={{ fontWeight: 600 }}>
                    Confirm {actionType === 'approve' ? 'Approval' : actionType === 'reject' ? 'Rejection' : 'Completion'}
                </DialogTitle>
                <DialogContent>
                    <Typography>
                        Are you sure you want to {actionType} this revaluation request?
                    </Typography>
                </DialogContent>
                <DialogActions sx={{ p: 3 }}>
                    <Button onClick={() => setOpenActionDialog(false)} sx={{ textTransform: 'none' }}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleProcessRequest}
                        variant="contained"
                        color={actionType === 'reject' ? 'error' : 'success'}
                        sx={{ textTransform: 'none', px: 3 }}
                    >
                        Confirm
                    </Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};

export default RevaluationRequests;
