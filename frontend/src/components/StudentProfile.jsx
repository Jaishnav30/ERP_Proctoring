import React, { useState, useEffect } from 'react';
import {
    Container,
    Typography,
    Paper,
    Tabs,
    Tab,
    Box,
    Grid,
    TextField,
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
    Chip,
    CircularProgress,
} from '@mui/material';
import {
    Person as PersonIcon,
    HealthAndSafety as HealthIcon,
    School as SchoolIcon,
    Description as CertificateIcon,
    Download as DownloadIcon,
    Add as AddIcon,
} from '@mui/icons-material';
import { useParams } from 'react-router-dom';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import studentService from '../services/studentService';
import studentHealthService from '../services/studentHealthService';
import academicRecordService from '../services/academicRecordService';
import certificateService from '../services/certificateService';

const TabPanel = ({ children, value, index }) => (
    <div hidden={value !== index}>
        {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
);

const StudentProfile = () => {
    const { id } = useParams();
    const [tabValue, setTabValue] = useState(0);
    const [student, setStudent] = useState(null);
    const [healthRecord, setHealthRecord] = useState(null);
    const [academicRecords, setAcademicRecords] = useState([]);
    const [certificates, setCertificates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [openCertificateDialog, setOpenCertificateDialog] = useState(false);

    useEffect(() => {
        fetchStudentData();
    }, [id]);

    const fetchStudentData = async () => {
        try {
            setLoading(true);
            const studentData = await studentService.getStudentById(id);
            setStudent(studentData);

            // Fetch health record
            try {
                const healthData = await studentHealthService.getHealthRecord(id);
                setHealthRecord(healthData);
            } catch (error) {
                console.log('No health record found');
            }

            // Fetch academic records
            try {
                const academicData = await academicRecordService.getAcademicRecords(id);
                setAcademicRecords(academicData);
            } catch (error) {
                console.log('No academic records found');
            }

            // Fetch certificates
            try {
                const certData = await certificateService.getStudentCertificates(id);
                setCertificates(certData);
            } catch (error) {
                console.log('No certificates found');
            }
        } catch (error) {
            toast.error('Failed to fetch student data');
        } finally {
            setLoading(false);
        }
    };

    const healthFormik = useFormik({
        initialValues: {
            height: healthRecord?.height || '',
            weight: healthRecord?.weight || '',
            medicalConditions: healthRecord?.medicalConditions || '',
            allergies: healthRecord?.allergies || '',
            medications: healthRecord?.medications || '',
            emergencyContactName: healthRecord?.emergencyContactName || '',
            emergencyContactPhone: healthRecord?.emergencyContactPhone || '',
            lastCheckupDate: healthRecord?.lastCheckupDate || '',
        },
        enableReinitialize: true,
        onSubmit: async (values) => {
            try {
                await studentHealthService.createOrUpdateHealthRecord(id, values);
                toast.success('Health record updated successfully');
                fetchStudentData();
            } catch (error) {
                toast.error('Failed to update health record');
            }
        },
    });

    const certificateFormik = useFormik({
        initialValues: {
            certificateTypeCode: '',
            purpose: '',
        },
        validationSchema: Yup.object({
            certificateTypeCode: Yup.string().required('Certificate type is required'),
            purpose: Yup.string().required('Purpose is required'),
        }),
        onSubmit: async (values) => {
            try {
                await certificateService.generateCertificate({
                    studentId: parseInt(id),
                    ...values,
                });
                toast.success('Certificate generated successfully');
                setOpenCertificateDialog(false);
                certificateFormik.resetForm();
                fetchStudentData();
            } catch (error) {
                toast.error(error.response?.data?.message || 'Failed to generate certificate');
            }
        },
    });

    const handleDownloadCertificate = async (certificateId, certificateNumber) => {
        try {
            const blob = await certificateService.downloadCertificate(certificateId);
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `${certificateNumber}.pdf`;
            link.click();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            toast.error('Failed to download certificate');
        }
    };

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress />
            </Box>
        );
    }

    if (!student) {
        return <Typography>Student not found</Typography>;
    }

    return (
        <Container maxWidth="lg">
            <Typography variant="h4" gutterBottom>
                Student Profile: {student.user.firstName} {student.user.lastName}
            </Typography>

            <Paper sx={{ mt: 2 }}>
                <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
                    <Tab icon={<PersonIcon />} label="Personal Info" />
                    <Tab icon={<HealthIcon />} label="Health Records" />
                    <Tab icon={<SchoolIcon />} label="Academic Records" />
                    <Tab icon={<CertificateIcon />} label="Certificates" />
                </Tabs>

                <TabPanel value={tabValue} index={0}>
                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="subtitle2">Roll Number</Typography>
                            <Typography variant="body1">{student.rollNumber}</Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="subtitle2">Admission Number</Typography>
                            <Typography variant="body1">{student.admissionNumber}</Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="subtitle2">Email</Typography>
                            <Typography variant="body1">{student.user.email}</Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="subtitle2">Phone</Typography>
                            <Typography variant="body1">{student.user.phone || 'N/A'}</Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="subtitle2">Department</Typography>
                            <Typography variant="body1">{student.department.name}</Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="subtitle2">Current Semester</Typography>
                            <Typography variant="body1">{student.currentSemester || 'N/A'}</Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="subtitle2">Date of Birth</Typography>
                            <Typography variant="body1">{student.dateOfBirth}</Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="subtitle2">Admission Date</Typography>
                            <Typography variant="body1">{student.admissionDate}</Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="subtitle2">Guardian Name</Typography>
                            <Typography variant="body1">{student.guardianName || 'N/A'}</Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="subtitle2">Guardian Phone</Typography>
                            <Typography variant="body1">{student.guardianPhone || 'N/A'}</Typography>
                        </Grid>
                    </Grid>
                </TabPanel>

                <TabPanel value={tabValue} index={1}>
                    <form onSubmit={healthFormik.handleSubmit}>
                        <Grid container spacing={2}>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="Height (cm)"
                                    name="height"
                                    type="number"
                                    value={healthFormik.values.height}
                                    onChange={healthFormik.handleChange}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="Weight (kg)"
                                    name="weight"
                                    type="number"
                                    value={healthFormik.values.weight}
                                    onChange={healthFormik.handleChange}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Medical Conditions"
                                    name="medicalConditions"
                                    multiline
                                    rows={2}
                                    value={healthFormik.values.medicalConditions}
                                    onChange={healthFormik.handleChange}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Allergies"
                                    name="allergies"
                                    multiline
                                    rows={2}
                                    value={healthFormik.values.allergies}
                                    onChange={healthFormik.handleChange}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Medications"
                                    name="medications"
                                    multiline
                                    rows={2}
                                    value={healthFormik.values.medications}
                                    onChange={healthFormik.handleChange}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="Emergency Contact Name"
                                    name="emergencyContactName"
                                    value={healthFormik.values.emergencyContactName}
                                    onChange={healthFormik.handleChange}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="Emergency Contact Phone"
                                    name="emergencyContactPhone"
                                    value={healthFormik.values.emergencyContactPhone}
                                    onChange={healthFormik.handleChange}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    type="date"
                                    label="Last Checkup Date"
                                    name="lastCheckupDate"
                                    value={healthFormik.values.lastCheckupDate}
                                    onChange={healthFormik.handleChange}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <Button type="submit" variant="contained">
                                    Save Health Record
                                </Button>
                            </Grid>
                        </Grid>
                    </form>
                </TabPanel>

                <TabPanel value={tabValue} index={2}>
                    {academicRecords.length > 0 ? (
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Semester</TableCell>
                                        <TableCell>SGPA</TableCell>
                                        <TableCell>CGPA</TableCell>
                                        <TableCell>Credits</TableCell>
                                        <TableCell>Attendance %</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {academicRecords.map((record) => (
                                        <TableRow key={record.id}>
                                            <TableCell>{record.semester.name}</TableCell>
                                            <TableCell>{record.sgpa || 'N/A'}</TableCell>
                                            <TableCell>{record.cgpa || 'N/A'}</TableCell>
                                            <TableCell>
                                                {record.earnedCredits || 0} / {record.totalCredits || 0}
                                            </TableCell>
                                            <TableCell>{record.attendancePercentage || 'N/A'}%</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    ) : (
                        <Typography>No academic records found</Typography>
                    )}
                </TabPanel>

                <TabPanel value={tabValue} index={3}>
                    <Box display="flex" justifyContent="space-between" mb={2}>
                        <Typography variant="h6">Student Certificates</Typography>
                        <Button
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={() => setOpenCertificateDialog(true)}
                        >
                            Generate Certificate
                        </Button>
                    </Box>

                    {certificates.length > 0 ? (
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Certificate Number</TableCell>
                                        <TableCell>Type</TableCell>
                                        <TableCell>Issue Date</TableCell>
                                        <TableCell>Purpose</TableCell>
                                        <TableCell>Status</TableCell>
                                        <TableCell>Actions</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {certificates.map((cert) => (
                                        <TableRow key={cert.id}>
                                            <TableCell>{cert.certificateNumber}</TableCell>
                                            <TableCell>{cert.certificateType}</TableCell>
                                            <TableCell>{cert.issueDate}</TableCell>
                                            <TableCell>{cert.purpose}</TableCell>
                                            <TableCell>
                                                <Chip label={cert.status} color="success" size="small" />
                                            </TableCell>
                                            <TableCell>
                                                <IconButton
                                                    color="primary"
                                                    onClick={() => handleDownloadCertificate(cert.id, cert.certificateNumber)}
                                                >
                                                    <DownloadIcon />
                                                </IconButton>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    ) : (
                        <Typography>No certificates found</Typography>
                    )}
                </TabPanel>
            </Paper>

            {/* Certificate Generation Dialog */}
            <Dialog open={openCertificateDialog} onClose={() => setOpenCertificateDialog(false)}>
                <DialogTitle>Generate Certificate</DialogTitle>
                <form onSubmit={certificateFormik.handleSubmit}>
                    <DialogContent>
                        <TextField
                            fullWidth
                            select
                            margin="normal"
                            label="Certificate Type"
                            name="certificateTypeCode"
                            value={certificateFormik.values.certificateTypeCode}
                            onChange={certificateFormik.handleChange}
                            error={certificateFormik.touched.certificateTypeCode && Boolean(certificateFormik.errors.certificateTypeCode)}
                            helperText={certificateFormik.touched.certificateTypeCode && certificateFormik.errors.certificateTypeCode}
                            SelectProps={{ native: true }}
                        >
                            <option value="">Select Certificate Type</option>
                            <option value="BONAFIDE">Bonafide Certificate</option>
                            <option value="TC">Transfer Certificate</option>
                            <option value="STUDY_CERT">Study Certificate</option>
                        </TextField>
                        <TextField
                            fullWidth
                            margin="normal"
                            label="Purpose"
                            name="purpose"
                            multiline
                            rows={3}
                            value={certificateFormik.values.purpose}
                            onChange={certificateFormik.handleChange}
                            error={certificateFormik.touched.purpose && Boolean(certificateFormik.errors.purpose)}
                            helperText={certificateFormik.touched.purpose && certificateFormik.errors.purpose}
                        />
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setOpenCertificateDialog(false)}>Cancel</Button>
                        <Button type="submit" variant="contained">
                            Generate
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>
        </Container>
    );
};

export default StudentProfile;
