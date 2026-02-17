// import React, { useState, useEffect, useRef, useCallback } from 'react';
// import * as faceapi from "face-api.js"; //newly added jai
//
// import {
//     Container,
//     Typography,
//     Card,
//     CardContent,
//     Button,
//     Radio,
//     RadioGroup,
//     FormControlLabel,
//     TextField,
//     Box,
//     Alert,
//     AlertTitle,
//     Dialog,
//     DialogTitle,
//     DialogContent,
//     DialogActions,
//     LinearProgress,
//     Chip,
//     Tooltip,
//     Paper
// } from '@mui/material';
// import {
//     Videocam as VideocamIcon,
//     Fullscreen as FullscreenIcon,
//     Warning as WarningIcon,
//     Send as SendIcon
// } from '@mui/icons-material';
// import { useParams, useLocation, useNavigate } from 'react-router-dom';
// import api from '../services/api';
//
// const tinyOptions = new faceapi.TinyFaceDetectorOptions({
//     inputSize: 224,
//     scoreThreshold: 0.5
// });
//
// const TakeExam = () => {
//     const { examId } = useParams();
//     const location = useLocation();
//     const navigate = useNavigate();
//
//     const [assignment, setAssignment] = useState(null);
//     const [questions, setQuestions] = useState([]);
//     const [submission, setSubmission] = useState(null);
//     const [answers, setAnswers] = useState({});
//     const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
//     const [timeRemaining, setTimeRemaining] = useState(0);
//     const [cameraStream, setCameraStream] = useState(null);
//     const [cameraError, setCameraError] = useState('');
//     const [violations, setViolations] = useState({
//         tabSwitches: 0,
//         fullscreenExits: 0,
//         copyPastes: 0,
//         multipleMonitors: 0,
//         lookingAway: 0,
//         noFaceDetected: 0,
//         multipleFaces: 0
//     });
//     const [showSubmitDialog, setShowSubmitDialog] = useState(false);
//     const [isFullscreen, setIsFullscreen] = useState(false);
//     const [modelsLoaded, setModelsLoaded] = useState(false); //newly added jai
//     const videoRef = useRef(null);
//     const canvasRef = useRef(null);
//     const snapshotIntervalRef = useRef(null);
//     const timerRef = useRef(null);
//     const faceDetectionIntervalRef = useRef(null);
//     const lookAwayTimerRef = useRef(null);
//     const lookAwayStartTimeRef = useRef(null);
//
//     // Initialize exam
//     useEffect(() => {
//         const initExam = async () => {
//             try {
//                 const submissionId = location.state?.submissionId;
//
//                 if (submissionId) {
//                     // Resume existing submission
//                     const response = await api.get(`/exam-assignments/${examId}`);
//                     setAssignment(response.data.assignment);
//                     setQuestions(response.data.questions);
//                     // Load existing answers
//                     const subResponse = await api.get(`/exam-submissions/${submissionId}`);
//                     setSubmission(subResponse.data);
//                 } else {
//                     // Start new exam
//                     const response = await api.post(`/exam-submissions/start/${examId}`);
//                     setSubmission(response.data.submission);
//                     setQuestions(response.data.questions);
//                     setAssignment(response.data.submission.examAssignment);
//                     setTimeRemaining(response.data.submission.examAssignment.durationMinutes * 60);
//                 }
//             } catch (err) {
//                 alert('Failed to load exam: ' + err.response?.data?.message || err.message);
//                 navigate('/student/exams');
//             }
//         };
//
//         initExam();
//     }, [examId, location.state, navigate]);
//
//     // Start camera
//     useEffect(() => {
//         if (assignment?.cameraRequired) {
//             startCamera();
//         }
//
//         return () => {
//             stopCamera();
//             if (faceDetectionIntervalRef.current) {
//                 clearInterval(faceDetectionIntervalRef.current);
//             }
//             if (lookAwayTimerRef.current) {
//                 clearTimeout(lookAwayTimerRef.current);
//             }
//         };
//     }, [assignment]);
//
//     // Detect multiple monitors
//     useEffect(() => {
//         if (assignment) {
//             detectMultipleMonitors();
//         }
//     }, [assignment]);
//
//     // Enable fullscreen
//     useEffect(() => {
//         if (assignment?.fullScreenRequired) {
//             enterFullscreen();
//         }
//     }, [assignment]);
//
//     // Timer
//     useEffect(() => {
//         if (timeRemaining > 0) {
//             timerRef.current = setInterval(() => {
//                 setTimeRemaining(prev => {
//                     if (prev <= 1) {
//                         handleAutoSubmit();
//                         return 0;
//                     }
//                     return prev - 1;
//                 });
//             }, 1000);
//         }
//
//         return () => clearInterval(timerRef.current);
//     }, [timeRemaining]);
//
//     // Tab visibility detection
//     useEffect(() => {
//         const handleVisibilityChange = () => {
//             if (document.hidden && !assignment?.tabSwitchAllowed) {
//                 logViolation('TAB_SWITCH', 'Student switched tabs', 'HIGH');
//                 setViolations(prev => ({ ...prev, tabSwitches: prev.tabSwitches + 1 }));
//             }
//         };
//
//         document.addEventListener('visibilitychange', handleVisibilityChange);
//         return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
//     }, [assignment]);
//
//     // Fullscreen exit detection
//     useEffect(() => {
//         const handleFullscreenChange = () => {
//             const isNowFullscreen = !!document.fullscreenElement;
//             setIsFullscreen(isNowFullscreen);
//
//             if (!isNowFullscreen && assignment?.fullScreenRequired) {
//                 logViolation('FULLSCREEN_EXIT', 'Student exited fullscreen mode', 'HIGH');
//                 setViolations(prev => ({ ...prev, fullscreenExits: prev.fullscreenExits + 1 }));
//                 setTimeout(() => enterFullscreen(), 1000);
//             }
//         };
//
//         document.addEventListener('fullscreenchange', handleFullscreenChange);
//         return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
//     }, [assignment]);
//
//     // Prevent copy/paste
//     useEffect(() => {
//         if (!assignment?.copyPasteAllowed) {
//             const handleCopy = (e) => {
//                 e.preventDefault();
//                 logViolation('COPY_ATTEMPT', 'Student attempted to copy', 'MEDIUM');
//                 setViolations(prev => ({ ...prev, copyPastes: prev.copyPastes + 1 }));
//             };
//
//             const handlePaste = (e) => {
//                 e.preventDefault();
//                 logViolation('PASTE_ATTEMPT', 'Student attempted to paste', 'MEDIUM');
//                 setViolations(prev => ({ ...prev, copyPastes: prev.copyPastes + 1 }));
//             };
//
//             document.addEventListener('copy', handleCopy);
//             document.addEventListener('paste', handlePaste);
//             document.addEventListener('cut', handleCopy);
//
//             return () => {
//                 document.removeEventListener('copy', handleCopy);
//                 document.removeEventListener('paste', handlePaste);
//                 document.removeEventListener('cut', handleCopy);
//             };
//         }
//     }, [assignment]);
//
//     useEffect(() => {
//         if (!modelsLoaded) return;
//         if (!cameraStream) return;
//         if (!videoRef.current) return;
//
//         console.log("Starting face detection...");
//
//         faceDetectionIntervalRef.current = setInterval(() => {
//             detectFace();
//         }, 3000);
//
//         return () => {
//             if (faceDetectionIntervalRef.current) {
//                 clearInterval(faceDetectionIntervalRef.current);
//             }
//         };
//     }, [modelsLoaded, cameraStream]);
//
//     //newly added jai
//     //loads the models
//     useEffect(() => {
//         const loadModels = async () => {
//             try {
//             console.log("Loading face-api models...");
//
//             await faceapi.nets.tinyFaceDetector.loadFromUri("/models/tiny_face_detector");
//              await faceapi.nets.faceLandmark68Net.loadFromUri("/models/face_landmark_68");
//
//              console.log("Face-api models loaded successfully");
//              setModelsLoaded(true);
//             } catch (error) {
//                 console.error("Error loading face-api models:", error);
//             }
//         };
//         loadModels();
//     }, []);
//
//     const startCamera = async () => {
//         try {
//             // Check if getUserMedia is supported
//             if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
//                 setCameraError('Camera not supported in this browser. Please use a modern browser like Chrome, Firefox, or Edge.');
//                 return;
//             }
//
//             console.log('Requesting camera access...');
//             const stream = await navigator.mediaDevices.getUserMedia({
//                 video: { width: 320, height: 240 },
//                 audio: false
//             });
//             console.log('Camera access granted');
//             setCameraStream(stream);
//             if (videoRef.current) {
//                 videoRef.current.srcObject = stream;
//             }
//
//             // Start periodic snapshots
//             startSnapshots();
//             // Start face detection for proctoring
//             //startFaceDetection();
//         } catch (err) {
//             console.error('Camera error:', err.name, err.message);
//
//             let errorMessage = 'Camera access denied. ';
//
//             if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
//                 errorMessage += 'You denied camera access. Please click "Retry" and allow camera access when prompted.';
//             } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
//                 errorMessage += 'No camera found on your device. Please connect a camera and try again.';
//             } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
//                 errorMessage += 'Camera is being used by another application. Please close other apps using the camera.';
//             } else if (err.name === 'OverconstrainedError') {
//                 errorMessage += 'Camera resolution not supported. Please try a different camera.';
//             } else if (err.name === 'SecurityError') {
//                 errorMessage += 'Camera access blocked by security policy. This site may need to use HTTPS.';
//             } else {
//                 errorMessage += `Error: ${err.message}. Please check your browser settings.`;
//             }
//
//             setCameraError(errorMessage);
//             logViolation('CAMERA_BLOCKED', `Camera error: ${err.name} - ${err.message}`, 'CRITICAL');
//         }
//     };
//
//     const stopCamera = () => {
//         if (cameraStream && cameraStream.getTracks) {
//             cameraStream.getTracks().forEach(track => track.stop());
//             setCameraStream(null);
//         }
//         if (snapshotIntervalRef.current) {
//             clearInterval(snapshotIntervalRef.current);
//         }
//
//         // newly added jai
//         if (faceDetectionIntervalRef.current) {
//             clearInterval(faceDetectionIntervalRef.current);
//         }
//
//     };
//
//     const startSnapshots = () => {
//         const interval = (assignment?.snapshotIntervalSeconds || 30) * 1000;
//         snapshotIntervalRef.current = setInterval(() => {
//             captureSnapshot();
//         }, interval);
//     };
//
//     const captureSnapshot = async () => {
//         if (!videoRef.current || !canvasRef.current) return;
//
//         const canvas = canvasRef.current;
//         const video = videoRef.current;
//         canvas.width = video.videoWidth;
//         canvas.height = video.videoHeight;
//         const ctx = canvas.getContext('2d');
//         ctx.drawImage(video, 0, 0);
//
//         canvas.toBlob(async (blob) => {
//             if (blob && submission) {
//                 const formData = new FormData();
//                 formData.append('snapshot', blob, 'snapshot.jpg');
//
//                 try {
//                     await api.post(`/exam-submissions/${submission.id}/upload-snapshot`, formData, {
//                         headers: { 'Content-Type': 'multipart/form-data' }
//                     });
//                 } catch (err) {
//                     console.error('Failed to upload snapshot:', err);
//                 }
//             }
//         }, 'image/jpeg', 0.8);
//     };
//
//     const enterFullscreen = () => {
//         if (document.documentElement.requestFullscreen) {
//             document.documentElement.requestFullscreen();
//         }
//     };
//
//     const detectMultipleMonitors = () => {
//         // Detect if user has multiple monitors
//         if (window.screen.isExtended !== undefined) {
//             if (window.screen.isExtended) {
//                 logViolation('MULTIPLE_MONITORS', 'Multiple monitors detected', 'HIGH');
//                 setViolations(prev => ({ ...prev, multipleMonitors: prev.multipleMonitors + 1 }));
//             }
//         }
//
//         // Check screen dimensions vs window dimensions (not foolproof but helps)
//         const screenWidth = window.screen.width;
//         const screenHeight = window.screen.height;
//         const windowWidth = window.outerWidth;
//         const windowHeight = window.outerHeight;
//
//         if (screenWidth > 2560 || screenHeight > 1440) {
//             // Likely multiple monitors or very large display
//             logViolation('LARGE_DISPLAY', `Screen size: ${screenWidth}x${screenHeight} - Possible multiple monitors`, 'MEDIUM');
//         }
//
//     };
//
//     const detectFace = async () => {
//         if (!videoRef.current || !modelsLoaded) return;
//
//         const video = videoRef.current;
//
//         if (video.readyState !== 4) return; // ensure video is ready
//
//         try {
//             const detections = await faceapi
//                 .detectAllFaces(video, tinyOptions)
//                 .withFaceLandmarks();
//
//             const faceCount = detections.length;
//
//             if (faceCount === 0) {
//                 logViolation('NO_FACE_DETECTED', 'No face detected', 'CRITICAL');
//                 setViolations(prev => ({
//                     ...prev,
//                     noFaceDetected: prev.noFaceDetected + 1
//                 }));
//             }
//
//             if (faceCount > 1) {
//                 logViolation('MULTIPLE_FACES', `${faceCount} faces detected`, 'CRITICAL');
//                 setViolations(prev => ({
//                     ...prev,
//                     multipleFaces: prev.multipleFaces + 1
//                 }));
//             }
//
//         } catch (err) {
//             console.error("Face detection error:", err);
//         }
//     };
//
//
// // not required
// //     const startFaceDetection = () => {
// //         // Start face detection every 2 seconds
// //         faceDetectionIntervalRef.current = setInterval(() => {
// //             detectFaceAndGaze();
// //         }, 2000);
// //     };
// // above replaced with:
//         const startFaceDetection = () => {
//             if (!modelsLoaded) {
//                 console.log("Models not loaded yet.");
//                 return;
//             }
//
//             faceDetectionIntervalRef.current = setInterval(() => {
//                 detectFace();
//             }, 3000); // every 3 seconds
//         };
//
//
// //     const detectFaceAndGaze = async () => {
// //         if (!videoRef.current || !canvasRef.current) return;
// //
// //         const video = videoRef.current;
// //         const canvas = canvasRef.current;
// //         const ctx = canvas.getContext('2d');
// //
// //         // Set canvas dimensions to match video
// //         canvas.width = video.videoWidth || 320;
// //         canvas.height = video.videoHeight || 240;
// //
// //         // Draw current video frame
// //         ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
// //
// //         // Get image data for basic face detection
// //         const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
// //
// //         // Simple face detection using pixel analysis (brightness in center region)
// //         // This is a simplified approach - production should use face-api.js or TensorFlow.js
// //         // const faceDetected = detectFaceInImage(imageData);
// //         // const gazeDirection = detectGazeDirection(imageData);
// //
// //         if (!faceDetected) {
// //             // No face detected
// //             if (!lookAwayStartTimeRef.current) {
// //                 lookAwayStartTimeRef.current = Date.now();
// //             }
// //
// //             const timeAway = (Date.now() - lookAwayStartTimeRef.current) / 1000;
// //             if (timeAway >= 5) {
// //                 logViolation('NO_FACE_DETECTED', `No face detected for ${Math.floor(timeAway)} seconds`, 'CRITICAL');
// //                 setViolations(prev => ({ ...prev, noFaceDetected: prev.noFaceDetected + 1 }));
// //                 lookAwayStartTimeRef.current = null;
// //             }
// //         } else if (gazeDirection === 'away') {
// //             // Face detected but looking away
// //             if (!lookAwayStartTimeRef.current) {
// //                 lookAwayStartTimeRef.current = Date.now();
// //             }
// //
// //             const timeAway = (Date.now() - lookAwayStartTimeRef.current) / 1000;
// //             if (timeAway >= 10) {
// //                 logViolation('LOOKING_AWAY', `Student looking away for ${Math.floor(timeAway)} seconds`, 'HIGH');
// //                 setViolations(prev => ({ ...prev, lookingAway: prev.lookingAway + 1 }));
// //                 lookAwayStartTimeRef.current = null;
// //             }
// //         } else {
// //             // Face detected and looking at screen - reset timer
// //             lookAwayStartTimeRef.current = null;
// //         }
//
//         // Detect multiple faces (cheating indicator)
// //         const faceCount = countFaces(imageData);
// //         if (faceCount > 1) {
// //             logViolation('MULTIPLE_FACES', `${faceCount} faces detected in frame`, 'CRITICAL');
// //             setViolations(prev => ({ ...prev, multipleFaces: prev.multipleFaces + 1 }));
// //         }
// //    };
//
// // FAKE AI:
// //
// //     const detectFaceInImage = (imageData) => {
// //         // Simplified face detection using brightness analysis in center region
// //         // In production, use face-api.js or TensorFlow.js for accurate detection
// //         const { data, width, height } = imageData;
// //
// //         // Check center 40% of image for face-like features
// //         const centerX = Math.floor(width * 0.3);
// //         const centerY = Math.floor(height * 0.3);
// //         const regionWidth = Math.floor(width * 0.4);
// //         const regionHeight = Math.floor(height * 0.4);
// //
// //         let brightnessSum = 0;
// //         let pixelCount = 0;
// //
// //         for (let y = centerY; y < centerY + regionHeight && y < height; y++) {
// //             for (let x = centerX; x < centerX + regionWidth && x < width; x++) {
// //                 const index = (y * width + x) * 4;
// //                 const brightness = (data[index] + data[index + 1] + data[index + 2]) / 3;
// //                 brightnessSum += brightness;
// //                 pixelCount++;
// //             }
// //         }
// //
// //         const avgBrightness = brightnessSum / pixelCount;
// //
// //         // Face typically has brightness between 60-200 (skin tone range)
// //         // This is very basic - real implementation should use ML models
// //         return avgBrightness > 40 && avgBrightness < 220;
// //     };
// //
// //     const detectGazeDirection = (imageData) => {
// //         // Simplified gaze detection
// //         // In production, use eye-tracking libraries for accurate gaze detection
// //         const { data, width, height } = imageData;
// //
// //         // Check if brightness is concentrated in center vs edges
// //         let centerBrightness = 0;
// //         let edgeBrightness = 0;
// //
// //         const centerRegion = 0.3;
// //         const centerX = Math.floor(width * centerRegion);
// //         const centerY = Math.floor(height * centerRegion);
// //         const centerW = Math.floor(width * (1 - 2 * centerRegion));
// //         const centerH = Math.floor(height * (1 - 2 * centerRegion));
// //
// //         // Sample center pixels
// //         for (let i = 0; i < 100; i++) {
// //             const x = centerX + Math.floor(Math.random() * centerW);
// //             const y = centerY + Math.floor(Math.random() * centerH);
// //             const index = (y * width + x) * 4;
// //             centerBrightness += (data[index] + data[index + 1] + data[index + 2]) / 3;
// //         }
// //
// //         // Sample edge pixels
// //         for (let i = 0; i < 100; i++) {
// //             const isLeft = Math.random() < 0.5;
// //             const x = isLeft ? Math.floor(Math.random() * centerX) :
// //                 (centerX + centerW + Math.floor(Math.random() * (width - centerX - centerW)));
// //             const y = Math.floor(Math.random() * height);
// //             const index = (y * width + x) * 4;
// //             edgeBrightness += (data[index] + data[index + 1] + data[index + 2]) / 3;
// //         }
// //
// //         // If edge regions are significantly brighter than center, student might be looking away
// //         return edgeBrightness > centerBrightness * 1.3 ? 'away' : 'forward';
// //     };
// //
// //     const countFaces = (imageData) => {
// //         // Simplified multiple face detection
// //         // In production, use face-api.js which can detect multiple faces
// //         const { data, width, height } = imageData;
// //
// //         // Very basic: divide image into quadrants and check for face-like regions
// //         let faceRegions = 0;
// //         const quadrants = [
// //             { x: 0, y: 0, w: width / 2, h: height / 2 },
// //             { x: width / 2, y: 0, w: width / 2, h: height / 2 },
// //             { x: 0, y: height / 2, w: width / 2, h: height / 2 },
// //             { x: width / 2, y: height / 2, w: width / 2, h: height / 2 }
// //         ];
// //
// //         quadrants.forEach(quad => {
// //             let brightness = 0;
// //             let samples = 0;
// //
// //             for (let i = 0; i < 50; i++) {
// //                 const x = Math.floor(quad.x + Math.random() * quad.w);
// //                 const y = Math.floor(quad.y + Math.random() * quad.h);
// //                 const index = (y * width + x) * 4;
// //                 brightness += (data[index] + data[index + 1] + data[index + 2]) / 3;
// //                 samples++;
// //             }
// //
// //             const avgBrightness = brightness / samples;
// //             if (avgBrightness > 60 && avgBrightness < 200) {
// //                 faceRegions++;
// //             }
// //         });
// //
// //         // If 3+ quadrants have face-like regions, likely multiple faces
// //         return faceRegions >= 3 ? 2 : 1;
// //     };
//
//     const logViolation = async (eventType, details, severity) => {
//         if (!submission) return;
//
//         try {
//             await api.post(`/exam-submissions/${submission.id}/log-proctoring`, {
//                 eventType,
//                 details,
//                 severity
//             });
//         } catch (err) {
//             console.error('Failed to log violation:', err);
//         }
//     };
//
//     const handleAnswerChange = (questionId, value) => {
//         setAnswers(prev => ({ ...prev, [questionId]: value }));
//
//         // Auto-save answer
//         if (submission) {
//             api.post(`/exam-submissions/${submission.id}/save-answer`, {
//                 questionId,
//                 answerText: value
//             });
//         }
//     };
//
//     const handleAutoSubmit = async () => {
//         if (!submission) return;
//
//         try {
//             await api.post(`/exam-submissions/${submission.id}/submit`);
//             stopCamera();
//             alert('Time up! Exam auto-submitted.');
//             navigate('/student/exams');
//         } catch (err) {
//             console.error('Auto-submit failed:', err);
//         }
//     };
//
//     const handleSubmit = async () => {
//         try {
//             await api.post(`/exam-submissions/${submission.id}/submit`);
//             stopCamera();
//             setShowSubmitDialog(false);
//             alert('Exam submitted successfully!');
//             navigate('/student/exams');
//         } catch (err) {
//             alert('Failed to submit exam: ' + err.response?.data?.message || err.message);
//         }
//     };
//
//     const formatTime = (seconds) => {
//         const mins = Math.floor(seconds / 60);
//         const secs = seconds % 60;
//         return `${mins}:${secs.toString().padStart(2, '0')}`;
//     };
//
//     if (!assignment || !questions.length) {
//         return <Container><Typography>Loading...</Typography></Container>;
//     }
//
//     if (cameraError && assignment.cameraRequired) {
//         return (
//             <Container maxWidth="md">
//                 <Paper elevation={3} sx={{ mt: 4, p: 4 }}>
//                     <Alert severity="error" sx={{ mb: 3 }}>
//                         <AlertTitle>Camera Access Required</AlertTitle>
//                         {cameraError}
//                     </Alert>
//
//                     <Typography variant="h6" gutterBottom>
//                         How to enable camera access:
//                     </Typography>
//
//                     <Box component="ul" sx={{ pl: 2, mb: 3 }}>
//                         <Typography component="li" variant="body1" gutterBottom>
//                             <strong>Chrome/Edge:</strong> Look for the camera icon in the address bar (🎥). Click it and select "Always allow" then click "Done"
//                         </Typography>
//                         <Typography component="li" variant="body1" gutterBottom>
//                             <strong>Firefox:</strong> A popup will appear at the top. Click "Remember this decision" and select "Allow"
//                         </Typography>
//                         <Typography component="li" variant="body1" gutterBottom>
//                             <strong>Safari:</strong> Go to Safari → Settings for this Website → Camera → Allow
//                         </Typography>
//                         <Typography component="li" variant="body1" gutterBottom>
//                             <strong>Important:</strong> If you previously blocked camera access, you may need to clear site permissions in your browser settings
//                         </Typography>
//                         <Typography component="li" variant="body1" gutterBottom>
//                             <strong>HTTPS Required:</strong> If the site URL starts with "http://" (not "https://"), camera access may not work. Contact your administrator.
//                         </Typography>
//                     </Box>
//
//                     <Alert severity="info" sx={{ mb: 3 }}>
//                         <AlertTitle>Troubleshooting</AlertTitle>
//                         <Typography variant="body2">
//                             • Check that your camera is connected and working<br />
//                             • Close other applications that might be using the camera<br />
//                             • Try refreshing the page after allowing camera access<br />
//                             • Check browser console (F12) for detailed error messages
//                         </Typography>
//                     </Alert>
//
//                     <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
//                         <Button
//                             variant="contained"
//                             color="primary"
//                             onClick={() => {
//                                 setCameraError('');
//                                 startCamera();
//                             }}
//                             startIcon={<VideocamIcon />}
//                         >
//                             Retry Camera Access
//                         </Button>
//                         <Button
//                             variant="outlined"
//                             onClick={() => navigate('/student/exams')}
//                         >
//                             Back to Exams
//                         </Button>
//                     </Box>
//                 </Paper>
//             </Container>
//         );
//     }
//
//     const currentQuestion = questions[currentQuestionIndex];
//
//     return (
//         <Box sx={{ minHeight: '100vh', bgcolor: '#f5f5f5' }}>
//             {/* Hidden video and canvas */}
//             <video ref={videoRef} autoPlay muted style={{ display: 'none' }} />
//             <canvas ref={canvasRef} style={{ display: 'none' }} />
//
//             {/* Header */}
//             <Paper sx={{ p: 2, mb: 2, position: 'sticky', top: 0, zIndex: 1000 }}>
//                 <Box display="flex" justifyContent="space-between" alignItems="center">
//                     <Typography variant="h6">{assignment.title}</Typography>
//                     <Box display="flex" gap={2} alignItems="center">
//                         {cameraStream && <Chip icon={<VideocamIcon />} label="Camera Active" color="success" size="small" />}
//                         {isFullscreen && <Chip icon={<FullscreenIcon />} label="Fullscreen" color="info" size="small" />}
//                         <Tooltip
//                             title={
//                                 <Box>
//                                     <Typography variant="caption" display="block">Tab Switches: {violations.tabSwitches}</Typography>
//                                     <Typography variant="caption" display="block">Fullscreen Exits: {violations.fullscreenExits}</Typography>
//                                     <Typography variant="caption" display="block">Copy/Paste: {violations.copyPastes}</Typography>
//                                     <Typography variant="caption" display="block">Multiple Monitors: {violations.multipleMonitors}</Typography>
//                                     <Typography variant="caption" display="block">Looking Away: {violations.lookingAway}</Typography>
//                                     <Typography variant="caption" display="block">No Face Detected: {violations.noFaceDetected}</Typography>
//                                     <Typography variant="caption" display="block">Multiple Faces: {violations.multipleFaces}</Typography>
//                                 </Box>
//                             }
//                             arrow
//                         >
//                             <Chip
//                                 icon={<WarningIcon />}
//                                 label={`Violations: ${violations.tabSwitches +
//                                     violations.fullscreenExits +
//                                     violations.copyPastes +
//                                     violations.multipleMonitors +
//                                     violations.lookingAway +
//                                     violations.noFaceDetected +
//                                     violations.multipleFaces
//                                     }`}
//                                 color={
//                                     violations.tabSwitches +
//                                         violations.fullscreenExits +
//                                         violations.copyPastes +
//                                         violations.multipleMonitors +
//                                         violations.lookingAway +
//                                         violations.noFaceDetected +
//                                         violations.multipleFaces > 0 ? "error" : "default"
//                                 }
//                                 size="small"
//                             />
//                         </Tooltip>
//                         <Typography variant="h6" color={timeRemaining < 300 ? "error" : "primary"}>
//                             {formatTime(timeRemaining)}
//                         </Typography>
//                     </Box>
//                 </Box>
//                 <LinearProgress
//                     variant="determinate"
//                     value={((currentQuestionIndex + 1) / questions.length) * 100}
//                     sx={{ mt: 1 }}
//                 />
//             </Paper>
//
//             <Container maxWidth="md">
//                 <Card>
//                     <CardContent>
//                         <Typography variant="subtitle2" color="text.secondary" gutterBottom>
//                             Question {currentQuestionIndex + 1} of {questions.length}
//                         </Typography>
//                         <Typography variant="h6" paragraph>
//                             {currentQuestion.questionText}
//                         </Typography>
//                         <Typography variant="caption" color="text.secondary">
//                             Marks: {currentQuestion.marks}
//                         </Typography>
//
//                         <Box sx={{ mt: 3 }}>
//                             {currentQuestion.questionType === 'MCQ' && (
//                                 <RadioGroup
//                                     value={answers[currentQuestion.id] || ''}
//                                     onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
//                                 >
//                                     {JSON.parse(currentQuestion.options || '[]').map((option, idx) => (
//                                         <FormControlLabel
//                                             key={idx}
//                                             value={option}
//                                             control={<Radio />}
//                                             label={option}
//                                         />
//                                     ))}
//                                 </RadioGroup>
//                             )}
//
//                             {currentQuestion.questionType === 'TRUE_FALSE' && (
//                                 <RadioGroup
//                                     value={answers[currentQuestion.id] || ''}
//                                     onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
//                                 >
//                                     <FormControlLabel value="True" control={<Radio />} label="True" />
//                                     <FormControlLabel value="False" control={<Radio />} label="False" />
//                                 </RadioGroup>
//                             )}
//
//                             {(currentQuestion.questionType === 'SHORT_ANSWER' ||
//                                 currentQuestion.questionType === 'FILL_BLANK') && (
//                                     <TextField
//                                         fullWidth
//                                         variant="outlined"
//                                         placeholder="Enter your answer"
//                                         value={answers[currentQuestion.id] || ''}
//                                         onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
//                                         multiline={currentQuestion.questionType === 'SHORT_ANSWER'}
//                                         rows={currentQuestion.questionType === 'SHORT_ANSWER' ? 3 : 1}
//                                     />
//                                 )}
//
//                             {currentQuestion.questionType === 'LONG_ANSWER' && (
//                                 <TextField
//                                     fullWidth
//                                     variant="outlined"
//                                     placeholder="Write your answer here"
//                                     value={answers[currentQuestion.id] || ''}
//                                     onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
//                                     multiline
//                                     rows={8}
//                                 />
//                             )}
//                         </Box>
//
//                         <Box display="flex" justifyContent="space-between" sx={{ mt: 4 }}>
//                             <Button
//                                 variant="outlined"
//                                 disabled={currentQuestionIndex === 0}
//                                 onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
//                             >
//                                 Previous
//                             </Button>
//
//                             {currentQuestionIndex < questions.length - 1 ? (
//                                 <Button
//                                     variant="contained"
//                                     onClick={() => setCurrentQuestionIndex(prev => prev + 1)}
//                                 >
//                                     Next
//                                 </Button>
//                             ) : (
//                                 <Button
//                                     variant="contained"
//                                     color="success"
//                                     startIcon={<SendIcon />}
//                                     onClick={() => setShowSubmitDialog(true)}
//                                 >
//                                     Submit Exam
//                                 </Button>
//                             )}
//                         </Box>
//                     </CardContent>
//                 </Card>
//             </Container>
//
//             {/* Submit Dialog */}
//             <Dialog open={showSubmitDialog} onClose={() => setShowSubmitDialog(false)}>
//                 <DialogTitle>Submit Exam?</DialogTitle>
//                 <DialogContent>
//                     <Typography>
//                         Are you sure you want to submit this exam? You cannot make changes after submission.
//                     </Typography>
//                     <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block' }}>
//                         Answered: {Object.keys(answers).length} / {questions.length}
//                     </Typography>
//                 </DialogContent>
//                 <DialogActions>
//                     <Button onClick={() => setShowSubmitDialog(false)}>Cancel</Button>
//                     <Button onClick={handleSubmit} variant="contained" color="primary">
//                         Submit
//                     </Button>
//                 </DialogActions>
//             </Dialog>
//         </Box>
//     );
// };
//
// export default TakeExam;

