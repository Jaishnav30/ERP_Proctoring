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
    AccountCircle,
} from '@mui/icons-material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import studentService from '../services/studentService';
import studentHealthService from '../services/studentHealthService';
import academicRecordService from '../services/academicRecordService';
import certificateService from '../services/certificateService';

const TabPanel = ({ children, value, index }) => (
    <div hidden={value !== index}>
        {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
);

const MyProfile = () => {
    const { user } = useAuth();
    const [tabValue, setTabValue] = useState(0);
    const [student, setStudent] = useState(null);
    const [healthRecord, setHealthRecord] = useState(null);
    const [academicRecords, setAcademicRecords] = useState([]);
    const [certificates, setCertificates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [openCertificateDialog, setOpenCertificateDialog] = useState(false);

    useEffect(() => {
        fetchMyData();
    }, []);

    const fetchMyData = async () => {
        try {
            setLoading(true);
            // Get my student profile directly
            const myStudent = await studentService.getMyProfile();

            if (!myStudent) {
                toast.error('Student profile not found');
                return;
            }

            setStudent(myStudent);

            // Fetch health record
            try {
                const healthData = await studentHealthService.getHealthRecord(myStudent.id);
                setHealthRecord(healthData);
            } catch (error) {
                console.log('No health record found');
            }

            // Fetch academic records
            try {
                const academicData = await academicRecordService.getAcademicRecords(myStudent.id);
                setAcademicRecords(academicData);
            } catch (error) {
                console.log('No academic records found');
            }

            // Fetch certificates
            try {
                const certData = await certificateService.getStudentCertificates(myStudent.id);
                setCertificates(certData);
            } catch (error) {
                console.log('No certificates found');
            }
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Failed to fetch profile data';
            toast.error(errorMessage);
            console.error('Error fetching profile:', error);
        } finally {
            setLoading(false);
        }
    };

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
                    studentId: student.id,
                    ...values,
                });
                toast.success('Certificate request submitted successfully');
                setOpenCertificateDialog(false);
                certificateFormik.resetForm();
                fetchMyData();
            } catch (error) {
                toast.error(error.response?.data?.message || 'Failed to request certificate');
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
        return (
            <Container maxWidth="md" sx={{ mt: 4 }}>
                <Paper elevation={3} sx={{ p: 4, textAlign: 'center' }}>
                    <Box sx={{ mb: 3 }}>
                        <AccountCircle sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
                    </Box>
                    <Typography variant="h5" color="error" gutterBottom>
                        Student Profile Not Found
                    </Typography>
                    <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                        Your user account exists, but your student profile hasn't been created yet.
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                        Please contact the administrator to create your student profile with the following details:
                    </Typography>
                    <Box sx={{ textAlign: 'left', maxWidth: 400, mx: 'auto', mb: 3 }}>
                        <Typography variant="body2" sx={{ mb: 1 }}>
                            <strong>Username:</strong> {user?.username}
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 1 }}>
                            <strong>Email:</strong> {user?.email}
                        </Typography>
                        <Typography variant="body2">
                            <strong>Name:</strong> {user?.firstName} {user?.lastName}
                        </Typography>
                    </Box>
                    <Button
                        variant="contained"
                        color="primary"
                        onClick={() => window.location.href = '/dashboard'}
                    >
                        Go to Dashboard
                    </Button>
                </Paper>
            </Container>
        );
    }

    return (
        <Container maxWidth="lg">
            <Typography variant="h4" gutterBottom>
                My Profile
            </Typography>

            <Paper sx={{ mt: 2 }}>
                <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
                    <Tab icon={<PersonIcon />} label="Personal Info" />
                    <Tab icon={<HealthIcon />} label="Health Records" />
                    <Tab icon={<SchoolIcon />} label="Academic Records" />
                    <Tab icon={<CertificateIcon />} label="Certificates" />
                </Tabs>

                <TabPanel value={tabValue} index={0}>
                    <Grid container spacing={3}>
                        <Grid item xs={12}>
                            <Typography variant="h6" gutterBottom color="primary">
                                Personal Information
                            </Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="subtitle2" color="textSecondary">Roll Number</Typography>
                            <Typography variant="body1">{student.rollNumber}</Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="subtitle2" color="textSecondary">Admission Number</Typography>
                            <Typography variant="body1">{student.admissionNumber}</Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="subtitle2" color="textSecondary">Full Name</Typography>
                            <Typography variant="body1">
                                {student.user.firstName} {student.user.lastName}
                            </Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="subtitle2" color="textSecondary">Email</Typography>
                            <Typography variant="body1">{student.user.email}</Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="subtitle2" color="textSecondary">Phone</Typography>
                            <Typography variant="body1">{student.user.phone || 'N/A'}</Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="subtitle2" color="textSecondary">Department</Typography>
                            <Typography variant="body1">{student.department.name}</Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="subtitle2" color="textSecondary">Current Semester</Typography>
                            <Typography variant="body1">{student.currentSemester || 'N/A'}</Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="subtitle2" color="textSecondary">Status</Typography>
                            <Chip label={student.status} color={student.status === 'ACTIVE' ? 'success' : 'default'} />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="subtitle2" color="textSecondary">Date of Birth</Typography>
                            <Typography variant="body1">{student.dateOfBirth}</Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="subtitle2" color="textSecondary">Admission Date</Typography>
                            <Typography variant="body1">{student.admissionDate}</Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="subtitle2" color="textSecondary">Gender</Typography>
                            <Typography variant="body1">{student.gender}</Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="subtitle2" color="textSecondary">Blood Group</Typography>
                            <Typography variant="body1">{student.bloodGroup || 'N/A'}</Typography>
                        </Grid>

                        <Grid item xs={12}>
                            <Typography variant="h6" gutterBottom color="primary" sx={{ mt: 2 }}>
                                Guardian Information
                            </Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="subtitle2" color="textSecondary">Guardian Name</Typography>
                            <Typography variant="body1">{student.guardianName || 'N/A'}</Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="subtitle2" color="textSecondary">Guardian Phone</Typography>
                            <Typography variant="body1">{student.guardianPhone || 'N/A'}</Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="subtitle2" color="textSecondary">Guardian Email</Typography>
                            <Typography variant="body1">{student.guardianEmail || 'N/A'}</Typography>
                        </Grid>

                        <Grid item xs={12}>
                            <Typography variant="h6" gutterBottom color="primary" sx={{ mt: 2 }}>
                                Address
                            </Typography>
                        </Grid>
                        <Grid item xs={12}>
                            <Typography variant="subtitle2" color="textSecondary">Address</Typography>
                            <Typography variant="body1">{student.address || 'N/A'}</Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="subtitle2" color="textSecondary">City</Typography>
                            <Typography variant="body1">{student.city || 'N/A'}</Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="subtitle2" color="textSecondary">State</Typography>
                            <Typography variant="body1">{student.state || 'N/A'}</Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="subtitle2" color="textSecondary">Pincode</Typography>
                            <Typography variant="body1">{student.pincode || 'N/A'}</Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="subtitle2" color="textSecondary">Country</Typography>
                            <Typography variant="body1">{student.country || 'India'}</Typography>
                        </Grid>
                    </Grid>
                </TabPanel>

                <TabPanel value={tabValue} index={1}>
                    <Typography variant="h6" gutterBottom>
                        Health & Medical Records
                    </Typography>
                    {healthRecord ? (
                        <Grid container spacing={2} sx={{ mt: 1 }}>
                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2" color="textSecondary">Height (cm)</Typography>
                                <Typography variant="body1">{healthRecord.height || 'N/A'}</Typography>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2" color="textSecondary">Weight (kg)</Typography>
                                <Typography variant="body1">{healthRecord.weight || 'N/A'}</Typography>
                            </Grid>
                            <Grid item xs={12}>
                                <Typography variant="subtitle2" color="textSecondary">Medical Conditions</Typography>
                                <Typography variant="body1">{healthRecord.medicalConditions || 'None'}</Typography>
                            </Grid>
                            <Grid item xs={12}>
                                <Typography variant="subtitle2" color="textSecondary">Allergies</Typography>
                                <Typography variant="body1">{healthRecord.allergies || 'None'}</Typography>
                            </Grid>
                            <Grid item xs={12}>
                                <Typography variant="subtitle2" color="textSecondary">Medications</Typography>
                                <Typography variant="body1">{healthRecord.medications || 'None'}</Typography>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2" color="textSecondary">Emergency Contact Name</Typography>
                                <Typography variant="body1">{healthRecord.emergencyContactName || 'N/A'}</Typography>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2" color="textSecondary">Emergency Contact Phone</Typography>
                                <Typography variant="body1">{healthRecord.emergencyContactPhone || 'N/A'}</Typography>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2" color="textSecondary">Last Checkup Date</Typography>
                                <Typography variant="body1">{healthRecord.lastCheckupDate || 'N/A'}</Typography>
                            </Grid>
                        </Grid>
                    ) : (
                        <Typography color="textSecondary" sx={{ mt: 2 }}>
                            No health records available. Please contact the administrator to add your health information.
                        </Typography>
                    )}
                </TabPanel>

                <TabPanel value={tabValue} index={2}>
                    <Typography variant="h6" gutterBottom>
                        Academic Performance
                    </Typography>
                    {academicRecords.length > 0 ? (
                        <TableContainer sx={{ mt: 2 }}>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell><strong>Semester</strong></TableCell>
                                        <TableCell><strong>Academic Year</strong></TableCell>
                                        <TableCell align="center"><strong>SGPA</strong></TableCell>
                                        <TableCell align="center"><strong>CGPA</strong></TableCell>
                                        <TableCell align="center"><strong>Credits Earned</strong></TableCell>
                                        <TableCell align="center"><strong>Attendance %</strong></TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {academicRecords.map((record) => (
                                        <TableRow key={record.id}>
                                            <TableCell>{record.semester.name}</TableCell>
                                            <TableCell>{record.semester.academicYear}</TableCell>
                                            <TableCell align="center">
                                                <Chip
                                                    label={record.sgpa || 'N/A'}
                                                    color={record.sgpa >= 7.0 ? 'success' : 'default'}
                                                    size="small"
                                                />
                                            </TableCell>
                                            <TableCell align="center">
                                                <Chip
                                                    label={record.cgpa || 'N/A'}
                                                    color={record.cgpa >= 7.0 ? 'success' : 'default'}
                                                    size="small"
                                                />
                                            </TableCell>
                                            <TableCell align="center">
                                                {record.earnedCredits || 0} / {record.totalCredits || 0}
                                            </TableCell>
                                            <TableCell align="center">
                                                <Chip
                                                    label={`${record.attendancePercentage || 0}%`}
                                                    color={record.attendancePercentage >= 75 ? 'success' : 'error'}
                                                    size="small"
                                                />
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    ) : (
                        <Typography color="textSecondary" sx={{ mt: 2 }}>
                            No academic records available yet.
                        </Typography>
                    )}
                </TabPanel>

                <TabPanel value={tabValue} index={3}>
                    <Box display="flex" justifyContent="space-between" mb={2}>
                        <Typography variant="h6">My Certificates</Typography>
                        <Button
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={() => setOpenCertificateDialog(true)}
                        >
                            Request Certificate
                        </Button>
                    </Box>

                    {certificates.length > 0 ? (
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell><strong>Certificate Number</strong></TableCell>
                                        <TableCell><strong>Type</strong></TableCell>
                                        <TableCell><strong>Issue Date</strong></TableCell>
                                        <TableCell><strong>Purpose</strong></TableCell>
                                        <TableCell><strong>Status</strong></TableCell>
                                        <TableCell align="center"><strong>Actions</strong></TableCell>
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
                                                <Chip
                                                    label={cert.status}
                                                    color={cert.status === 'ISSUED' ? 'success' : 'default'}
                                                    size="small"
                                                />
                                            </TableCell>
                                            <TableCell align="center">
                                                <IconButton
                                                    color="primary"
                                                    onClick={() => handleDownloadCertificate(cert.id, cert.certificateNumber)}
                                                    title="Download Certificate"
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
                        <Typography color="textSecondary">
                            No certificates issued yet. You can request certificates using the button above.
                        </Typography>
                    )}
                </TabPanel>
            </Paper>

            {/* Certificate Request Dialog */}
            <Dialog open={openCertificateDialog} onClose={() => setOpenCertificateDialog(false)}>
                <DialogTitle>Request Certificate</DialogTitle>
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
                            placeholder="Enter the purpose for requesting this certificate"
                            value={certificateFormik.values.purpose}
                            onChange={certificateFormik.handleChange}
                            error={certificateFormik.touched.purpose && Boolean(certificateFormik.errors.purpose)}
                            helperText={certificateFormik.touched.purpose && certificateFormik.errors.purpose}
                        />
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setOpenCertificateDialog(false)}>Cancel</Button>
                        <Button type="submit" variant="contained" disabled={certificateFormik.isSubmitting}>
                            Request
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>
        </Container>
    );
};

export default MyProfile;
