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
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Grid,
    MenuItem,
    Box,
    Chip,
    Avatar,
} from '@mui/material';
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    Visibility as ViewIcon,
    Person as PersonIcon,
} from '@mui/icons-material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import staffService from '../services/staffService';
import departmentService from '../services/departmentService';

const StaffList = () => {
    const [staff, setStaff] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [users, setUsers] = useState([]);
    const [openDialog, setOpenDialog] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [currentStaffId, setCurrentStaffId] = useState(null);

    useEffect(() => {
        fetchStaff();
        fetchDepartments();
    }, []);

    const fetchStaff = async () => {
        try {
            const data = await staffService.getAllStaff();
            setStaff(data);
        } catch (error) {
            toast.error('Failed to fetch staff');
        }
    };

    const fetchDepartments = async () => {
        try {
            const data = await departmentService.getAllDepartments();
            setDepartments(data);
        } catch (error) {
            toast.error('Failed to fetch departments');
        }
    };

    const formik = useFormik({
        initialValues: {
            employeeCode: '',
            username: '',
            email: '',
            password: '',
            firstName: '',
            lastName: '',
            phone: '',
            departmentId: '',
            designation: '',
            staffType: 'TEACHING',
            dateOfJoining: '',
            dateOfBirth: '',
            gender: 'MALE',
            bloodGroup: '',
            maritalStatus: 'SINGLE',
            address: '',
            city: '',
            state: '',
            pincode: '',
            emergencyContactName: '',
            emergencyContactPhone: '',
            emergencyContactRelation: '',
            qualification: '',
            specialization: '',
            experienceYears: 0,
            employmentType: 'PERMANENT',
            status: 'ACTIVE',
        },
        validationSchema: Yup.object({
            employeeCode: Yup.string().required('Employee code is required'),
            username: Yup.string().required('Username is required'),
            email: Yup.string().email('Invalid email').required('Email is required'),
            password: editMode ? Yup.string() : Yup.string().min(6).required('Password is required'),
            firstName: Yup.string().required('First name is required'),
            lastName: Yup.string().required('Last name is required'),
            departmentId: Yup.number().required('Department is required'),
            designation: Yup.string().required('Designation is required'),
            staffType: Yup.string().required('Staff type is required'),
            dateOfJoining: Yup.date().required('Date of joining is required'),
            dateOfBirth: Yup.date().required('Date of birth is required'),
            gender: Yup.string().required('Gender is required'),
        }),
        onSubmit: async (values, { resetForm }) => {
            try {
                if (editMode) {
                    await staffService.updateStaff(currentStaffId, values);
                    toast.success('Staff updated successfully');
                } else {
                    await staffService.createStaff(values);
                    toast.success('Staff created successfully');
                }
                setOpenDialog(false);
                resetForm();
                setEditMode(false);
                setCurrentStaffId(null);
                fetchStaff();
            } catch (error) {
                toast.error(error.response?.data?.message || 'Operation failed');
            }
        },
    });

    const handleEdit = (staffMember) => {
        setEditMode(true);
        setCurrentStaffId(staffMember.id);
        formik.setValues({
            employeeCode: staffMember.employeeCode,
            username: staffMember.user.username,
            email: staffMember.user.email,
            password: '',
            firstName: staffMember.user.firstName,
            lastName: staffMember.user.lastName,
            phone: staffMember.user.phone || '',
            departmentId: staffMember.department?.id || '',
            designation: staffMember.designation,
            staffType: staffMember.staffType,
            dateOfJoining: staffMember.dateOfJoining,
            dateOfBirth: staffMember.dateOfBirth,
            gender: staffMember.gender,
            bloodGroup: staffMember.bloodGroup || '',
            maritalStatus: staffMember.maritalStatus || 'SINGLE',
            address: staffMember.address || '',
            city: staffMember.city || '',
            state: staffMember.state || '',
            pincode: staffMember.pincode || '',
            emergencyContactName: staffMember.emergencyContactName || '',
            emergencyContactPhone: staffMember.emergencyContactPhone || '',
            emergencyContactRelation: staffMember.emergencyContactRelation || '',
            qualification: staffMember.qualification || '',
            specialization: staffMember.specialization || '',
            experienceYears: staffMember.experienceYears || 0,
            employmentType: staffMember.employmentType || 'PERMANENT',
            status: staffMember.status || 'ACTIVE',
        });
        setOpenDialog(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this staff member?')) {
            try {
                await staffService.deleteStaff(id);
                toast.success('Staff deleted successfully');
                fetchStaff();
            } catch (error) {
                toast.error('Failed to delete staff');
            }
        }
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        formik.resetForm();
        setEditMode(false);
        setCurrentStaffId(null);
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'ACTIVE': return 'success';
            case 'ON_LEAVE': return 'warning';
            case 'RESIGNED': return 'error';
            case 'RETIRED': return 'default';
            default: return 'default';
        }
    };

    const getStaffTypeColor = (type) => {
        switch (type) {
            case 'TEACHING': return 'primary';
            case 'NON_TEACHING': return 'secondary';
            case 'ADMINISTRATIVE': return 'info';
            default: return 'default';
        }
    };

    return (
        <Container maxWidth="lg">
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
                        Staff Management
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        Manage teaching and non-teaching staff records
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
                    Add Staff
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
                            <TableCell sx={{ fontWeight: 600 }}>Employee</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Designation</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Department</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Type</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Contact</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 600 }}>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {staff.map((member) => (
                            <TableRow
                                key={member.id}
                                sx={{
                                    '&:hover': { bgcolor: 'action.hover' },
                                    transition: 'background-color 0.2s',
                                }}
                            >
                                <TableCell>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                        <Avatar sx={{ bgcolor: 'primary.main' }}>
                                            <PersonIcon />
                                        </Avatar>
                                        <Box>
                                            <Typography variant="body2" fontWeight={600}>
                                                {member.user.firstName} {member.user.lastName}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                {member.employeeCode}
                                            </Typography>
                                        </Box>
                                    </Box>
                                </TableCell>
                                <TableCell>{member.designation}</TableCell>
                                <TableCell>{member.department?.name || 'N/A'}</TableCell>
                                <TableCell>
                                    <Chip
                                        label={member.staffType}
                                        color={getStaffTypeColor(member.staffType)}
                                        size="small"
                                        sx={{ fontWeight: 500 }}
                                    />
                                </TableCell>
                                <TableCell>
                                    <Chip
                                        label={member.status}
                                        color={getStatusColor(member.status)}
                                        size="small"
                                        sx={{ fontWeight: 500 }}
                                    />
                                </TableCell>
                                <TableCell>
                                    <Typography variant="body2">{member.user.email}</Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        {member.user.phone}
                                    </Typography>
                                </TableCell>
                                <TableCell align="right">
                                    <IconButton
                                        size="small"
                                        color="primary"
                                        onClick={() => handleEdit(member)}
                                    >
                                        <EditIcon fontSize="small" />
                                    </IconButton>
                                    <IconButton
                                        size="small"
                                        color="error"
                                        onClick={() => handleDelete(member.id)}
                                    >
                                        <DeleteIcon fontSize="small" />
                                    </IconButton>
                                </TableCell>
                            </TableRow>
                        ))}
                        {staff.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                                    <Typography color="text.secondary">
                                        No staff members found. Click "Add Staff" to create one.
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            <Dialog
                open={openDialog}
                onClose={handleCloseDialog}
                maxWidth="md"
                fullWidth
                PaperProps={{
                    sx: { borderRadius: 3 },
                }}
            >
                <DialogTitle sx={{ fontWeight: 600, fontSize: '1.5rem' }}>
                    {editMode ? 'Edit Staff Member' : 'Add New Staff Member'}
                </DialogTitle>
                <form onSubmit={formik.handleSubmit}>
                    <DialogContent dividers>
                        <Grid container spacing={3}>
                            {/* Basic Information */}
                            <Grid item xs={12}>
                                <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                                    Basic Information
                                </Typography>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="Employee Code"
                                    name="employeeCode"
                                    value={formik.values.employeeCode}
                                    onChange={formik.handleChange}
                                    error={formik.touched.employeeCode && Boolean(formik.errors.employeeCode)}
                                    helperText={formik.touched.employeeCode && formik.errors.employeeCode}
                                    disabled={editMode}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    select
                                    label="Staff Type"
                                    name="staffType"
                                    value={formik.values.staffType}
                                    onChange={formik.handleChange}
                                    error={formik.touched.staffType && Boolean(formik.errors.staffType)}
                                    helperText={formik.touched.staffType && formik.errors.staffType}
                                >
                                    <MenuItem value="TEACHING">Teaching</MenuItem>
                                    <MenuItem value="NON_TEACHING">Non-Teaching</MenuItem>
                                    <MenuItem value="ADMINISTRATIVE">Administrative</MenuItem>
                                </TextField>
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

                            {/* Professional Information */}
                            <Grid item xs={12}>
                                <Typography variant="subtitle1" fontWeight={600} gutterBottom sx={{ mt: 2 }}>
                                    Professional Information
                                </Typography>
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
                                    label="Designation"
                                    name="designation"
                                    value={formik.values.designation}
                                    onChange={formik.handleChange}
                                    error={formik.touched.designation && Boolean(formik.errors.designation)}
                                    helperText={formik.touched.designation && formik.errors.designation}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="Qualification"
                                    name="qualification"
                                    value={formik.values.qualification}
                                    onChange={formik.handleChange}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="Specialization"
                                    name="specialization"
                                    value={formik.values.specialization}
                                    onChange={formik.handleChange}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    type="date"
                                    label="Date of Joining"
                                    name="dateOfJoining"
                                    value={formik.values.dateOfJoining}
                                    onChange={formik.handleChange}
                                    error={formik.touched.dateOfJoining && Boolean(formik.errors.dateOfJoining)}
                                    helperText={formik.touched.dateOfJoining && formik.errors.dateOfJoining}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    select
                                    label="Employment Type"
                                    name="employmentType"
                                    value={formik.values.employmentType}
                                    onChange={formik.handleChange}
                                >
                                    <MenuItem value="PERMANENT">Permanent</MenuItem>
                                    <MenuItem value="CONTRACT">Contract</MenuItem>
                                    <MenuItem value="TEMPORARY">Temporary</MenuItem>
                                    <MenuItem value="VISITING">Visiting</MenuItem>
                                </TextField>
                            </Grid>

                            {/* Personal Information */}
                            <Grid item xs={12}>
                                <Typography variant="subtitle1" fontWeight={600} gutterBottom sx={{ mt: 2 }}>
                                    Personal Information
                                </Typography>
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
                                    select
                                    label="Marital Status"
                                    name="maritalStatus"
                                    value={formik.values.maritalStatus}
                                    onChange={formik.handleChange}
                                >
                                    <MenuItem value="SINGLE">Single</MenuItem>
                                    <MenuItem value="MARRIED">Married</MenuItem>
                                    <MenuItem value="DIVORCED">Divorced</MenuItem>
                                    <MenuItem value="WIDOWED">Widowed</MenuItem>
                                </TextField>
                            </Grid>

                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Address"
                                    name="address"
                                    multiline
                                    rows={2}
                                    value={formik.values.address}
                                    onChange={formik.handleChange}
                                />
                            </Grid>

                            <Grid item xs={12} sm={4}>
                                <TextField
                                    fullWidth
                                    label="City"
                                    name="city"
                                    value={formik.values.city}
                                    onChange={formik.handleChange}
                                />
                            </Grid>

                            <Grid item xs={12} sm={4}>
                                <TextField
                                    fullWidth
                                    label="State"
                                    name="state"
                                    value={formik.values.state}
                                    onChange={formik.handleChange}
                                />
                            </Grid>

                            <Grid item xs={12} sm={4}>
                                <TextField
                                    fullWidth
                                    label="Pincode"
                                    name="pincode"
                                    value={formik.values.pincode}
                                    onChange={formik.handleChange}
                                />
                            </Grid>

                            {/* Emergency Contact */}
                            <Grid item xs={12}>
                                <Typography variant="subtitle1" fontWeight={600} gutterBottom sx={{ mt: 2 }}>
                                    Emergency Contact
                                </Typography>
                            </Grid>

                            <Grid item xs={12} sm={4}>
                                <TextField
                                    fullWidth
                                    label="Emergency Contact Name"
                                    name="emergencyContactName"
                                    value={formik.values.emergencyContactName}
                                    onChange={formik.handleChange}
                                />
                            </Grid>

                            <Grid item xs={12} sm={4}>
                                <TextField
                                    fullWidth
                                    label="Emergency Contact Phone"
                                    name="emergencyContactPhone"
                                    value={formik.values.emergencyContactPhone}
                                    onChange={formik.handleChange}
                                />
                            </Grid>

                            <Grid item xs={12} sm={4}>
                                <TextField
                                    fullWidth
                                    label="Relation"
                                    name="emergencyContactRelation"
                                    value={formik.values.emergencyContactRelation}
                                    onChange={formik.handleChange}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    select
                                    label="Status"
                                    name="status"
                                    value={formik.values.status}
                                    onChange={formik.handleChange}
                                >
                                    <MenuItem value="ACTIVE">Active</MenuItem>
                                    <MenuItem value="ON_LEAVE">On Leave</MenuItem>
                                    <MenuItem value="RESIGNED">Resigned</MenuItem>
                                    <MenuItem value="RETIRED">Retired</MenuItem>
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
        </Container>
    );
};

export default StaffList;