// final working code:
// import React, { useState, useEffect, useRef } from 'react';
// import * as faceapi from "face-api.js";
// import {
//     Container,
//     Typography,
//     Card,
//     CardContent,
//     Button,
//     Radio,
//     RadioGroup,
//     FormControlLabel,
//     TextField,
//     Box,
//     Alert,
//     AlertTitle,
//     Dialog,
//     DialogTitle,
//     DialogContent,
//     DialogActions,
//     LinearProgress,
//     Chip,
//     Tooltip,
//     Paper
// } from '@mui/material';
// import {
//     Videocam as VideocamIcon,
//     Fullscreen as FullscreenIcon,
//     Warning as WarningIcon,
//     Send as SendIcon
// } from '@mui/icons-material';
// import { useParams, useLocation, useNavigate } from 'react-router-dom';
// import api from '../services/api';
//
// const tinyOptions = new faceapi.TinyFaceDetectorOptions({
//     inputSize: 224,
//     scoreThreshold: 0.5
// });
//
// const TakeExam = () => {
//     const { examId } = useParams();
//     const location = useLocation();
//     const navigate = useNavigate();
//
//     const [assignment, setAssignment] = useState(null);
//     const [questions, setQuestions] = useState([]);
//     const [submission, setSubmission] = useState(null);
//     const [answers, setAnswers] = useState({});
//     const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
//     const [timeRemaining, setTimeRemaining] = useState(0);
//     const [cameraStream, setCameraStream] = useState(null);
//     const [cameraError, setCameraError] = useState('');
//     const [violations, setViolations] = useState({
//         tabSwitches: 0,
//         fullscreenExits: 0,
//         copyPastes: 0,
//         multipleMonitors: 0,
//         lookingAway: 0,
//         noFaceDetected: 0,
//         multipleFaces: 0
//     });
//     const [showSubmitDialog, setShowSubmitDialog] = useState(false);
//     const [isFullscreen, setIsFullscreen] = useState(false);
//     const [modelsLoaded, setModelsLoaded] = useState(false);
//     const [showStartButton, setShowStartButton] = useState(false);
//
//     const videoRef = useRef(null);
//     const canvasRef = useRef(null);
//     const snapshotIntervalRef = useRef(null);
//     const timerRef = useRef(null);
//     const faceDetectionIntervalRef = useRef(null);
//     const lastNoFaceLogRef = useRef(0);
//     const lastMultiFaceLogRef = useRef(0);
//     const debugCanvasRef = useRef(null);
//
//     useEffect(() => {
//         const initExam = async () => {
//             try {
//                 const submissionId = location.state?.submissionId;
//
//                 if (submissionId) {
//                     const response = await api.get(`/exam-assignments/${examId}`);
//                     setAssignment(response.data.assignment);
//                     setQuestions(response.data.questions);
//
//                     const subResponse = await api.get(`/exam-submissions/${submissionId}`);
//                     setSubmission(subResponse.data.submission);           // resume: take nested .submission
//                     console.log('[SUBMISSION RESUME] Set ID:', subResponse.data.submission?.id);
//                 } else {
//                     const response = await api.post(`/exam-submissions/start/${examId}`);
//                     setSubmission(response.data.submission);              // new: already nested .submission
//                     setQuestions(response.data.questions);
//                     setAssignment(response.data.submission.examAssignment);
//                     setTimeRemaining(response.data.submission.examAssignment.durationMinutes * 60);
//                     console.log('[SUBMISSION NEW] Set ID:', response.data.submission?.id);
//                 }
//             } catch (err) {
//                 alert('Failed to load exam: ' + (err.response?.data?.message || err.message));
//                 navigate('/student/exams');
//             }
//         };
//
//         initExam();
//     }, [examId, location.state, navigate]);
//
//     useEffect(() => {
//         if (assignment?.cameraRequired) {
//             startCamera();
//         }
//
//         return () => {
//             stopCamera();
//             if (faceDetectionIntervalRef.current) clearInterval(faceDetectionIntervalRef.current);
//         };
//     }, [assignment]);
//
//     useEffect(() => {
//         if (assignment) {
//             detectMultipleMonitors();
//         }
//     }, [assignment]);
//
//     useEffect(() => {
//         if (timeRemaining > 0) {
//             timerRef.current = setInterval(() => {
//                 setTimeRemaining(prev => {
//                     if (prev <= 1) {
//                         handleAutoSubmit();
//                         return 0;
//                     }
//                     return prev - 1;
//                 });
//             }, 1000);
//         }
//
//         return () => clearInterval(timerRef.current);
//     }, [timeRemaining]);
//
//     useEffect(() => {
//         const handleVisibilityChange = () => {
//             if (document.hidden && !assignment?.tabSwitchAllowed) {
//                 logViolation('TAB_SWITCH', 'Student switched tabs', 'HIGH');
//                 setViolations(prev => ({ ...prev, tabSwitches: prev.tabSwitches + 1 }));
//             }
//         };
//
//         document.addEventListener('visibilitychange', handleVisibilityChange);
//         return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
//     }, [assignment]);
//
//     useEffect(() => {
//         const handleFullscreenChange = () => {
//             const nowFullscreen = !!document.fullscreenElement;
//             setIsFullscreen(nowFullscreen);
//
//             if (!nowFullscreen && assignment?.fullScreenRequired) {
//                 logViolation('FULLSCREEN_EXIT', 'Student exited fullscreen mode', 'HIGH');
//                 setViolations(prev => ({ ...prev, fullscreenExits: prev.fullscreenExits + 1 }));
//             }
//         };
//
//         document.addEventListener('fullscreenchange', handleFullscreenChange);
//         return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
//     }, [assignment]);
//
//     useEffect(() => {
//         if (!assignment?.copyPasteAllowed) {
//             const handleCopyOrCut = (e) => {
//                 e.preventDefault();
//                 logViolation('COPY_ATTEMPT', 'Copy/cut blocked', 'MEDIUM');
//                 setViolations(prev => ({ ...prev, copyPastes: prev.copyPastes + 1 }));
//             };
//
//             const handlePaste = (e) => {
//                 e.preventDefault();
//                 logViolation('PASTE_ATTEMPT', 'Paste blocked', 'MEDIUM');
//                 setViolations(prev => ({ ...prev, copyPastes: prev.copyPastes + 1 }));
//             };
//
//             document.addEventListener('copy', handleCopyOrCut);
//             document.addEventListener('cut', handleCopyOrCut);
//             document.addEventListener('paste', handlePaste);
//
//             return () => {
//                 document.removeEventListener('copy', handleCopyOrCut);
//                 document.removeEventListener('cut', handleCopyOrCut);
//                 document.removeEventListener('paste', handlePaste);
//             };
//         }
//     }, [assignment]);
//
//     useEffect(() => {
//         const loadModels = async () => {
//             try {
//                 await Promise.all([
//                     faceapi.nets.tinyFaceDetector.loadFromUri("/models/tiny_face_detector"),
//                     faceapi.nets.faceLandmark68Net.loadFromUri("/models/face_landmark_68")
//                 ]);
//                 setModelsLoaded(true);
//             } catch (error) {
//                 console.error("Error loading face-api models:", error);
//             }
//         };
//         loadModels();
//     }, []);
//
//     useEffect(() => {
//         if (!modelsLoaded || !cameraStream || !videoRef.current || !submission?.id) return;
//
//         console.log("All prerequisites ready → starting face detection interval");
//
//         faceDetectionIntervalRef.current = setInterval(() => {
//             detectFace();
//         }, 3000);
//
//         return () => {
//             if (faceDetectionIntervalRef.current) clearInterval(faceDetectionIntervalRef.current);
//         };
//     }, [modelsLoaded, cameraStream, submission?.id]);  // ← add submission?.id here
//
//     useEffect(() => {
//         if (assignment?.fullScreenRequired && !isFullscreen) {
//             setShowStartButton(true);
//         }
//     }, [assignment, isFullscreen]);
//
//     const startCamera = async () => {
//         try {
//             if (!navigator.mediaDevices?.getUserMedia) {
//                 setCameraError('Camera not supported in this browser.');
//                 return;
//             }
//
//             const stream = await navigator.mediaDevices.getUserMedia({
//                 video: { width: 640, height: 480 },
//                 audio: false
//             });
//             setCameraStream(stream);
//             if (videoRef.current) videoRef.current.srcObject = stream;
//
//             startSnapshots();
//         } catch (err) {
//             let message = 'Camera access failed. ';
//             if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
//                 message += 'Please allow camera access.';
//             } else if (err.name === 'NotFoundError') {
//                 message += 'No camera found.';
//             } else {
//                 message += err.message;
//             }
//             setCameraError(message);
//             logViolation('CAMERA_BLOCKED', `${err.name} - ${err.message}`, 'CRITICAL');
//         }
//     };
//
//     const stopCamera = () => {
//         if (cameraStream?.getTracks) {
//             cameraStream.getTracks().forEach(track => track.stop());
//             setCameraStream(null);
//         }
//         if (snapshotIntervalRef.current) clearInterval(snapshotIntervalRef.current);
//     };
//
//     const startSnapshots = () => {
//         const interval = (assignment?.snapshotIntervalSeconds || 30) * 1000;
//         snapshotIntervalRef.current = setInterval(captureSnapshot, interval);
//     };
//
//     const captureSnapshot = async () => {
//         if (!videoRef.current || !canvasRef.current) return;
//
//         const canvas = canvasRef.current;
//         const video = videoRef.current;
//         canvas.width = video.videoWidth;
//         canvas.height = video.videoHeight;
//         canvas.getContext('2d').drawImage(video, 0, 0);
//
//         canvas.toBlob(async (blob) => {
//             if (blob && submission?.id) {
//                 const formData = new FormData();
//                 formData.append('snapshot', blob, 'snapshot.jpg');
//                 try {
//                     await api.post(`/exam-submissions/${submission.id}/upload-snapshot`, formData, {
//                         headers: { 'Content-Type': 'multipart/form-data' }
//                     });
//                 } catch (err) {
//                     console.error('Snapshot upload failed:', err);
//                 }
//             }
//         }, 'image/jpeg', 0.8);
//     };
//
//     const enterFullscreen = () => {
//         if (document.documentElement.requestFullscreen) {
//             document.documentElement.requestFullscreen().catch(err => {
//                 console.error('Fullscreen failed:', err);
//             });
//         }
//     };
//
//     const detectMultipleMonitors = () => {
//         if (window.screen.isExtended) {
//             logViolation('MULTIPLE_MONITORS', 'Multiple monitors detected', 'HIGH');
//             setViolations(prev => ({ ...prev, multipleMonitors: prev.multipleMonitors + 1 }));
//         }
//     };
//
//     const detectFace = async () => {
//         if (!videoRef.current?.videoWidth || !modelsLoaded) return;
//
//         const video = videoRef.current;
//
//         console.log("Video readyState:", video?.readyState);
//         console.log("Video size:", video?.videoWidth, video?.videoHeight);
//
//         if (!video || video.readyState < 2) {
//             console.log("Video not ready yet");
//             return;
//         }
//
//
//         try {
//             const video = videoRef.current;
//
//             const detections = await faceapi
//                 .detectAllFaces(video, tinyOptions)
//                 .withFaceLandmarks();
//
//             const faceCount = detections.length;
//
//             // ──────────────────────────────────────────────
//             // DRAW ON DEBUG CANVAS (this is the new part)
//             if (debugCanvasRef.current) {
//                 const canvas = debugCanvasRef.current;
//                 const ctx = canvas.getContext('2d');
//
//                 canvas.width = video.videoWidth;
//                 canvas.height = video.videoHeight;
//
//                 ctx.clearRect(0, 0, canvas.width, canvas.height);
//
//                 // Draw video frame first
//                 ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
//
//                 const resizedDetections = faceapi.resizeResults(detections, {
//                     width: canvas.width,
//                     height: canvas.height
//                 });
//
//                 faceapi.draw.drawDetections(canvas, resizedDetections);
//                 faceapi.draw.drawFaceLandmarks(canvas, resizedDetections);
//
//                 ctx.font = 'bold 18px Arial';
//                 ctx.fillStyle = faceCount > 0 ? 'lime' : 'red';
//                 ctx.fillText(`Faces: ${faceCount}`, 10, 30);
//             }
//
//
//             const now = Date.now();
//
//             if (faceCount === 0) {
//                 if (now - lastNoFaceLogRef.current > 30000) {  // 30 seconds cooldown
//                     logViolation('FACE_NOT_DETECTED', 'No face detected', 'CRITICAL');
//                     lastNoFaceLogRef.current = now;
//                     setViolations(prev => ({ ...prev, noFaceDetected: prev.noFaceDetected + 1 }));
//                 }
//             }
//
//             if (faceCount > 1) {
//                 if (now - lastMultiFaceLogRef.current > 30000) {
//                     logViolation('MULTIPLE_FACES', `${faceCount} faces detected`, 'CRITICAL');
//                     lastMultiFaceLogRef.current = now;
//                     setViolations(prev => ({ ...prev, multipleFaces: prev.multipleFaces + 1 }));
//                 }
//             }
//
//             // Optional: log every detection result to console
//             console.log(`[Detection ${new Date().toLocaleTimeString()}] Faces detected: ${faceCount}`);
//
//         } catch (err) {
//             console.error("Face detection error:", err);
//         }
//     };
//
//     const logViolation = async (eventType, details, severity) => {
//         if (!submission) {
//             console.warn('Cannot log violation - submission is null/undefined');
//             return;
//         }
//         if (!submission.id) {
//             console.warn('Cannot log violation - submission.id is missing or falsy', {
//                 submissionId: submission.id,
//                 submissionKeys: Object.keys(submission)
//             });
//             return;
//         }
//
//         try {
//             await api.post(`/exam-submissions/${submission.id}/log-proctoring`, {
//                 eventType,
//                 details,
//                 severity
//             });
//             // Optional: console.log(`Logged: ${eventType}`);
//         } catch (err) {
//             console.error('Failed to log violation:', err.response?.data || err.message);
//         }
//     };
//
//     const handleAnswerChange = (questionId, value) => {
//         setAnswers(prev => ({ ...prev, [questionId]: value }));
//
//         if (submission?.id) {
//             api.post(`/exam-submissions/${submission.id}/save-answer`, {
//                 questionId,
//                 answerText: value
//             }).catch(err => console.error('Auto-save failed:', err));
//         }
//     };
//
//     const handleAutoSubmit = async () => {
//         if (!submission?.id) return;
//         try {
//             await api.post(`/exam-submissions/${submission.id}/submit`);
//             stopCamera();
//             alert('Time up! Exam auto-submitted.');
//             navigate('/student/exams');
//         } catch (err) {
//             console.error('Auto-submit failed:', err);
//         }
//     };
//
//     const handleSubmit = async () => {
//         if (!submission?.id) return;
//         try {
//             await api.post(`/exam-submissions/${submission.id}/submit`);
//             stopCamera();
//             setShowSubmitDialog(false);
//             alert('Exam submitted successfully!');
//             navigate('/student/exams');
//         } catch (err) {
//             alert('Failed to submit exam: ' + (err.response?.data?.message || err.message));
//         }
//     };
//
//     const formatTime = (seconds) => {
//         const mins = Math.floor(seconds / 60);
//         const secs = seconds % 60;
//         return `${mins}:${secs.toString().padStart(2, '0')}`;
//     };
//
//     if (!assignment || !questions.length) {
//         return <Container><Typography>Loading...</Typography></Container>;
//     }
//
//     if (cameraError && assignment.cameraRequired) {
//         return (
//             <Container maxWidth="md">
//                 <Paper elevation={3} sx={{ mt: 4, p: 4 }}>
//                     <Alert severity="error" sx={{ mb: 3 }}>
//                         <AlertTitle>Camera Access Required</AlertTitle>
//                         {cameraError}
//                     </Alert>
//                     <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
//                         <Button
//                             variant="contained"
//                             color="primary"
//                             onClick={() => {
//                                 setCameraError('');
//                                 startCamera();
//                             }}
//                             startIcon={<VideocamIcon />}
//                         >
//                             Retry Camera Access
//                         </Button>
//                         <Button variant="outlined" onClick={() => navigate('/student/exams')}>
//                             Back to Exams
//                         </Button>
//                     </Box>
//                 </Paper>
//             </Container>
//         );
//     }
//
//     const currentQuestion = questions[currentQuestionIndex];
//
//     return (
//         <Box sx={{ minHeight: '100vh', bgcolor: '#f5f5f5' }}>
// {/*             <video ref={videoRef} autoPlay muted style={{ display: 'none' }} /> */}
//             <video
//               ref={videoRef}
//               autoPlay
//               muted
//               playsInline
//               style={{
//                 position: 'absolute',
//                 top: 0,
//                 left: 0,
//                 width: '1px',
//                 height: '1px',
//                 opacity: 0,
//                 pointerEvents: 'none'
//               }}
//             />
//
//             <canvas ref={canvasRef} style={{ display: 'none' }} />
//
//             <Paper sx={{ p: 2, mb: 2, position: 'sticky', top: 0, zIndex: 1000 }}>
//                 <Box display="flex" justifyContent="space-between" alignItems="center">
//                     <Typography variant="h6">{assignment.title}</Typography>
//                     <Box display="flex" gap={2} alignItems="center">
//                         {cameraStream && <Chip icon={<VideocamIcon />} label="Camera Active" color="success" size="small" />}
//                         {isFullscreen && <Chip icon={<FullscreenIcon />} label="Fullscreen" color="info" size="small" />}
//                         <Tooltip
//                             title={
//                                 <Box>
//                                     <Typography variant="caption" display="block">Tab Switches: {violations.tabSwitches}</Typography>
//                                     <Typography variant="caption" display="block">Fullscreen Exits: {violations.fullscreenExits}</Typography>
//                                     <Typography variant="caption" display="block">Copy/Paste: {violations.copyPastes}</Typography>
//                                     <Typography variant="caption" display="block">Multiple Monitors: {violations.multipleMonitors}</Typography>
//                                     <Typography variant="caption" display="block">No Face: {violations.noFaceDetected}</Typography>
//                                     <Typography variant="caption" display="block">Multiple Faces: {violations.multipleFaces}</Typography>
//                                 </Box>
//                             }
//                             arrow
//                         >
//                             <Chip
//                                 icon={<WarningIcon />}
//                                 label={`Violations: ${Object.values(violations).reduce((a, b) => a + b, 0)}`}
//                                 color={Object.values(violations).some(v => v > 0) ? "error" : "default"}
//                                 size="small"
//                             />
//                         </Tooltip>
//                         <Typography variant="h6" color={timeRemaining < 300 ? "error" : "primary"}>
//                             {formatTime(timeRemaining)}
//                         </Typography>
//                     </Box>
//                 </Box>
//                 <LinearProgress
//                     variant="determinate"
//                     value={((currentQuestionIndex + 1) / questions.length) * 100}
//                     sx={{ mt: 1 }}
//                 />
//             </Paper>
//
//             <Box sx={{ mt: 4, textAlign: 'center', mb: 4 }}>
//                 <Typography variant="subtitle1" gutterBottom color="primary">
//                     Face Detection Debug Preview
//                 </Typography>
//                 <canvas
//                     ref={debugCanvasRef}
//                     width={320}
//                     height={240}
//                     style={{
//                         border: '4px solid #00ff00',
//                         borderRadius: '12px',
//                         background: '#111',
//                         boxShadow: '0 4px 12px rgba(0,255,0,0.3)',
//                         maxWidth: '100%'
//                     }}
//                 />
//                 <Typography variant="caption" sx={{ mt: 1, display: 'block', color: 'text.secondary' }}>
//                     Green box + blue landmarks = Face DETECTED successfully
//                     <br />
//                     Empty/black = Face NOT detected
//                 </Typography>
//             </Box>
//
//             {showStartButton && (
//                 <Box sx={{ textAlign: 'center', py: 10 }}>
//                     <Typography variant="h4" gutterBottom>
//                         Exam requires fullscreen mode
//                     </Typography>
//                     <Button
//                         variant="contained"
//                         color="primary"
//                         size="large"
//                         onClick={() => {
//                             enterFullscreen();
//                             setShowStartButton(false);
//                         }}
//                         startIcon={<FullscreenIcon />}
//                     >
//                         Enter Fullscreen & Start Exam
//                     </Button>
//                 </Box>
//             )}
//
//             {!showStartButton && (
//                 <Container maxWidth="md">
//                     <Card>
//                         <CardContent>
//                             <Typography variant="subtitle2" color="text.secondary" gutterBottom>
//                                 Question {currentQuestionIndex + 1} of {questions.length}
//                             </Typography>
//                             <Typography variant="h6" paragraph>
//                                 {currentQuestion.questionText}
//                             </Typography>
//                             <Typography variant="caption" color="text.secondary">
//                                 Marks: {currentQuestion.marks}
//                             </Typography>
//
//                             <Box sx={{ mt: 3 }}>
//                                 {currentQuestion.questionType === 'MCQ' && (
//                                     <RadioGroup
//                                         value={answers[currentQuestion.id] || ''}
//                                         onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
//                                     >
//                                         {JSON.parse(currentQuestion.options || '[]').map((option, idx) => (
//                                             <FormControlLabel
//                                                 key={idx}
//                                                 value={option}
//                                                 control={<Radio />}
//                                                 label={option}
//                                             />
//                                         ))}
//                                     </RadioGroup>
//                                 )}
//
//                                 {currentQuestion.questionType === 'TRUE_FALSE' && (
//                                     <RadioGroup
//                                         value={answers[currentQuestion.id] || ''}
//                                         onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
//                                     >
//                                         <FormControlLabel value="True" control={<Radio />} label="True" />
//                                         <FormControlLabel value="False" control={<Radio />} label="False" />
//                                     </RadioGroup>
//                                 )}
//
//                                 {(currentQuestion.questionType === 'SHORT_ANSWER' || currentQuestion.questionType === 'FILL_BLANK') && (
//                                     <TextField
//                                         fullWidth
//                                         variant="outlined"
//                                         placeholder="Enter your answer"
//                                         value={answers[currentQuestion.id] || ''}
//                                         onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
//                                         multiline={currentQuestion.questionType === 'SHORT_ANSWER'}
//                                         rows={currentQuestion.questionType === 'SHORT_ANSWER' ? 3 : 1}
//                                     />
//                                 )}
//
//                                 {currentQuestion.questionType === 'LONG_ANSWER' && (
//                                     <TextField
//                                         fullWidth
//                                         variant="outlined"
//                                         placeholder="Write your answer here"
//                                         value={answers[currentQuestion.id] || ''}
//                                         onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
//                                         multiline
//                                         rows={8}
//                                     />
//                                 )}
//                             </Box>
//
//                             <Box display="flex" justifyContent="space-between" sx={{ mt: 4 }}>
//                                 <Button
//                                     variant="outlined"
//                                     disabled={currentQuestionIndex === 0}
//                                     onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
//                                 >
//                                     Previous
//                                 </Button>
//
//                                 {currentQuestionIndex < questions.length - 1 ? (
//                                     <Button
//                                         variant="contained"
//                                         onClick={() => setCurrentQuestionIndex(prev => prev + 1)}
//                                     >
//                                         Next
//                                     </Button>
//                                 ) : (
//                                     <Button
//                                         variant="contained"
//                                         color="success"
//                                         startIcon={<SendIcon />}
//                                         onClick={() => setShowSubmitDialog(true)}
//                                     >
//                                         Submit Exam
//                                     </Button>
//                                 )}
//                             </Box>
//                         </CardContent>
//                     </Card>
//                 </Container>
//             )}
//
//             <Dialog open={showSubmitDialog} onClose={() => setShowSubmitDialog(false)}>
//                 <DialogTitle>Submit Exam?</DialogTitle>
//                 <DialogContent>
//                     <Typography>
//                         Are you sure you want to submit this exam? You cannot make changes after submission.
//                     </Typography>
//                     <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block' }}>
//                         Answered: {Object.keys(answers).length} / {questions.length}
//                     </Typography>
//                 </DialogContent>
//                 <DialogActions>
//                     <Button onClick={() => setShowSubmitDialog(false)}>Cancel</Button>
//                     <Button onClick={handleSubmit} variant="contained" color="primary">
//                         Submit
//                     </Button>
//                 </DialogActions>
//             </Dialog>
//         </Box>
//     );
// };
//
// export default TakeExam;

