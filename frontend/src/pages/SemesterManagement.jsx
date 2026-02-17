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
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    IconButton,
    Box,
    Chip,
    Alert,
    FormControlLabel,
    Switch,
    MenuItem,
    Select,
    FormControl,
    InputLabel,
} from '@mui/material';
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
} from '@mui/icons-material';
import api from '../services/api';

const SemesterManagement = () => {
    const [semesters, setSemesters] = useState([]);
    const [academicYears, setAcademicYears] = useState([]);
    const [openDialog, setOpenDialog] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [currentSemester, setCurrentSemester] = useState({
        academicYearId: '',
        name: '',
        semesterNumber: '',
        startDate: '',
        endDate: '',
        isCurrent: false,
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        fetchSemesters();
        fetchAcademicYears();
    }, []);

    const fetchSemesters = async () => {
        try {
            const response = await api.get('/semesters');
            setSemesters(response.data);
        } catch (err) {
            setError('Failed to fetch semesters');
        }
    };

    const fetchAcademicYears = async () => {
        try {
            const response = await api.get('/academic-years');
            setAcademicYears(response.data);
        } catch (err) {
            console.error('Failed to fetch academic years', err);
        }
    };

    const handleOpenDialog = (semester = null) => {
        if (semester) {
            setCurrentSemester(semester);
            setEditMode(true);
        } else {
            setCurrentSemester({
                academicYearId: '',
                name: '',
                semesterNumber: '',
                startDate: '',
                endDate: '',
                isCurrent: false,
            });
            setEditMode(false);
        }
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setCurrentSemester({
            academicYearId: '',
            name: '',
            semesterNumber: '',
            startDate: '',
            endDate: '',
            isCurrent: false,
        });
        setError('');
    };

    const handleSave = async () => {
        try {
            if (editMode) {
                await api.put(`/semesters/${currentSemester.id}`, currentSemester);
                setSuccess('Semester updated successfully');
            } else {
                await api.post('/semesters', currentSemester);
                setSuccess('Semester created successfully');
            }
            fetchSemesters();
            handleCloseDialog();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save semester');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this semester?')) {
            try {
                await api.delete(`/semesters/${id}`);
                setSuccess('Semester deleted successfully');
                fetchSemesters();
                setTimeout(() => setSuccess(''), 3000);
            } catch (err) {
                setError('Failed to delete semester');
            }
        }
    };

    const getAcademicYearName = (id) => {
        const year = academicYears.find(y => y.id === id);
        return year ? year.year : 'N/A';
    };

    return (
        <Container maxWidth="lg">
            <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h4">Semester Management</Typography>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => handleOpenDialog()}
                >
                    Add Semester
                </Button>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
            {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>{success}</Alert>}

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell><strong>Academic Year</strong></TableCell>
                            <TableCell><strong>Semester</strong></TableCell>
                            <TableCell><strong>Number</strong></TableCell>
                            <TableCell><strong>Start Date</strong></TableCell>
                            <TableCell><strong>End Date</strong></TableCell>
                            <TableCell><strong>Status</strong></TableCell>
                            <TableCell align="right"><strong>Actions</strong></TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {semesters.map((semester) => (
                            <TableRow key={semester.id}>
                                <TableCell>{getAcademicYearName(semester.academicYearId)}</TableCell>
                                <TableCell>{semester.name}</TableCell>
                                <TableCell>{semester.semesterNumber}</TableCell>
                                <TableCell>{new Date(semester.startDate).toLocaleDateString()}</TableCell>
                                <TableCell>{new Date(semester.endDate).toLocaleDateString()}</TableCell>
                                <TableCell>
                                    {semester.isCurrent && <Chip label="Current" color="primary" size="small" />}
                                </TableCell>
                                <TableCell align="right">
                                    <IconButton
                                        color="primary"
                                        onClick={() => handleOpenDialog(semester)}
                                    >
                                        <EditIcon />
                                    </IconButton>
                                    <IconButton
                                        color="error"
                                        onClick={() => handleDelete(semester.id)}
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
                <DialogTitle>{editMode ? 'Edit Semester' : 'Add Semester'}</DialogTitle>
                <DialogContent>
                    <FormControl fullWidth margin="normal">
                        <InputLabel>Academic Year</InputLabel>
                        <Select
                            value={currentSemester.academicYearId}
                            onChange={(e) => setCurrentSemester({ ...currentSemester, academicYearId: e.target.value })}
                            label="Academic Year"
                        >
                            {academicYears.map((year) => (
                                <MenuItem key={year.id} value={year.id}>
                                    {year.year}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                    <TextField
                        fullWidth
                        label="Semester Name"
                        value={currentSemester.name}
                        onChange={(e) => setCurrentSemester({ ...currentSemester, name: e.target.value })}
                        margin="normal"
                        placeholder="e.g., Semester 1"
                    />
                    <TextField
                        fullWidth
                        label="Semester Number"
                        type="number"
                        value={currentSemester.semesterNumber}
                        onChange={(e) => setCurrentSemester({ ...currentSemester, semesterNumber: parseInt(e.target.value) })}
                        margin="normal"
                    />
                    <TextField
                        fullWidth
                        label="Start Date"
                        type="date"
                        value={currentSemester.startDate}
                        onChange={(e) => setCurrentSemester({ ...currentSemester, startDate: e.target.value })}
                        margin="normal"
                        InputLabelProps={{ shrink: true }}
                    />
                    <TextField
                        fullWidth
                        label="End Date"
                        type="date"
                        value={currentSemester.endDate}
                        onChange={(e) => setCurrentSemester({ ...currentSemester, endDate: e.target.value })}
                        margin="normal"
                        InputLabelProps={{ shrink: true }}
                    />
                    <FormControlLabel
                        control={
                            <Switch
                                checked={currentSemester.isCurrent}
                                onChange={(e) => setCurrentSemester({ ...currentSemester, isCurrent: e.target.checked })}
                            />
                        }
                        label="Set as Current Semester"
                        sx={{ mt: 2 }}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog}>Cancel</Button>
                    <Button onClick={handleSave} variant="contained">
                        {editMode ? 'Update' : 'Create'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};

export default SemesterManagement;
