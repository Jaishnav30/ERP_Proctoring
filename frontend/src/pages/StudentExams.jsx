import React, { useState, useEffect } from 'react';
import {
    Container,
    Typography,
    Card,
    CardContent,
    Grid,
    Button,
    Chip,
    Box,
    Alert
} from '@mui/material';
import {
    Assignment as AssignmentIcon,
    AccessTime as TimeIcon,
    CheckCircle as CheckCircleIcon,
    Warning as WarningIcon,
    PlayArrow as StartIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const StudentExams = () => {
    const [exams, setExams] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        fetchMyExams();
    }, []);

    const fetchMyExams = async () => {
        try {
            const response = await api.get('/exam-submissions/my-exams');
            setExams(response.data);
            setLoading(false);
        } catch (err) {
            setError('Failed to load exams');
            setLoading(false);
        }
    };

    const getStatusChip = (exam) => {
        if (exam.submission) {
            const status = exam.submission.status;
            if (status === 'SUBMITTED' || status === 'AUTO_SUBMITTED') {
                return <Chip label="Submitted" color="success" icon={<CheckCircleIcon />} />;
            }
            if (status === 'IN_PROGRESS') {
                return <Chip label="In Progress" color="warning" icon={<WarningIcon />} />;
            }
            if (status === 'EVALUATED') {
                return <Chip label="Evaluated" color="info" />;
            }
        }
        if (exam.canStart) {
            return <Chip label="Available" color="primary" />;
        }
        return <Chip label="Not Available" color="default" />;
    };

    const formatDateTime = (dateTime) => {
        return new Date(dateTime).toLocaleString('en-IN', {
            dateStyle: 'medium',
            timeStyle: 'short'
        });
    };

    const handleStartExam = (examId) => {
        navigate(`/student/take-exam/${examId}`);
    };

    const handleResumeExam = (assignment, submission) => {
        navigate(`/student/take-exam/${assignment.id}`, { state: { submissionId: submission.id } });
    };

    if (loading) return <Container><Typography>Loading exams...</Typography></Container>;

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Typography variant="h4" gutterBottom>
                <AssignmentIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                My Exams
            </Typography>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            <Grid container spacing={3}>
                {exams.map((exam) => (
                    <Grid item xs={12} md={6} key={exam.assignment.id}>
                        <Card elevation={3}>
                            <CardContent>
                                <Box display="flex" justifyContent="space-between" alignItems="start" mb={2}>
                                    <Typography variant="h6" component="div">
                                        {exam.assignment.title}
                                    </Typography>
                                    {getStatusChip(exam)}
                                </Box>

                                <Typography variant="body2" color="text.secondary" paragraph>
                                    {exam.assignment.description}
                                </Typography>

                                <Box sx={{ mb: 2 }}>
                                    <Typography variant="body2" display="flex" alignItems="center" gutterBottom>
                                        <TimeIcon sx={{ fontSize: 16, mr: 0.5 }} />
                                        Duration: {exam.assignment.durationMinutes} minutes
                                    </Typography>
                                    <Typography variant="body2" gutterBottom>
                                        Total Marks: {exam.assignment.totalMarks}
                                    </Typography>
                                    <Typography variant="body2" gutterBottom>
                                        Passing Marks: {exam.assignment.passingMarks}
                                    </Typography>
                                    <Typography variant="body2" gutterBottom>
                                        Available: {formatDateTime(exam.assignment.startTime)} - {formatDateTime(exam.assignment.endTime)}
                                    </Typography>
                                </Box>

                                {exam.assignment.cameraRequired && (
                                    <Alert severity="info" sx={{ mb: 2 }}>
                                        <strong>Camera monitoring is mandatory</strong> for this exam
                                    </Alert>
                                )}

                                <Box>
                                    {exam.submission && exam.submission.status === 'IN_PROGRESS' && (
                                        <Button
                                            variant="contained"
                                            color="warning"
                                            fullWidth
                                            onClick={() => handleResumeExam(exam.assignment, exam.submission)}
                                        >
                                            Resume Exam
                                        </Button>
                                    )}
                                    {exam.canStart && !exam.submission && (
                                        <Button
                                            variant="contained"
                                            color="primary"
                                            fullWidth
                                            startIcon={<StartIcon />}
                                            onClick={() => handleStartExam(exam.assignment.id)}
                                        >
                                            Start Exam
                                        </Button>
                                    )}
                                    {exam.submission && (exam.submission.status === 'SUBMITTED' || exam.submission.status === 'EVALUATED') && (
                                        <Box>
                                            {exam.submission.obtainedMarks !== null && (
                                                <Typography variant="h6" color="primary" textAlign="center">
                                                    Score: {exam.submission.obtainedMarks} / {exam.assignment.totalMarks}
                                                </Typography>
                                            )}
                                        </Box>
                                    )}
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>
                ))}

                {exams.length === 0 && (
                    <Grid item xs={12}>
                        <Alert severity="info">No exams available at the moment</Alert>
                    </Grid>
                )}
            </Grid>
        </Container>
    );
};

export default StudentExams;
