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
    CheckCircle as ApproveIcon,
    Cancel as RejectIcon,
    Pending as PendingIcon,
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import examinationService from '../services/examinationService';

const ApprovalWorkflow = () => {
    const [tabValue, setTabValue] = useState(0);
    const [pendingApprovals, setPendingApprovals] = useState([]);
    const [myApprovals, setMyApprovals] = useState([]);
    const [openDialog, setOpenDialog] = useState(false);
    const [selectedApproval, setSelectedApproval] = useState(null);
    const [approvalAction, setApprovalAction] = useState('');
    const [comments, setComments] = useState('');
    const [stats, setStats] = useState({
        pending: 0,
        approved: 0,
        rejected: 0,
    });

    useEffect(() => {
        fetchApprovals();
    }, []);

    const fetchApprovals = async () => {
        try {
            const [pendingRes, myApprovalsRes] = await Promise.all([
                examinationService.getPendingApprovals(),
                // Fetch approvals where current user is approver
                examinationService.getApprovalsByApprover(getCurrentUserId()),
            ]);

            setPendingApprovals(pendingRes.data);
            setMyApprovals(myApprovalsRes.data);

            // Calculate stats
            const approved = myApprovalsRes.data.filter(a => a.status === 'APPROVED').length;
            const rejected = myApprovalsRes.data.filter(a => a.status === 'REJECTED').length;
            setStats({
                pending: pendingRes.data.length,
                approved,
                rejected,
            });
        } catch (error) {
            toast.error('Failed to fetch approvals');
        }
    };

    const getCurrentUserId = () => {
        // Get from auth context or localStorage
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        return user.id;
    };

    const handleOpenDialog = (approval, action) => {
        setSelectedApproval(approval);
        setApprovalAction(action);
        setComments('');
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setSelectedApproval(null);
        setApprovalAction('');
        setComments('');
    };

    const handleProcessApproval = async () => {
        try {
            const request = {
                examSubjectId: selectedApproval.examSubject.id,
                approvalLevel: selectedApproval.approvalLevel,
                status: approvalAction,
                comments,
            };

            await examinationService.processApproval(selectedApproval.id, request);
            toast.success(`Marks ${approvalAction.toLowerCase()} successfully`);
            handleCloseDialog();
            fetchApprovals();
        } catch (error) {
            toast.error('Failed to process approval');
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'PENDING': return 'warning';
            case 'APPROVED': return 'success';
            case 'REJECTED': return 'error';
            default: return 'default';
        }
    };

    const getLevelColor = (level) => {
        switch (level) {
            case 'FACULTY': return 'info';
            case 'HOD': return 'warning';
            case 'EXAM_CELL': return 'success';
            default: return 'default';
        }
    };

    const renderApprovalTable = (approvals, showActions = false) => (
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
                        <TableCell sx={{ fontWeight: 600 }}>Subject</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Faculty</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Level</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
                        {showActions && <TableCell align="right" sx={{ fontWeight: 600 }}>Actions</TableCell>}
                    </TableRow>
                </TableHead>
                <TableBody>
                    {approvals.map((approval) => (
                        <TableRow
                            key={approval.id}
                            sx={{
                                '&:hover': { bgcolor: 'action.hover' },
                                transition: 'background-color 0.2s',
                            }}
                        >
                            <TableCell>
                                <Typography variant="body2" fontWeight={600}>
                                    {approval.examSubject?.examination?.examName}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                    {approval.examSubject?.examination?.examCode}
                                </Typography>
                            </TableCell>
                            <TableCell>{approval.examSubject?.subject?.name}</TableCell>
                            <TableCell>
                                {approval.examSubject?.faculty ?
                                    `${approval.examSubject.faculty.firstName} ${approval.examSubject.faculty.lastName}` :
                                    'N/A'
                                }
                            </TableCell>
                            <TableCell>
                                <Chip
                                    label={approval.approvalLevel}
                                    color={getLevelColor(approval.approvalLevel)}
                                    size="small"
                                />
                            </TableCell>
                            <TableCell>
                                <Chip
                                    label={approval.status}
                                    color={getStatusColor(approval.status)}
                                    size="small"
                                />
                            </TableCell>
                            <TableCell>
                                {approval.approvedAt ?
                                    new Date(approval.approvedAt).toLocaleDateString() :
                                    'Pending'
                                }
                            </TableCell>
                            {showActions && approval.status === 'PENDING' && (
                                <TableCell align="right">
                                    <Button
                                        size="small"
                                        variant="outlined"
                                        color="success"
                                        startIcon={<ApproveIcon />}
                                        onClick={() => handleOpenDialog(approval, 'APPROVED')}
                                        sx={{
                                            mr: 1,
                                            textTransform: 'none',
                                            borderRadius: 2,
                                        }}
                                    >
                                        Approve
                                    </Button>
                                    <Button
                                        size="small"
                                        variant="outlined"
                                        color="error"
                                        startIcon={<RejectIcon />}
                                        onClick={() => handleOpenDialog(approval, 'REJECTED')}
                                        sx={{
                                            textTransform: 'none',
                                            borderRadius: 2,
                                        }}
                                    >
                                        Reject
                                    </Button>
                                </TableCell>
                            )}
                            {!showActions && (
                                <TableCell>
                                    {approval.comments && (
                                        <Typography variant="caption" color="text.secondary">
                                            {approval.comments}
                                        </Typography>
                                    )}
                                </TableCell>
                            )}
                        </TableRow>
                    ))}
                    {approvals.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={showActions ? 7 : 7} align="center" sx={{ py: 8 }}>
                                <Typography color="text.secondary">
                                    No approvals found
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
            <Box sx={{ mb: 4 }}>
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
                    Marks Approval Workflow
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    Review and approve marks submitted by faculty
                </Typography>
            </Box>

            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} md={4}>
                    <Card
                        sx={{
                            borderRadius: 3,
                            border: '2px solid',
                            borderColor: 'warning.light',
                            background: 'linear-gradient(135deg, #fff9e6 0%, #fff 100%)',
                        }}
                    >
                        <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                <PendingIcon sx={{ color: 'warning.main', mr: 1 }} />
                                <Typography variant="caption" color="text.secondary">
                                    Pending Approvals
                                </Typography>
                            </Box>
                            <Typography variant="h3" fontWeight={700} color="warning.main">
                                {stats.pending}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} md={4}>
                    <Card
                        sx={{
                            borderRadius: 3,
                            border: '2px solid',
                            borderColor: 'success.light',
                            background: 'linear-gradient(135deg, #e6f9f0 0%, #fff 100%)',
                        }}
                    >
                        <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                <ApproveIcon sx={{ color: 'success.main', mr: 1 }} />
                                <Typography variant="caption" color="text.secondary">
                                    Approved
                                </Typography>
                            </Box>
                            <Typography variant="h3" fontWeight={700} color="success.main">
                                {stats.approved}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} md={4}>
                    <Card
                        sx={{
                            borderRadius: 3,
                            border: '2px solid',
                            borderColor: 'error.light',
                            background: 'linear-gradient(135deg, #ffe6e6 0%, #fff 100%)',
                        }}
                    >
                        <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                <RejectIcon sx={{ color: 'error.main', mr: 1 }} />
                                <Typography variant="caption" color="text.secondary">
                                    Rejected
                                </Typography>
                            </Box>
                            <Typography variant="h3" fontWeight={700} color="error.main">
                                {stats.rejected}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            <Tabs
                value={tabValue}
                onChange={(e, newValue) => setTabValue(newValue)}
                sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}
            >
                <Tab label="Pending Approvals" sx={{ textTransform: 'none', fontWeight: 600 }} />
                <Tab label="My Approvals" sx={{ textTransform: 'none', fontWeight: 600 }} />
            </Tabs>

            {tabValue === 0 && renderApprovalTable(pendingApprovals, true)}
            {tabValue === 1 && renderApprovalTable(myApprovals, false)}

            <Dialog
                open={openDialog}
                onClose={handleCloseDialog}
                maxWidth="sm"
                fullWidth
                PaperProps={{ sx: { borderRadius: 3 } }}
            >
                <DialogTitle sx={{ fontWeight: 600, fontSize: '1.5rem' }}>
                    {approvalAction === 'APPROVED' ? 'Approve Marks' : 'Reject Marks'}
                </DialogTitle>
                <DialogContent dividers>
                    {selectedApproval && (
                        <>
                            <Typography variant="body2" color="text.secondary" gutterBottom>
                                Examination: {selectedApproval.examSubject?.examination?.examName}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" gutterBottom>
                                Subject: {selectedApproval.examSubject?.subject?.name}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                                Approval Level: {selectedApproval.approvalLevel}
                            </Typography>

                            <TextField
                                fullWidth
                                multiline
                                rows={4}
                                label="Comments"
                                value={comments}
                                onChange={(e) => setComments(e.target.value)}
                                placeholder={approvalAction === 'APPROVED' ?
                                    'Add approval comments (optional)' :
                                    'Please provide reason for rejection (required)'
                                }
                                required={approvalAction === 'REJECTED'}
                            />
                        </>
                    )}
                </DialogContent>
                <DialogActions sx={{ p: 3 }}>
                    <Button onClick={handleCloseDialog} sx={{ textTransform: 'none' }}>
                        Cancel
                    </Button>
                    <Button
                        variant="contained"
                        onClick={handleProcessApproval}
                        disabled={approvalAction === 'REJECTED' && !comments}
                        sx={{
                            background: approvalAction === 'APPROVED' ?
                                'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)' :
                                'linear-gradient(135deg, #eb3349 0%, #f45c43 100%)',
                            textTransform: 'none',
                            px: 3,
                        }}
                    >
                        {approvalAction === 'APPROVED' ? 'Approve' : 'Reject'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};

export default ApprovalWorkflow;
