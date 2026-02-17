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
} from '@mui/material';
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
} from '@mui/icons-material';
import api from '../services/api';

const AcademicYearManagement = () => {
    const [academicYears, setAcademicYears] = useState([]);
    const [openDialog, setOpenDialog] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [currentYear, setCurrentYear] = useState({
        year: '',
        startDate: '',
        endDate: '',
        isCurrent: false,
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        fetchAcademicYears();
    }, []);

    const fetchAcademicYears = async () => {
        try {
            const response = await api.get('/academic-years');
            setAcademicYears(response.data);
        } catch (err) {
            setError('Failed to fetch academic years');
        }
    };

    const handleOpenDialog = (year = null) => {
        if (year) {
            setCurrentYear(year);
            setEditMode(true);
        } else {
            setCurrentYear({
                year: '',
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
        setCurrentYear({
            year: '',
            startDate: '',
            endDate: '',
            isCurrent: false,
        });
        setError('');
    };

    const handleSave = async () => {
        try {
            if (editMode) {
                await api.put(`/academic-years/${currentYear.id}`, currentYear);
                setSuccess('Academic year updated successfully');
            } else {
                await api.post('/academic-years', currentYear);
                setSuccess('Academic year created successfully');
            }
            fetchAcademicYears();
            handleCloseDialog();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save academic year');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this academic year?')) {
            try {
                await api.delete(`/academic-years/${id}`);
                setSuccess('Academic year deleted successfully');
                fetchAcademicYears();
                setTimeout(() => setSuccess(''), 3000);
            } catch (err) {
                setError('Failed to delete academic year');
            }
        }
    };

    const handleSetCurrent = async (id) => {
        try {
            await api.put(`/academic-years/${id}/set-current`);
            setSuccess('Current academic year updated');
            fetchAcademicYears();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError('Failed to set current academic year');
        }
    };

    return (
        <Container maxWidth="lg">
            <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h4">Academic Year Management</Typography>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => handleOpenDialog()}
                >
                    Add Academic Year
                </Button>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
            {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>{success}</Alert>}

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell><strong>Year</strong></TableCell>
                            <TableCell><strong>Start Date</strong></TableCell>
                            <TableCell><strong>End Date</strong></TableCell>
                            <TableCell><strong>Status</strong></TableCell>
                            <TableCell align="right"><strong>Actions</strong></TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {academicYears.map((year) => (
                            <TableRow key={year.id}>
                                <TableCell>{year.year}</TableCell>
                                <TableCell>{new Date(year.startDate).toLocaleDateString()}</TableCell>
                                <TableCell>{new Date(year.endDate).toLocaleDateString()}</TableCell>
                                <TableCell>
                                    {year.isCurrent ? (
                                        <Chip label="Current" color="primary" size="small" />
                                    ) : (
                                        <Button
                                            size="small"
                                            onClick={() => handleSetCurrent(year.id)}
                                        >
                                            Set as Current
                                        </Button>
                                    )}
                                </TableCell>
                                <TableCell align="right">
                                    <IconButton
                                        color="primary"
                                        onClick={() => handleOpenDialog(year)}
                                    >
                                        <EditIcon />
                                    </IconButton>
                                    <IconButton
                                        color="error"
                                        onClick={() => handleDelete(year.id)}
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
                <DialogTitle>{editMode ? 'Edit Academic Year' : 'Add Academic Year'}</DialogTitle>
                <DialogContent>
                    <TextField
                        fullWidth
                        label="Year (e.g., 2025-2026)"
                        value={currentYear.year}
                        onChange={(e) => setCurrentYear({ ...currentYear, year: e.target.value })}
                        margin="normal"
                    />
                    <TextField
                        fullWidth
                        label="Start Date"
                        type="date"
                        value={currentYear.startDate}
                        onChange={(e) => setCurrentYear({ ...currentYear, startDate: e.target.value })}
                        margin="normal"
                        InputLabelProps={{ shrink: true }}
                    />
                    <TextField
                        fullWidth
                        label="End Date"
                        type="date"
                        value={currentYear.endDate}
                        onChange={(e) => setCurrentYear({ ...currentYear, endDate: e.target.value })}
                        margin="normal"
                        InputLabelProps={{ shrink: true }}
                    />
                    <FormControlLabel
                        control={
                            <Switch
                                checked={currentYear.isCurrent}
                                onChange={(e) => setCurrentYear({ ...currentYear, isCurrent: e.target.checked })}
                            />
                        }
                        label="Set as Current Year"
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

export default AcademicYearManagement;
