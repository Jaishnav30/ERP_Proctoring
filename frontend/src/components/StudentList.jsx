import React, { useState, useEffect } from 'react';
import {
    Container,
    Typography,
    Paper,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Box,
    Chip,
    CircularProgress,
    Grid,
    MenuItem,
} from '@mui/material';
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    Visibility as ViewIcon,
} from '@mui/icons-material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import studentService from '../services/studentService';
import departmentService from '../services/departmentService';

const validationSchema = Yup.object({
    rollNumber: Yup.string().required('Roll number is required'),
    admissionNumber: Yup.string().required('Admission number is required'),
    username: Yup.string().required('Username is required'),
    email: Yup.string().email('Invalid email').required('Email is required'),
    password: Yup.string().when('isEdit', {
        is: false,
        then: (schema) => schema.min(6, 'Password must be at least 6 characters').required('Password is required'),
    }),
    firstName: Yup.string().required('First name is required'),
    lastName: Yup.string().required('Last name is required'),
    departmentId: Yup.number().required('Department is required'),
    admissionDate: Yup.date().required('Admission date is required'),
    dateOfBirth: Yup.date().required('Date of birth is required'),
    gender: Yup.string().required('Gender is required'),
});

const StudentList = () => {
    const navigate = useNavigate();
    const [students, setStudents] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [openDialog, setOpenDialog] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [viewDialog, setViewDialog] = useState(false);

    useEffect(() => {
        fetchStudents();
        fetchDepartments();
    }, []);

    const fetchStudents = async () => {
        try {
            const data = await studentService.getAllStudents();
            setStudents(data);
        } catch (error) {
            toast.error('Failed to fetch students');
        } finally {
            setLoading(false);
        }
    };

    const fetchDepartments = async () => {
        try {
            const data = await departmentService.getActiveDepartments();
            setDepartments(data);
        } catch (error) {
            console.error('Failed to fetch departments');
        }
    };

    const formik = useFormik({
        initialValues: {
            rollNumber: '',
            admissionNumber: '',
            departmentId: '',
            admissionDate: '',
            dateOfBirth: '',
            gender: '',
            bloodGroup: '',
            address: '',
            city: '',
            state: '',
            pincode: '',
            country: 'India',
            guardianName: '',
            guardianPhone: '',
            guardianEmail: '',
            currentSemester: '',
            status: 'ACTIVE',
            username: '',
            email: '',
            password: '',
            firstName: '',
            lastName: '',
            phone: '',
            isEdit: false,
        },
        validationSchema,
        onSubmit: async (values) => {
            try {
                const payload = { ...values };
                delete payload.isEdit;

                if (editMode) {
                    await studentService.updateStudent(selectedStudent.id, payload);
                    toast.success('Student updated successfully');
                } else {
                    await studentService.createStudent(payload);
                    toast.success('Student created successfully');
                }

                handleCloseDialog();
                fetchStudents();
            } catch (error) {
                toast.error(error.response?.data?.message || 'Operation failed');
            }
        },
    });

    const handleOpenDialog = (student = null) => {
        if (student) {
            setEditMode(true);
            setSelectedStudent(student);
            formik.setValues({
                rollNumber: student.rollNumber,
                admissionNumber: student.admissionNumber,
                departmentId: student.department.id,
                admissionDate: student.admissionDate,
                dateOfBirth: student.dateOfBirth,
                gender: student.gender,
                bloodGroup: student.bloodGroup || '',
                address: student.address || '',
                city: student.city || '',
                state: student.state || '',
                pincode: student.pincode || '',
                country: student.country || 'India',
                guardianName: student.guardianName || '',
                guardianPhone: student.guardianPhone || '',
                guardianEmail: student.guardianEmail || '',
                currentSemester: student.currentSemester || '',
                status: student.status,
                username: student.user.username,
                email: student.user.email,
                password: '',
                firstName: student.user.firstName,
                lastName: student.user.lastName,
                phone: student.user.phone || '',
                isEdit: true,
            });
        } else {
            setEditMode(false);
            setSelectedStudent(null);
            formik.resetForm();
        }
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        formik.resetForm();
        setEditMode(false);
        setSelectedStudent(null);
    };

    const handleViewStudent = (student) => {
        setSelectedStudent(student);
        setViewDialog(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this student?')) {
            try {
                await studentService.deleteStudent(id);
                toast.success('Student deleted successfully');
                fetchStudents();
            } catch (error) {
                toast.error(error.response?.data?.message || 'Failed to delete student');
            }
        }
    };

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Container maxWidth="lg">
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h4">Student Management</Typography>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => handleOpenDialog()}
                >
                    Add Student
                </Button>
            </Box>

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Roll Number</TableCell>
                            <TableCell>Name</TableCell>
                            <TableCell>Department</TableCell>
                            <TableCell>Semester</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {students.map((student) => (
                            <TableRow key={student.id}>
                                <TableCell>{student.rollNumber}</TableCell>
                                <TableCell>
                                    {student.user.firstName} {student.user.lastName}
                                </TableCell>
                                <TableCell>{student.department.name}</TableCell>
                                <TableCell>{student.currentSemester || 'N/A'}</TableCell>
                                <TableCell>
                                    <Chip
                                        label={student.status}
                                        color={student.status === 'ACTIVE' ? 'success' : 'default'}
                                        size="small"
                                    />
                                </TableCell>
                                <TableCell>
                                    <IconButton
                                        color="info"
                                        onClick={() => navigate(`/students/${student.id}`)}
                                        size="small"
                                        title="View Profile"
                                    >
                                        <ViewIcon />
                                    </IconButton>
                                    <IconButton
                                        color="primary"
                                        onClick={() => handleOpenDialog(student)}
                                        size="small"
                                    >
                                        <EditIcon />
                                    </IconButton>
                                    <IconButton
                                        color="error"
                                        onClick={() => handleDelete(student.id)}
                                        size="small"
                                    >
                                        <DeleteIcon />
                                    </IconButton>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Add/Edit Dialog */}
            <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
                <DialogTitle>{editMode ? 'Edit Student' : 'Add Student'}</DialogTitle>
                <form onSubmit={formik.handleSubmit}>
                    <DialogContent>
                        <Grid container spacing={2}>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="Roll Number"
                                    name="rollNumber"
                                    value={formik.values.rollNumber}
                                    onChange={formik.handleChange}
                                    error={formik.touched.rollNumber && Boolean(formik.errors.rollNumber)}
                                    helperText={formik.touched.rollNumber && formik.errors.rollNumber}
                                    disabled={editMode}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="Admission Number"
                                    name="admissionNumber"
                                    value={formik.values.admissionNumber}
                                    onChange={formik.handleChange}
                                    error={formik.touched.admissionNumber && Boolean(formik.errors.admissionNumber)}
                                    helperText={formik.touched.admissionNumber && formik.errors.admissionNumber}
                                    disabled={editMode}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="First Name"
                                    name="firstName"
                                    value={formik.values.firstName}
                                    onChange={formik.handleChange}
                                    error={formik.touched.firstName && Boolean(formik.errors.firstName)}
                                    helperText={formik.touched.firstName && formik.errors.firstName}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="Last Name"
                                    name="lastName"
                                    value={formik.values.lastName}
                                    onChange={formik.handleChange}
                                    error={formik.touched.lastName && Boolean(formik.errors.lastName)}
                                    helperText={formik.touched.lastName && formik.errors.lastName}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="Username"
                                    name="username"
                                    value={formik.values.username}
                                    onChange={formik.handleChange}
                                    error={formik.touched.username && Boolean(formik.errors.username)}
                                    helperText={formik.touched.username && formik.errors.username}
                                    disabled={editMode}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="Email"
                                    name="email"
                                    type="email"
                                    value={formik.values.email}
                                    onChange={formik.handleChange}
                                    error={formik.touched.email && Boolean(formik.errors.email)}
                                    helperText={formik.touched.email && formik.errors.email}
                                />
                            </Grid>
                            {!editMode && (
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth
                                        label="Password"
                                        name="password"
                                        type="password"
                                        value={formik.values.password}
                                        onChange={formik.handleChange}
                                        error={formik.touched.password && Boolean(formik.errors.password)}
                                        helperText={formik.touched.password && formik.errors.password}
                                    />
                                </Grid>
                            )}
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="Phone"
                                    name="phone"
                                    value={formik.values.phone}
                                    onChange={formik.handleChange}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    select
                                    label="Department"
                                    name="departmentId"
                                    value={formik.values.departmentId}
                                    onChange={formik.handleChange}
                                    error={formik.touched.departmentId && Boolean(formik.errors.departmentId)}
                                    helperText={formik.touched.departmentId && formik.errors.departmentId}
                                >
                                    {departments.map((dept) => (
                                        <MenuItem key={dept.id} value={dept.id}>
                                            {dept.name}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    type="date"
                                    label="Date of Birth"
                                    name="dateOfBirth"
                                    value={formik.values.dateOfBirth}
                                    onChange={formik.handleChange}
                                    error={formik.touched.dateOfBirth && Boolean(formik.errors.dateOfBirth)}
                                    helperText={formik.touched.dateOfBirth && formik.errors.dateOfBirth}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    type="date"
                                    label="Admission Date"
                                    name="admissionDate"
                                    value={formik.values.admissionDate}
                                    onChange={formik.handleChange}
                                    error={formik.touched.admissionDate && Boolean(formik.errors.admissionDate)}
                                    helperText={formik.touched.admissionDate && formik.errors.admissionDate}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    select
                                    label="Gender"
                                    name="gender"
                                    value={formik.values.gender}
                                    onChange={formik.handleChange}
                                    error={formik.touched.gender && Boolean(formik.errors.gender)}
                                    helperText={formik.touched.gender && formik.errors.gender}
                                >
                                    <MenuItem value="MALE">Male</MenuItem>
                                    <MenuItem value="FEMALE">Female</MenuItem>
                                    <MenuItem value="OTHER">Other</MenuItem>
                                </TextField>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="Blood Group"
                                    name="bloodGroup"
                                    value={formik.values.bloodGroup}
                                    onChange={formik.handleChange}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="Guardian Name"
                                    name="guardianName"
                                    value={formik.values.guardianName}
                                    onChange={formik.handleChange}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="Guardian Phone"
                                    name="guardianPhone"
                                    value={formik.values.guardianPhone}
                                    onChange={formik.handleChange}
                                />
                            </Grid>
                        </Grid>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={handleCloseDialog}>Cancel</Button>
                        <Button type="submit" variant="contained" disabled={formik.isSubmitting}>
                            {editMode ? 'Update' : 'Create'}
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>

            {/* View Dialog */}
            <Dialog open={viewDialog} onClose={() => setViewDialog(false)} maxWidth="md" fullWidth>
                <DialogTitle>Student Details</DialogTitle>
                <DialogContent>
                    {selectedStudent && (
                        <Grid container spacing={2}>
                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2">Roll Number</Typography>
                                <Typography variant="body1">{selectedStudent.rollNumber}</Typography>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2">Name</Typography>
                                <Typography variant="body1">
                                    {selectedStudent.user.firstName} {selectedStudent.user.lastName}
                                </Typography>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2">Email</Typography>
                                <Typography variant="body1">{selectedStudent.user.email}</Typography>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2">Phone</Typography>
                                <Typography variant="body1">{selectedStudent.user.phone || 'N/A'}</Typography>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2">Department</Typography>
                                <Typography variant="body1">{selectedStudent.department.name}</Typography>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2">Current Semester</Typography>
                                <Typography variant="body1">{selectedStudent.currentSemester || 'N/A'}</Typography>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2">Date of Birth</Typography>
                                <Typography variant="body1">{selectedStudent.dateOfBirth}</Typography>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2">Blood Group</Typography>
                                <Typography variant="body1">{selectedStudent.bloodGroup || 'N/A'}</Typography>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2">Guardian Name</Typography>
                                <Typography variant="body1">{selectedStudent.guardianName || 'N/A'}</Typography>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2">Guardian Phone</Typography>
                                <Typography variant="body1">{selectedStudent.guardianPhone || 'N/A'}</Typography>
                            </Grid>
                        </Grid>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setViewDialog(false)}>Close</Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};

export default StudentList;
