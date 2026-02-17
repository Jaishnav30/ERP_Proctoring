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
} from '@mui/material';
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
} from '@mui/icons-material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import departmentService from '../services/departmentService';
import userService from '../services/userService';

const validationSchema = Yup.object({
    code: Yup.string().required('Code is required').max(20, 'Code must not exceed 20 characters'),
    name: Yup.string().required('Name is required').max(100, 'Name must not exceed 100 characters'),
    description: Yup.string().max(500, 'Description must not exceed 500 characters'),
});

const DepartmentManagement = () => {
    const [departments, setDepartments] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [openDialog, setOpenDialog] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [selectedDepartment, setSelectedDepartment] = useState(null);

    useEffect(() => {
        fetchDepartments();
        fetchUsers();
    }, []);

    const fetchDepartments = async () => {
        try {
            const data = await departmentService.getAllDepartments();
            setDepartments(data);
        } catch (error) {
            toast.error('Failed to fetch departments');
        } finally {
            setLoading(false);
        }
    };

    const fetchUsers = async () => {
        try {
            const data = await userService.getAllUsers();
            setUsers(data.filter(user => user.roles.includes('FACULTY') || user.roles.includes('HOD')));
        } catch (error) {
            console.error('Failed to fetch users');
        }
    };

    const formik = useFormik({
        initialValues: {
            code: '',
            name: '',
            description: '',
            hodId: '',
            isActive: true,
        },
        validationSchema,
        onSubmit: async (values) => {
            try {
                const payload = {
                    ...values,
                    hodId: values.hodId || null,
                };

                if (editMode) {
                    await departmentService.updateDepartment(selectedDepartment.id, payload);
                    toast.success('Department updated successfully');
                } else {
                    await departmentService.createDepartment(payload);
                    toast.success('Department created successfully');
                }

                handleCloseDialog();
                fetchDepartments();
            } catch (error) {
                toast.error(error.response?.data?.message || 'Operation failed');
            }
        },
    });

    const handleOpenDialog = (department = null) => {
        if (department) {
            setEditMode(true);
            setSelectedDepartment(department);
            formik.setValues({
                code: department.code,
                name: department.name,
                description: department.description || '',
                hodId: department.hod?.id || '',
                isActive: department.isActive,
            });
        } else {
            setEditMode(false);
            setSelectedDepartment(null);
            formik.resetForm();
        }
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        formik.resetForm();
        setEditMode(false);
        setSelectedDepartment(null);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this department?')) {
            try {
                await departmentService.deleteDepartment(id);
                toast.success('Department deleted successfully');
                fetchDepartments();
            } catch (error) {
                toast.error(error.response?.data?.message || 'Failed to delete department');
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
                <Typography variant="h4">Department Management</Typography>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => handleOpenDialog()}
                >
                    Add Department
                </Button>
            </Box>

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Code</TableCell>
                            <TableCell>Name</TableCell>
                            <TableCell>HOD</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {departments.map((dept) => (
                            <TableRow key={dept.id}>
                                <TableCell>{dept.code}</TableCell>
                                <TableCell>{dept.name}</TableCell>
                                <TableCell>{dept.hod?.fullName || 'Not Assigned'}</TableCell>
                                <TableCell>
                                    <Chip
                                        label={dept.isActive ? 'Active' : 'Inactive'}
                                        color={dept.isActive ? 'success' : 'default'}
                                        size="small"
                                    />
                                </TableCell>
                                <TableCell>
                                    <IconButton
                                        color="primary"
                                        onClick={() => handleOpenDialog(dept)}
                                        size="small"
                                    >
                                        <EditIcon />
                                    </IconButton>
                                    <IconButton
                                        color="error"
                                        onClick={() => handleDelete(dept.id)}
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

            <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
                <DialogTitle>{editMode ? 'Edit Department' : 'Add Department'}</DialogTitle>
                <form onSubmit={formik.handleSubmit}>
                    <DialogContent>
                        <TextField
                            fullWidth
                            margin="normal"
                            label="Department Code"
                            name="code"
                            value={formik.values.code}
                            onChange={formik.handleChange}
                            error={formik.touched.code && Boolean(formik.errors.code)}
                            helperText={formik.touched.code && formik.errors.code}
                        />
                        <TextField
                            fullWidth
                            margin="normal"
                            label="Department Name"
                            name="name"
                            value={formik.values.name}
                            onChange={formik.handleChange}
                            error={formik.touched.name && Boolean(formik.errors.name)}
                            helperText={formik.touched.name && formik.errors.name}
                        />
                        <TextField
                            fullWidth
                            margin="normal"
                            label="Description"
                            name="description"
                            multiline
                            rows={3}
                            value={formik.values.description}
                            onChange={formik.handleChange}
                            error={formik.touched.description && Boolean(formik.errors.description)}
                            helperText={formik.touched.description && formik.errors.description}
                        />
                        <TextField
                            fullWidth
                            margin="normal"
                            select
                            label="HOD"
                            name="hodId"
                            value={formik.values.hodId}
                            onChange={formik.handleChange}
                            SelectProps={{ native: true }}
                        >
                            <option value="">Select HOD</option>
                            {users.map((user) => (
                                <option key={user.id} value={user.id}>
                                    {user.firstName} {user.lastName} ({user.username})
                                </option>
                            ))}
                        </TextField>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={handleCloseDialog}>Cancel</Button>
                        <Button type="submit" variant="contained" disabled={formik.isSubmitting}>
                            {editMode ? 'Update' : 'Create'}
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>
        </Container>
    );
};

export default DepartmentManagement;
