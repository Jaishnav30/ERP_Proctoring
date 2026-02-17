import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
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
    TextField,
    Box,
    Chip,
    Grid,
    Card,
    CardContent,
    Tabs,
    Tab,
    MenuItem,
    Checkbox,
    FormControlLabel,
} from '@mui/material';
import { Save as SaveIcon, CheckCircle as ApproveIcon } from '@mui/icons-material';
import { toast } from 'react-toastify';
import examinationService from '../services/examinationService';
import studentService from '../services/studentService';

const MarksEntry = () => {
    const { examId } = useParams();
    const [examination, setExamination] = useState(null);
    const [subjects, setSubjects] = useState([]);
    const [selectedSubjectId, setSelectedSubjectId] = useState('');
    const [students, setStudents] = useState([]);
    const [marks, setMarks] = useState({});
    const [absentStudents, setAbsentStudents] = useState(new Set());
    const [tabValue, setTabValue] = useState(0);

    useEffect(() => {
        fetchExamination();
    }, [examId]);

    useEffect(() => {
        if (selectedSubjectId) {
            fetchStudentsForSubject();
        }
    }, [selectedSubjectId]);

    const fetchExamination = async () => {
        try {
            const response = await examinationService.getExaminationById(examId);
            setExamination(response.data);
            // Fetch subjects for this examination
            // Assuming we have an endpoint to get exam subjects
        } catch (error) {
            toast.error('Failed to fetch examination details');
        }
    };

    const fetchStudentsForSubject = async () => {
        try {
            // Fetch students enrolled in this subject
            const response = await studentService.getAllStudents();
            setStudents(response.data);

            // Fetch existing marks for this exam subject
            const marksResponse = await examinationService.getMarksByExamSubject(selectedSubjectId);
            const existingMarks = {};
            const absent = new Set();

            marksResponse.data.forEach(mark => {
                existingMarks[mark.student.id] = {
                    id: mark.id,
                    marksObtained: mark.marksObtained,
                    grade: mark.grade,
                    remarks: mark.remarks,
                };
                if (mark.isAbsent) {
                    absent.add(mark.student.id);
                }
            });

            setMarks(existingMarks);
            setAbsentStudents(absent);
        } catch (error) {
            toast.error('Failed to fetch students or marks');
        }
    };

    const handleMarksChange = (studentId, value) => {
        setMarks(prev => ({
            ...prev,
            [studentId]: {
                ...prev[studentId],
                marksObtained: value,
            }
        }));
    };

    const handleRemarksChange = (studentId, value) => {
        setMarks(prev => ({
            ...prev,
            [studentId]: {
                ...prev[studentId],
                remarks: value,
            }
        }));
    };

    const handleAbsentToggle = (studentId) => {
        setAbsentStudents(prev => {
            const newSet = new Set(prev);
            if (newSet.has(studentId)) {
                newSet.delete(studentId);
            } else {
                newSet.add(studentId);
            }
            return newSet;
        });
    };

    const handleSaveMarks = async () => {
        try {
            const marksData = students.map(student => ({
                examSubjectId: parseInt(selectedSubjectId),
                studentId: student.id,
                marksObtained: absentStudents.has(student.id) ? 0 : (marks[student.id]?.marksObtained || 0),
                isAbsent: absentStudents.has(student.id),
                remarks: marks[student.id]?.remarks || '',
            }));

            await examinationService.enterBulkMarks(marksData);
            toast.success('Marks saved successfully');
            fetchStudentsForSubject(); // Refresh to show grades
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to save marks');
        }
    };

    const handleSubmitForApproval = async () => {
        try {
            await examinationService.submitForApproval(selectedSubjectId, 'FACULTY');
            toast.success('Submitted for HOD approval');
        } catch (error) {
            toast.error('Failed to submit for approval');
        }
    };

    const calculateGrade = (marksObtained) => {
        if (!examination) return '';
        const percentage = (marksObtained / examination.maxMarks) * 100;

        if (percentage >= 90) return 'O';
        if (percentage >= 80) return 'A+';
        if (percentage >= 70) return 'A';
        if (percentage >= 60) return 'B+';
        if (percentage >= 55) return 'B';
        if (percentage >= 50) return 'C';
        if (percentage >= 40) return 'P';
        return 'F';
    };

    if (!examination) {
        return (
            <Container>
                <Typography>Loading...</Typography>
            </Container>
        );
    }

    return (
        <Container maxWidth="lg">
            <Box sx={{ mb: 4 }}>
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
                    Marks Entry
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    {examination.examName}
                </Typography>
            </Box>

            <Grid container spacing={3} sx={{ mb: 3 }}>
                <Grid item xs={12} md={3}>
                    <Card sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                        <CardContent>
                            <Typography variant="caption" color="text.secondary">
                                Academic Year
                            </Typography>
                            <Typography variant="h6">
                                {examination.academicYear?.year}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} md={3}>
                    <Card sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                        <CardContent>
                            <Typography variant="caption" color="text.secondary">
                                Semester
                            </Typography>
                            <Typography variant="h6">
                                {examination.semester?.name}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} md={3}>
                    <Card sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                        <CardContent>
                            <Typography variant="caption" color="text.secondary">
                                Max Marks
                            </Typography>
                            <Typography variant="h6">
                                {examination.maxMarks}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} md={3}>
                    <Card sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                        <CardContent>
                            <Typography variant="caption" color="text.secondary">
                                Status
                            </Typography>
                            <Chip
                                label={examination.isFrozen ? 'Frozen' : 'Active'}
                                color={examination.isFrozen ? 'secondary' : 'success'}
                                size="small"
                                sx={{ mt: 1 }}
                            />
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            <Paper sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', mb: 3, p: 2 }}>
                <TextField
                    fullWidth
                    select
                    label="Select Subject"
                    value={selectedSubjectId}
                    onChange={(e) => setSelectedSubjectId(e.target.value)}
                    sx={{ mb: 2 }}
                >
                    {subjects.map(subject => (
                        <MenuItem key={subject.id} value={subject.id}>
                            {subject.name} ({subject.code})
                        </MenuItem>
                    ))}
                </TextField>

                {selectedSubjectId && (
                    <>
                        <TableContainer>
                            <Table>
                                <TableHead sx={{ bgcolor: 'grey.50' }}>
                                    <TableRow>
                                        <TableCell sx={{ fontWeight: 600 }}>Roll No</TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>Student Name</TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>Marks</TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>Grade</TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>Remarks</TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>Absent</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {students.map(student => {
                                        const isAbsent = absentStudents.has(student.id);
                                        const studentMarks = marks[student.id]?.marksObtained || 0;
                                        const grade = isAbsent ? 'AB' : (marks[student.id]?.grade || calculateGrade(studentMarks));

                                        return (
                                            <TableRow key={student.id}>
                                                <TableCell>{student.rollNumber}</TableCell>
                                                <TableCell>
                                                    {student.firstName} {student.lastName}
                                                </TableCell>
                                                <TableCell>
                                                    <TextField
                                                        type="number"
                                                        size="small"
                                                        value={isAbsent ? '' : studentMarks}
                                                        onChange={(e) => handleMarksChange(student.id, parseFloat(e.target.value) || 0)}
                                                        disabled={isAbsent || examination.isFrozen}
                                                        inputProps={{
                                                            min: 0,
                                                            max: examination.maxMarks,
                                                            step: 0.5
                                                        }}
                                                        sx={{ width: 100 }}
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    <Chip
                                                        label={grade}
                                                        color={grade === 'F' || grade === 'AB' ? 'error' : 'success'}
                                                        size="small"
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    <TextField
                                                        size="small"
                                                        value={marks[student.id]?.remarks || ''}
                                                        onChange={(e) => handleRemarksChange(student.id, e.target.value)}
                                                        disabled={examination.isFrozen}
                                                        placeholder="Add remarks"
                                                        sx={{ width: 150 }}
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    <Checkbox
                                                        checked={isAbsent}
                                                        onChange={() => handleAbsentToggle(student.id)}
                                                        disabled={examination.isFrozen}
                                                    />
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </TableContainer>

                        {!examination.isFrozen && (
                            <Box sx={{ mt: 3, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                                <Button
                                    variant="outlined"
                                    startIcon={<SaveIcon />}
                                    onClick={handleSaveMarks}
                                    sx={{
                                        borderRadius: 2,
                                        px: 3,
                                        textTransform: 'none',
                                    }}
                                >
                                    Save Marks
                                </Button>
                                <Button
                                    variant="contained"
                                    startIcon={<ApproveIcon />}
                                    onClick={handleSubmitForApproval}
                                    sx={{
                                        background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                                        borderRadius: 2,
                                        px: 3,
                                        textTransform: 'none',
                                    }}
                                >
                                    Submit for Approval
                                </Button>
                            </Box>
                        )}
                    </>
                )}
            </Paper>
        </Container>
    );
};

export default MarksEntry;
