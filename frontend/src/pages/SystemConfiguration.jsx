import React, { useState, useEffect } from 'react';
import {
    Container,
    Typography,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Button,
    Box,
    Alert,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
} from '@mui/material';
import {
    Edit as EditIcon,
    Save as SaveIcon,
    Add as AddIcon,
    Delete as DeleteIcon,
} from '@mui/icons-material';
import api from '../services/api';

const SystemConfiguration = () => {
    const [configs, setConfigs] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [editValue, setEditValue] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [openDialog, setOpenDialog] = useState(false);
    const [newConfig, setNewConfig] = useState({
        configKey: '',
        configValue: '',
        description: '',
    });

    useEffect(() => {
        fetchConfigs();
    }, []);

    const fetchConfigs = async () => {
        try {
            const response = await api.get('/system-config');
            setConfigs(response.data);
        } catch (err) {
            setError('Failed to fetch system configurations');
        }
    };

    const handleEdit = (config) => {
        setEditingId(config.id);
        setEditValue(config.configValue);
    };

    const handleSave = async (id) => {
        try {
            await api.put(`/system-config/${id}`, { configValue: editValue });
            setSuccess('Configuration updated successfully');
            fetchConfigs();
            setEditingId(null);
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError('Failed to update configuration');
        }
    };

    const handleAddConfig = async () => {
        try {
            await api.post('/system-config', newConfig);
            setSuccess('Configuration added successfully');
            fetchConfigs();
            setOpenDialog(false);
            setNewConfig({ configKey: '', configValue: '', description: '' });
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to add configuration');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this configuration?')) {
            try {
                await api.delete(`/system-config/${id}`);
                setSuccess('Configuration deleted successfully');
                fetchConfigs();
                setTimeout(() => setSuccess(''), 3000);
            } catch (err) {
                setError('Failed to delete configuration');
            }
        }
    };

    return (
        <Container maxWidth="lg">
            <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h4">System Configuration</Typography>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => setOpenDialog(true)}
                >
                    Add Configuration
                </Button>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
            {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>{success}</Alert>}

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell><strong>Configuration Key</strong></TableCell>
                            <TableCell><strong>Value</strong></TableCell>
                            <TableCell><strong>Description</strong></TableCell>
                            <TableCell align="right"><strong>Actions</strong></TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {configs.map((config) => (
                            <TableRow key={config.id}>
                                <TableCell>{config.configKey}</TableCell>
                                <TableCell>
                                    {editingId === config.id ? (
                                        <TextField
                                            size="small"
                                            value={editValue}
                                            onChange={(e) => setEditValue(e.target.value)}
                                            fullWidth
                                        />
                                    ) : (
                                        config.configValue
                                    )}
                                </TableCell>
                                <TableCell>{config.description}</TableCell>
                                <TableCell align="right">
                                    {editingId === config.id ? (
                                        <IconButton
                                            color="success"
                                            onClick={() => handleSave(config.id)}
                                        >
                                            <SaveIcon />
                                        </IconButton>
                                    ) : (
                                        <IconButton
                                            color="primary"
                                            onClick={() => handleEdit(config)}
                                        >
                                            <EditIcon />
                                        </IconButton>
                                    )}
                                    <IconButton
                                        color="error"
                                        onClick={() => handleDelete(config.id)}
                                    >
                                        <DeleteIcon />
                                    </IconButton>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Add Configuration</DialogTitle>
                <DialogContent>
                    <TextField
                        fullWidth
                        label="Configuration Key"
                        value={newConfig.configKey}
                        onChange={(e) => setNewConfig({ ...newConfig, configKey: e.target.value })}
                        margin="normal"
                    />
                    <TextField
                        fullWidth
                        label="Configuration Value"
                        value={newConfig.configValue}
                        onChange={(e) => setNewConfig({ ...newConfig, configValue: e.target.value })}
                        margin="normal"
                    />
                    <TextField
                        fullWidth
                        label="Description"
                        value={newConfig.description}
                        onChange={(e) => setNewConfig({ ...newConfig, description: e.target.value })}
                        margin="normal"
                        multiline
                        rows={2}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
                    <Button onClick={handleAddConfig} variant="contained">Add</Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};

export default SystemConfiguration;
