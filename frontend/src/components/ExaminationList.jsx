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
    IconButton,
    Chip,
    Box,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Grid,
    MenuItem,
    CircularProgress,
} from '@mui/material';
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    Lock as LockIcon,
    Publish as PublishIcon,
    Assignment as AssignmentIcon,
} from '@mui/icons-material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import examinationService from '../services/examinationService';
import examTypeService from '../services/examTypeService';
import academicYearService from '../services/academicYearService';
import semesterService from '../services/semesterService';
import departmentService from '../services/departmentService';

const ExaminationList = () => {
    const navigate = useNavigate();
    const [examinations, setExaminations] = useState([]);
    const [examTypes, setExamTypes] = useState([]);
    const [academicYears, setAcademicYears] = useState([]);
    const [semesters, setSemesters] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [openDialog, setOpenDialog] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [currentExamId, setCurrentExamId] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            try {
                await Promise.allSettled([fetchExaminations(), fetchMasterData()]);
            } catch (error) {
                console.error('Error loading data:', error);
                toast.error('Failed to load examination data');
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    const fetchExaminations = async () => {
        try {
            const response = await examinationService.getAllExaminations();
            setExaminations(response.data || []);
        } catch (error) {
            console.error('Failed to fetch examinations:', error);
            setExaminations([]);
            throw error;
        }
    };

    const fetchMasterData = async () => {
        try {
            const [examTypesRes, academicYearsRes, semestersRes, departmentsRes] = await Promise.allSettled([
                examTypeService.getAllExamTypes(),
                academicYearService.getAllAcademicYears(),
                semesterService.getAllSemesters(),
                departmentService.getAllDepartments(),
            ]);
            setExamTypes(examTypesRes.status === 'fulfilled' ? examTypesRes.value.data || [] : []);
            setAcademicYears(academicYearsRes.status === 'fulfilled' ? academicYearsRes.value.data || [] : []);
            setSemesters(semestersRes.status === 'fulfilled' ? semestersRes.value.data || [] : []);
            setDepartments(departmentsRes.status === 'fulfilled' ? departmentsRes.value.data || [] : []);
        } catch (error) {
            console.error('Failed to fetch master data:', error);
            throw error;
        }
    };

    const formik = useFormik({
        initialValues: {
            examTypeId: '',
            academicYearId: '',
            semesterId: '',
            departmentId: '',
            examName: '',
            examCode: '',
            startDate: '',
            endDate: '',
            maxMarks: 100,
            passingMarks: 40,
            status: 'SCHEDULED',
        },
        validationSchema: Yup.object({
            examTypeId: Yup.number().required('Exam type is required'),
            academicYearId: Yup.number().required('Academic year is required'),
            semesterId: Yup.number().required('Semester is required'),
            examName: Yup.string().required('Exam name is required'),
            startDate: Yup.date().required('Start date is required'),
            endDate: Yup.date().required('End date is required')
                .min(Yup.ref('startDate'), 'End date must be after start date'),
            maxMarks: Yup.number().min(1).required('Max marks is required'),
            passingMarks: Yup.number().min(1).required('Passing marks is required'),
        }),
        onSubmit: async (values, { resetForm }) => {
            try {
                if (editMode) {
                    await examinationService.updateExamination(currentExamId, values);
                    toast.success('Examination updated successfully');
                } else {
                    await examinationService.createExamination(values);
                    toast.success('Examination created successfully');
                }
                setOpenDialog(false);
                resetForm();
                setEditMode(false);
                setCurrentExamId(null);
                fetchExaminations();
            } catch (error) {
                toast.error(error.response?.data?.message || 'Operation failed');
            }
        },
    });

    const handleEdit = (exam) => {
        setEditMode(true);
        setCurrentExamId(exam.id);
        formik.setValues({
            examTypeId: exam.examType?.id || '',
            academicYearId: exam.academicYear?.id || '',
            semesterId: exam.semester?.id || '',
            departmentId: exam.department?.id || '',
            examName: exam.examName,
            examCode: exam.examCode || '',
            startDate: exam.startDate,
            endDate: exam.endDate,
            maxMarks: exam.maxMarks,
            passingMarks: exam.passingMarks,
            status: exam.status,
        });
        setOpenDialog(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this examination?')) {
            try {
                await examinationService.deleteExamination(id);
                toast.success('Examination deleted successfully');
                fetchExaminations();
            } catch (error) {
                toast.error('Failed to delete examination');
            }
        }
    };

    const handleFreeze = async (id) => {
        if (window.confirm('Are you sure you want to freeze this examination? This action cannot be undone.')) {
            try {
                await examinationService.freezeExamination(id);
                toast.success('Examination frozen successfully');
                fetchExaminations();
            } catch (error) {
                toast.error('Failed to freeze examination');
            }
        }
    };

    const handlePublish = async (id) => {
        if (window.confirm('Are you sure you want to publish results for this examination?')) {
            try {
                await examinationService.publishResults(id);
                toast.success('Results published successfully');
                fetchExaminations();
            } catch (error) {
                toast.error('Failed to publish results');
            }
        }
    };

    const handleManageMarks = (examId) => {
        navigate(`/examinations/${examId}/marks`);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        formik.resetForm();
        setEditMode(false);
        setCurrentExamId(null);
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'SCHEDULED': return 'info';
            case 'ONGOING': return 'warning';
            case 'COMPLETED': return 'success';
            case 'CANCELLED': return 'error';
            default: return 'default';
        }
    };

    return (
        <Container maxWidth="lg">
            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
                    <CircularProgress size={60} />
                </Box>
            ) : (
                <>
                    <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Box>
                            <Typography
                                variant="h3"
                                gutterBottom
                                sx={{
                                    fontWeight: 700,
                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                    backgroundClip: 'text',
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent',
                                }}
                            >
                                Examination Management
                            </Typography>
                            <Typography variant="body1" color="text.secondary">
                                Manage examinations, marks entry, and result publishing
                            </Typography>
                        </Box>
                        <Button
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={() => setOpenDialog(true)}
                            sx={{
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                borderRadius: 2,
                                px: 3,
                                py: 1.5,
                                textTransform: 'none',
                                fontWeight: 600,
                                boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)',
                                '&:hover': {
                                    background: 'linear-gradient(135deg, #5568d3 0%, #6a3f8f 100%)',
                                    boxShadow: '0 6px 16px rgba(102, 126, 234, 0.4)',
                                },
                            }}
                        >
                            Create Examination
                        </Button>
                    </Box>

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
                                    <TableCell sx={{ fontWeight: 600 }}>Examination</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Type</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Academic Year</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Semester</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Duration</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 600 }}>Actions</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {examinations.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                                            <Typography variant="body1" color="text.secondary">
                                                No examinations found. Click "Create Examination" to add one.
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    examinations.map((exam) => (
                                        <TableRow
                                            key={exam.id}
                                            sx={{
                                                '&:hover': { bgcolor: 'action.hover' },
                                                transition: 'background-color 0.2s',
                                            }}
                                        >
                                            <TableCell>
                                                <Typography variant="body2" fontWeight={600}>
                                                    {exam.examName}
                                                </Typography>
                                                {exam.examCode && (
                                                    <Typography variant="caption" color="text.secondary">
                                                        {exam.examCode}
                                                    </Typography>
                                                )}
                                            </TableCell>
                                            <TableCell>{exam.examType?.name}</TableCell>
                                            <TableCell>{exam.academicYear?.year}</TableCell>
                                            <TableCell>{exam.semester?.name}</TableCell>
                                            <TableCell>
                                                <Typography variant="caption" display="block">
                                                    {exam.startDate} to
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                    {exam.endDate}
                                                </Typography>
                                            </TableCell>
                                            <TableCell>
                                                <Box sx={{ display: 'flex', gap: 1, flexDirection: 'column' }}>
                                                    <Chip
                                                        label={exam.status}
                                                        color={getStatusColor(exam.status)}
                                                        size="small"
                                                        sx={{ fontWeight: 500 }}
                                                    />
                                                    {exam.isFrozen && (
                                                        <Chip
                                                            label="Frozen"
                                                            color="secondary"
                                                            size="small"
                                                            icon={<LockIcon />}
                                                        />
                                                    )}
                                                    {exam.isResultPublished && (
                                                        <Chip
                                                            label="Published"
                                                            color="success"
                                                            size="small"
                                                        />
                                                    )}
                                                </Box>
                                            </TableCell>
                                            <TableCell align="right">
                                                <IconButton
                                                    size="small"
                                                    color="primary"
                                                    onClick={() => handleManageMarks(exam.id)}
                                                    title="Manage Marks"
                                                >
                                                    <AssignmentIcon fontSize="small" />
                                                </IconButton>
                                                {!exam.isFrozen && (
                                                    <>
                                                        <IconButton
                                                            size="small"
                                                            color="primary"
                                                            onClick={() => handleEdit(exam)}
                                                        >
                                                            <EditIcon fontSize="small" />
                                                        </IconButton>
                                                        <IconButton
                                                            size="small"
                                                            color="warning"
                                                            onClick={() => handleFreeze(exam.id)}
                                                            title="Freeze Examination"
                                                        >
                                                            <LockIcon fontSize="small" />
                                                        </IconButton>
                                                    </>
                                                )}
                                                {exam.isFrozen && !exam.isResultPublished && (
                                                    <IconButton
                                                        size="small"
                                                        color="success"
                                                        onClick={() => handlePublish(exam.id)}
                                                        title="Publish Results"
                                                    >
                                                        <PublishIcon fontSize="small" />
                                                    </IconButton>
                                                )}
                                                {!exam.isFrozen && (
                                                    <IconButton
                                                        size="small"
                                                        color="error"
                                                        onClick={() => handleDelete(exam.id)}
                                                    >
                                                        <DeleteIcon fontSize="small" />
                                                    </IconButton>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>

                    <Dialog
                        open={openDialog}
                        onClose={handleCloseDialog}
                        maxWidth="md"
                        fullWidth
                        PaperProps={{ sx: { borderRadius: 3 } }}
                    >
                        <DialogTitle sx={{ fontWeight: 600, fontSize: '1.5rem' }}>
                            {editMode ? 'Edit Examination' : 'Create New Examination'}
                        </DialogTitle>
                        <form onSubmit={formik.handleSubmit}>
                            <DialogContent dividers>
                                <Grid container spacing={3}>
                                    <Grid item xs={12} sm={6}>
                                        <TextField
                                            fullWidth
                                            select
                                            label="Exam Type"
                                            name="examTypeId"
                                            value={formik.values.examTypeId}
                                            onChange={formik.handleChange}
                                            error={formik.touched.examTypeId && Boolean(formik.errors.examTypeId)}
                                            helperText={formik.touched.examTypeId && formik.errors.examTypeId}
                                        >
                                            {examTypes.map((type) => (
                                                <MenuItem key={type.id} value={type.id}>
                                                    {type.name}
                                                </MenuItem>
                                            ))}
                                        </TextField>
                                    </Grid>

                                    <Grid item xs={12} sm={6}>
                                        <TextField
                                            fullWidth
                                            select
                                            label="Academic Year"
                                            name="academicYearId"
                                            value={formik.values.academicYearId}
                                            onChange={formik.handleChange}
                                            error={formik.touched.academicYearId && Boolean(formik.errors.academicYearId)}
                                            helperText={formik.touched.academicYearId && formik.errors.academicYearId}
                                        >
                                            {academicYears.map((year) => (
                                                <MenuItem key={year.id} value={year.id}>
                                                    {year.year}
                                                </MenuItem>
                                            ))}
                                        </TextField>
                                    </Grid>

                                    <Grid item xs={12} sm={6}>
                                        <TextField
                                            fullWidth
                                            select
                                            label="Semester"
                                            name="semesterId"
                                            value={formik.values.semesterId}
                                            onChange={formik.handleChange}
                                            error={formik.touched.semesterId && Boolean(formik.errors.semesterId)}
                                            helperText={formik.touched.semesterId && formik.errors.semesterId}
                                        >
                                            {semesters.map((sem) => (
                                                <MenuItem key={sem.id} value={sem.id}>
                                                    {sem.name}
                                                </MenuItem>
                                            ))}
                                        </TextField>
                                    </Grid>

                                    <Grid item xs={12} sm={6}>
                                        <TextField
                                            fullWidth
                                            select
                                            label="Department (Optional)"
                                            name="departmentId"
                                            value={formik.values.departmentId}
                                            onChange={formik.handleChange}
                                        >
                                            <MenuItem value="">All Departments</MenuItem>
                                            {departments.map((dept) => (
                                                <MenuItem key={dept.id} value={dept.id}>
                                                    {dept.name}
                                                </MenuItem>
                                            ))}
                                        </TextField>
                                    </Grid>

                                    <Grid item xs={12} sm={8}>
                                        <TextField
                                            fullWidth
                                            label="Examination Name"
                                            name="examName"
                                            value={formik.values.examName}
                                            onChange={formik.handleChange}
                                            error={formik.touched.examName && Boolean(formik.errors.examName)}
                                            helperText={formik.touched.examName && formik.errors.examName}
                                        />
                                    </Grid>

                                    <Grid item xs={12} sm={4}>
                                        <TextField
                                            fullWidth
                                            label="Exam Code"
                                            name="examCode"
                                            value={formik.values.examCode}
                                            onChange={formik.handleChange}
                                        />
                                    </Grid>

                                    <Grid item xs={12} sm={6}>
                                        <TextField
                                            fullWidth
                                            type="date"
                                            label="Start Date"
                                            name="startDate"
                                            value={formik.values.startDate}
                                            onChange={formik.handleChange}
                                            error={formik.touched.startDate && Boolean(formik.errors.startDate)}
                                            helperText={formik.touched.startDate && formik.errors.startDate}
                                            InputLabelProps={{ shrink: true }}
                                        />
                                    </Grid>

                                    <Grid item xs={12} sm={6}>
                                        <TextField
                                            fullWidth
                                            type="date"
                                            label="End Date"
                                            name="endDate"
                                            value={formik.values.endDate}
                                            onChange={formik.handleChange}
                                            error={formik.touched.endDate && Boolean(formik.errors.endDate)}
                                            helperText={formik.touched.endDate && formik.errors.endDate}
                                            InputLabelProps={{ shrink: true }}
                                        />
                                    </Grid>

                                    <Grid item xs={12} sm={4}>
                                        <TextField
                                            fullWidth
                                            type="number"
                                            label="Max Marks"
                                            name="maxMarks"
                                            value={formik.values.maxMarks}
                                            onChange={formik.handleChange}
                                            error={formik.touched.maxMarks && Boolean(formik.errors.maxMarks)}
                                            helperText={formik.touched.maxMarks && formik.errors.maxMarks}
                                        />
                                    </Grid>

                                    <Grid item xs={12} sm={4}>
                                        <TextField
                                            fullWidth
                                            type="number"
                                            label="Passing Marks"
                                            name="passingMarks"
                                            value={formik.values.passingMarks}
                                            onChange={formik.handleChange}
                                            error={formik.touched.passingMarks && Boolean(formik.errors.passingMarks)}
                                            helperText={formik.touched.passingMarks && formik.errors.passingMarks}
                                        />
                                    </Grid>

                                    <Grid item xs={12} sm={4}>
                                        <TextField
                                            fullWidth
                                            select
                                            label="Status"
                                            name="status"
                                            value={formik.values.status}
                                            onChange={formik.handleChange}
                                        >
                                            <MenuItem value="SCHEDULED">Scheduled</MenuItem>
                                            <MenuItem value="ONGOING">Ongoing</MenuItem>
                                            <MenuItem value="COMPLETED">Completed</MenuItem>
                                            <MenuItem value="CANCELLED">Cancelled</MenuItem>
                                        </TextField>
                                    </Grid>
                                </Grid>
                            </DialogContent>
                            <DialogActions sx={{ p: 3 }}>
                                <Button onClick={handleCloseDialog} sx={{ textTransform: 'none' }}>
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    variant="contained"
                                    sx={{
                                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                        textTransform: 'none',
                                        px: 3,
                                    }}
                                >
                                    {editMode ? 'Update' : 'Create'}
                                </Button>
                            </DialogActions>
                        </form>
                    </Dialog>
                </>
            )}
        </Container>
    );
};

export default ExaminationList;