import React, { useState, useEffect, useRef } from 'react';
import * as faceapi from "face-api.js";
import {
    Container, Typography, Card, CardContent, Button,
    Radio, RadioGroup, FormControlLabel, TextField,
    Box, Alert, AlertTitle, Dialog, DialogTitle,
    DialogContent, DialogActions, LinearProgress,
    Chip, Tooltip, Paper
} from '@mui/material';
import {
    Videocam as VideocamIcon,
    Fullscreen as FullscreenIcon,
    Warning as WarningIcon,
    Send as SendIcon
} from '@mui/icons-material';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import api from '../services/api';

/* Face detection configuration (can tune inputSize & scoreThreshold) */
const tinyOptions = new faceapi.TinyFaceDetectorOptions({
    inputSize: 224,        // ← Detection resolution (customizable)
    scoreThreshold: 0.5    // ← Detection confidence threshold (customizable)
});



const TakeExam = () => {

    /* Route & navigation hooks */
    const { examId } = useParams();
    const location = useLocation();
    const navigate = useNavigate();

    /* Core exam state */
    const [assignment, setAssignment] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [submission, setSubmission] = useState(null);
    const [answers, setAnswers] = useState({});
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [timeRemaining, setTimeRemaining] = useState(0);

    /* Camera & proctoring state */
    const [cameraStream, setCameraStream] = useState(null);
    const [cameraError, setCameraError] = useState('');
    const [violations, setViolations] = useState({
        tabSwitches: 0,
        fullscreenExits: 0,
        copyPastes: 0,
        multipleMonitors: 0,
        lookingAway: 0,
        noFaceDetected: 0,
        multipleFaces: 0
    });

    const [showSubmitDialog, setShowSubmitDialog] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [modelsLoaded, setModelsLoaded] = useState(false);
    const [showStartButton, setShowStartButton] = useState(false);

    /* Refs */
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const snapshotIntervalRef = useRef(null);
    const timerRef = useRef(null);
    const faceDetectionIntervalRef = useRef(null);
    const lastNoFaceLogRef = useRef(0);       // ← Cooldown tracker (customizable)
    const lastMultiFaceLogRef = useRef(0);    // ← Cooldown tracker (customizable)
    const debugCanvasRef = useRef(null);

    const proctoringReady = Boolean(submission?.id && assignment);

    /* Initialize exam (resume or new submission) */
    useEffect(() => {
        const initExam = async () => {
            try {
                const submissionId = location.state?.submissionId;

                if (submissionId) {
                    const response = await api.get(`/exam-assignments/${examId}`);
                    setAssignment(response.data.assignment);
                    setQuestions(response.data.questions);

                    const subResponse = await api.get(`/exam-submissions/${submissionId}`);
                    setSubmission(subResponse.data.submission);
                    console.log('[SUBMISSION RESUME] Set ID:', subResponse.data.submission?.id);
                } else {
                    const response = await api.post(`/exam-submissions/start/${examId}`);
                    setSubmission(response.data.submission);
                    setQuestions(response.data.questions);
                    setAssignment(response.data.submission.examAssignment);
                    setTimeRemaining(response.data.submission.examAssignment.durationMinutes * 60);
                    console.log('[SUBMISSION NEW] Set ID:', response.data.submission?.id);
                }
            } catch (err) {
                alert('Failed to load exam: ' + (err.response?.data?.message || err.message));
                navigate('/student/exams');
            }
        };

        initExam();
    }, [examId, location.state, navigate]);

    /* Start/stop camera when assignment changes */
    useEffect(() => {
        if (assignment?.cameraRequired) {
            startCamera();
        }

        return () => {
            stopCamera();
            if (faceDetectionIntervalRef.current) {
                clearInterval(faceDetectionIntervalRef.current);
            }
        };
    }, [assignment]);


    /* Detect multiple monitor setup once assignment loads */
    useEffect(() => {
        if (!proctoringReady) return;
        detectMultipleMonitors();
    }, [proctoringReady]);

    /* Exam countdown timer */
    useEffect(() => {
        if (timeRemaining > 0) {
            timerRef.current = setInterval(() => {
                setTimeRemaining(prev => {
                    if (prev <= 1) {
                        handleAutoSubmit();
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }

        return () => clearInterval(timerRef.current);
    }, [timeRemaining]);

    /* Detect tab switch violations */
    useEffect(() => {
        if (!proctoringReady) return;
        const handleVisibilityChange = () => {
            if (document.hidden && !assignment?.tabSwitchAllowed) {
                logViolation('TAB_SWITCH', 'Student switched tabs', 'HIGH');
                setViolations(prev => ({ ...prev, tabSwitches: prev.tabSwitches + 1 }));
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);
        return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
    }, [proctoringReady, assignment]);

    /* Detect fullscreen exit violations */
    useEffect(() => {
        if (!proctoringReady) return;
        const handleFullscreenChange = () => {
            const nowFullscreen = !!document.fullscreenElement;
            setIsFullscreen(nowFullscreen);

            if (!nowFullscreen && assignment?.fullScreenRequired) {
                logViolation('FULLSCREEN_EXIT', 'Student exited fullscreen mode', 'HIGH');
                setViolations(prev => ({ ...prev, fullscreenExits: prev.fullscreenExits + 1 }));
            }
        };

        document.addEventListener('fullscreenchange', handleFullscreenChange);
        return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
    }, [proctoringReady, assignment]);

    /* Block copy/cut/paste if not allowed */
    useEffect(() => {
        if (!proctoringReady) return;
        if (!assignment?.copyPasteAllowed) {
            const blockAction = (type, severity) => (e) => {
                e.preventDefault();
                logViolation(type, 'Clipboard action blocked', severity);
                setViolations(prev => ({ ...prev, copyPastes: prev.copyPastes + 1 }));
            };

            document.addEventListener('copy', blockAction('COPY_ATTEMPT', 'MEDIUM'));
            document.addEventListener('cut', blockAction('CUT_ATTEMPT', 'MEDIUM'));
            document.addEventListener('paste', blockAction('PASTE_ATTEMPT', 'MEDIUM'));

            return () => {
                document.removeEventListener('copy', blockAction);
                document.removeEventListener('cut', blockAction);
                document.removeEventListener('paste', blockAction);
            };
        }
    }, [proctoringReady, assignment]);

    /* Load face-api models once */
    useEffect(() => {
        const loadModels = async () => {
            try {
                await Promise.all([
                    faceapi.nets.tinyFaceDetector.loadFromUri("/models/tiny_face_detector"),
                    faceapi.nets.faceLandmark68Net.loadFromUri("/models/face_landmark_68")
                ]);
                setModelsLoaded(true);
            } catch (error) {
                console.error("Error loading face-api models:", error);
            }
        };
        loadModels();
    }, []);

    /* Start face detection interval when everything is ready */
    useEffect(() => {
        if (!modelsLoaded || !cameraStream || !videoRef.current || !submission?.id) return;

        faceDetectionIntervalRef.current = setInterval(() => {
            detectFace();
        }, 100); // ← Detection frequency (customizable)

        return () => {
            if (faceDetectionIntervalRef.current) clearInterval(faceDetectionIntervalRef.current);
        };
    }, [modelsLoaded, cameraStream, submission?.id]);

    /* Enforce fullscreen start button */
    useEffect(() => {
        if (assignment?.fullScreenRequired && !isFullscreen) {
            setShowStartButton(true);
        }
    }, [assignment, isFullscreen]);

    /* Start camera stream */
    const startCamera = async () => {
        try {
            if (!navigator.mediaDevices?.getUserMedia) {
                setCameraError('Camera not supported in this browser.');
                return;
            }

            const stream = await navigator.mediaDevices.getUserMedia({
                video: { width: 320, height: 240 }, // ← Resolution (customizable)
                audio: false
            });

            setCameraStream(stream);
            if (videoRef.current) videoRef.current.srcObject = stream;

            startSnapshots();

        } catch (err) {
            setCameraError('Camera access failed.');
            logViolation('CAMERA_BLOCKED', `${err.name} - ${err.message}`, 'CRITICAL');
        }
    };

    /* Stop camera & snapshot intervals */
    const stopCamera = () => {
        if (cameraStream?.getTracks) {
            cameraStream.getTracks().forEach(track => track.stop());
            setCameraStream(null);
        }
        if (snapshotIntervalRef.current) clearInterval(snapshotIntervalRef.current);
    };

    /* Start periodic snapshot uploads */
    const startSnapshots = () => {
        const interval = (assignment?.snapshotIntervalSeconds || 30) * 1000; // ← Snapshot interval (customizable)
        snapshotIntervalRef.current = setInterval(captureSnapshot, interval);
    };

    /* Capture and upload snapshot */
    const captureSnapshot = async () => {
        if (!videoRef.current || !canvasRef.current) return;

        const canvas = canvasRef.current;
        const video = videoRef.current;

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext('2d').drawImage(video, 0, 0);

        canvas.toBlob(async (blob) => {
            if (blob && submission?.id) {
                const formData = new FormData();
                formData.append('snapshot', blob, 'snapshot.jpg');

                await api.post(
                    `/exam-submissions/${submission.id}/upload-snapshot`,
                    formData,
                    { headers: { 'Content-Type': 'multipart/form-data' } }
                );
            }
        }, 'image/jpeg', 0.8);
    };

    /* Enter fullscreen mode */
    const enterFullscreen = () => {
        if (document.documentElement.requestFullscreen) {
            document.documentElement.requestFullscreen().catch(console.error);
        }
    };

    /* Detect multiple monitors (basic check) */
    const detectMultipleMonitors = () => {
        if (window.screen.isExtended) {
            logViolation('MULTIPLE_MONITORS', 'Multiple monitors detected', 'HIGH');
            setViolations(prev => ({ ...prev, multipleMonitors: prev.multipleMonitors + 1 }));
        }
    };

    /* Perform face detection + violation logic */
    const detectFace = async () => {
        if (!videoRef.current?.videoWidth || !modelsLoaded) return;

        const video = videoRef.current;
        if (video.readyState < 2) return;

        try {
            const detections = await faceapi
                .detectAllFaces(video, tinyOptions)
                .withFaceLandmarks();

            const faceCount = detections.length;

            if (debugCanvasRef.current) {
                const canvas = debugCanvasRef.current;
                const ctx = canvas.getContext('2d');

                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;

                ctx.clearRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

                const resizedDetections = faceapi.resizeResults(detections, {
                    width: canvas.width,
                    height: canvas.height
                });

                faceapi.draw.drawDetections(canvas, resizedDetections);
                faceapi.draw.drawFaceLandmarks(canvas, resizedDetections);

                ctx.font = 'bold 18px Arial';
                ctx.fillStyle = faceCount > 0 ? 'lime' : 'red';
                ctx.fillText(`Faces: ${faceCount}`, 10, 30);
            }

            const now = Date.now();

            if (faceCount === 0 && now - lastNoFaceLogRef.current > 30000) {
                logViolation('FACE_NOT_DETECTED', 'No face detected', 'CRITICAL');
                lastNoFaceLogRef.current = now;
                setViolations(prev => ({ ...prev, noFaceDetected: prev.noFaceDetected + 1 }));
            }

            if (faceCount > 1 && now - lastMultiFaceLogRef.current > 30000) {
                logViolation('MULTIPLE_FACES', `${faceCount} faces detected`, 'CRITICAL');
                lastMultiFaceLogRef.current = now;
                setViolations(prev => ({ ...prev, multipleFaces: prev.multipleFaces + 1 }));
            }

        } catch (err) {
            console.error("Face detection error:", err);
        }
    };

    /* Log proctoring violation to backend */
    const logViolation = async (eventType, details, severity) => {
        console.log("LOG VIOLATION CALLED:", eventType);

        if (!submission?.id) {
            console.log("Submission ID missing");
            return;
        }

        try {
            await api.post(`/exam-submissions/${submission.id}/log-proctoring`, {
                eventType,
                details,
                severity
            });
        } catch (err) {
            console.error('Failed to log violation:', err);
        }
    };

    /* Save answer (auto-save enabled) */
    const handleAnswerChange = (questionId, value) => {
        setAnswers(prev => ({ ...prev, [questionId]: value }));

        if (submission?.id) {
            api.post(`/exam-submissions/${submission.id}/save-answer`, {
                questionId,
                answerText: value
            }).catch(err => console.error('Auto-save failed:', err));
        }
    };

    /* Auto-submit exam when timer ends */
    const handleAutoSubmit = async () => {
        if (!submission?.id) return;

        await api.post(`/exam-submissions/${submission.id}/submit`);
        stopCamera();
        navigate('/student/exams');
    };

    /* Manual submit handler */
    const handleSubmit = async () => {
        if (!submission?.id) return;

        await api.post(`/exam-submissions/${submission.id}/submit`);
        stopCamera();
        setShowSubmitDialog(false);
        navigate('/student/exams');
    };

    /* Format seconds into MM:SS */
    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    if (!assignment || !questions.length) {
        return <Container><Typography>Loading...</Typography></Container>;
    }

    const currentQuestion = questions[currentQuestionIndex];

        return (
            <Box sx={{ minHeight: '100vh', bgcolor: '#f5f5f5' }}>
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '1px',
                    height: '1px',
                    opacity: 0,
                    pointerEvents: 'none'
                  }}
                />

                <canvas ref={canvasRef} style={{ display: 'none' }} />

                <Paper sx={{ p: 2, mb: 2, position: 'sticky', top: 0, zIndex: 1000 }}>
                    <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Typography variant="h6">{assignment.title}</Typography>
                        <Box display="flex" gap={2} alignItems="center">
                            {cameraStream && <Chip icon={<VideocamIcon />} label="Camera Active" color="success" size="small" />}
                            {isFullscreen && <Chip icon={<FullscreenIcon />} label="Fullscreen" color="info" size="small" />}
                            <Tooltip
                                title={
                                    <Box>
                                        <Typography variant="caption" display="block">Tab Switches: {violations.tabSwitches}</Typography>
                                        <Typography variant="caption" display="block">Fullscreen Exits: {violations.fullscreenExits}</Typography>
                                        <Typography variant="caption" display="block">Copy/Paste: {violations.copyPastes}</Typography>
                                        <Typography variant="caption" display="block">Multiple Monitors: {violations.multipleMonitors}</Typography>
                                        <Typography variant="caption" display="block">No Face: {violations.noFaceDetected}</Typography>
                                        <Typography variant="caption" display="block">Multiple Faces: {violations.multipleFaces}</Typography>
                                    </Box>
                                }
                                arrow
                            >
                                <Chip
                                    icon={<WarningIcon />}
                                    label={`Violations: ${Object.values(violations).reduce((a, b) => a + b, 0)}`}
                                    color={Object.values(violations).some(v => v > 0) ? "error" : "default"}
                                    size="small"
                                />
                            </Tooltip>
                            <Typography variant="h6" color={timeRemaining < 300 ? "error" : "primary"}>
                                {formatTime(timeRemaining)}
                            </Typography>
                        </Box>
                    </Box>
                    <LinearProgress
                        variant="determinate"
                        value={((currentQuestionIndex + 1) / questions.length) * 100}
                        sx={{ mt: 1 }}
                    />
                </Paper>

                <Box sx={{ mt: 4, textAlign: 'center', mb: 4 }}>
                    <Typography variant="subtitle1" gutterBottom color="primary">
                        Face Detection Debug Preview
                    </Typography>
                    <canvas
                        ref={debugCanvasRef}
                        width={200}
                        height={150}
                        style={{
                            border: '4px solid #00ff00',
                            borderRadius: '12px',
                            background: '#111',
                            boxShadow: '0 4px 12px rgba(0,255,0,0.3)',
                            maxWidth: '100%'
                        }}
                    />
                    <Typography variant="caption" sx={{ mt: 1, display: 'block', color: 'text.secondary' }}>
                        Green box + blue landmarks = Face DETECTED successfully
                        <br />
                        Empty/black = Face NOT detected
                    </Typography>
                </Box>

                {showStartButton && (
                    <Box sx={{ textAlign: 'center', py: 10 }}>
                        <Typography variant="h4" gutterBottom>
                            Exam requires fullscreen mode
                        </Typography>
                        <Button
                            variant="contained"
                            color="primary"
                            size="large"
                            onClick={() => {
                                enterFullscreen();
                                setShowStartButton(false);
                            }}
                            startIcon={<FullscreenIcon />}
                        >
                            Enter Fullscreen & Start Exam
                        </Button>
                    </Box>
                )}

                {!showStartButton && (
                    <Container maxWidth="md">
                        <Card>
                            <CardContent>
                                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                    Question {currentQuestionIndex + 1} of {questions.length}
                                </Typography>
                                <Typography variant="h6" paragraph>
                                    {currentQuestion.questionText}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                    Marks: {currentQuestion.marks}
                                </Typography>

                                <Box sx={{ mt: 3 }}>
                                    {currentQuestion.questionType === 'MCQ' && (
                                        <RadioGroup
                                            value={answers[currentQuestion.id] || ''}
                                            onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
                                        >
                                            {JSON.parse(currentQuestion.options || '[]').map((option, idx) => (
                                                <FormControlLabel
                                                    key={idx}
                                                    value={option}
                                                    control={<Radio />}
                                                    label={option}
                                                />
                                            ))}
                                        </RadioGroup>
                                    )}

                                    {currentQuestion.questionType === 'TRUE_FALSE' && (
                                        <RadioGroup
                                            value={answers[currentQuestion.id] || ''}
                                            onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
                                        >
                                            <FormControlLabel value="True" control={<Radio />} label="True" />
                                            <FormControlLabel value="False" control={<Radio />} label="False" />
                                        </RadioGroup>
                                    )}

                                    {(currentQuestion.questionType === 'SHORT_ANSWER' || currentQuestion.questionType === 'FILL_BLANK') && (
                                        <TextField
                                            fullWidth
                                            variant="outlined"
                                            placeholder="Enter your answer"
                                            value={answers[currentQuestion.id] || ''}
                                            onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
                                            multiline={currentQuestion.questionType === 'SHORT_ANSWER'}
                                            rows={currentQuestion.questionType === 'SHORT_ANSWER' ? 3 : 1}
                                        />
                                    )}

                                    {currentQuestion.questionType === 'LONG_ANSWER' && (
                                        <TextField
                                            fullWidth
                                            variant="outlined"
                                            placeholder="Write your answer here"
                                            value={answers[currentQuestion.id] || ''}
                                            onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
                                            multiline
                                            rows={8}
                                        />
                                    )}
                                </Box>

                                <Box display="flex" justifyContent="space-between" sx={{ mt: 4 }}>
                                    <Button
                                        variant="outlined"
                                        disabled={currentQuestionIndex === 0}
                                        onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
                                    >
                                        Previous
                                    </Button>

                                    {currentQuestionIndex < questions.length - 1 ? (
                                        <Button
                                            variant="contained"
                                            onClick={() => setCurrentQuestionIndex(prev => prev + 1)}
                                        >
                                            Next
                                        </Button>
                                    ) : (
                                        <Button
                                            variant="contained"
                                            color="success"
                                            startIcon={<SendIcon />}
                                            onClick={() => setShowSubmitDialog(true)}
                                        >
                                            Submit Exam
                                        </Button>
                                    )}
                                </Box>
                            </CardContent>
                        </Card>
                    </Container>
                )}

                <Dialog open={showSubmitDialog} onClose={() => setShowSubmitDialog(false)}>
                    <DialogTitle>Submit Exam?</DialogTitle>
                    <DialogContent>
                        <Typography>
                            Are you sure you want to submit this exam? You cannot make changes after submission.
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block' }}>
                            Answered: {Object.keys(answers).length} / {questions.length}
                        </Typography>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setShowSubmitDialog(false)}>Cancel</Button>
                        <Button onClick={handleSubmit} variant="contained" color="primary">
                            Submit
                        </Button>
                    </DialogActions>
                </Dialog>
            </Box>
        );
    };

    export default TakeExam;