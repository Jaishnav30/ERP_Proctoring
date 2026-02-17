package com.erp.controller;

import com.erp.model.*;
import com.erp.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/exam-submissions")
@RequiredArgsConstructor
public class ExamSubmissionController {

    private final ExamSubmissionRepository examSubmissionRepository;
    private final ExamAssignmentRepository examAssignmentRepository;
    private final ExamAnswerRepository examAnswerRepository;
    private final ProctoringLogRepository proctoringLogRepository;
    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final ExamQuestionRepository examQuestionRepository;

    private static final String SNAPSHOT_DIR = "uploads/proctoring/snapshots/";

    @GetMapping("/my-exams")
    @PreAuthorize("hasRole('STUDENT')")
    @Transactional(readOnly = true)
    public ResponseEntity<List<Map<String, Object>>> getMyExams(@AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByUsername(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        Student student = studentRepository.findByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("Student profile not found"));

        // Get all active published exams for student's semester
        List<ExamAssignment> assignments = examAssignmentRepository
                .findBySemesterIdAndIsPublishedTrueAndIsActiveTrue(student.getCurrentSemester().longValue());

        List<Map<String, Object>> result = assignments.stream().map(assignment -> {
            Map<String, Object> map = new HashMap<>();
            map.put("assignment", assignment);

            // Check if student has already started/submitted
            var submission = examSubmissionRepository
                    .findByExamAssignmentIdAndStudentId(assignment.getId(), student.getId());
            map.put("submission", submission.orElse(null));
            map.put("canStart", submission.isEmpty() &&
                    LocalDateTime.now().isAfter(assignment.getStartTime()) &&
                    LocalDateTime.now().isBefore(assignment.getEndTime()));

            return map;
        }).toList();

        return ResponseEntity.ok(result);
    }

    @PostMapping("/start/{assignmentId}")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<Map<String, Object>> startExam(
            @PathVariable Long assignmentId,
            @AuthenticationPrincipal UserDetails userDetails) {

        User user = userRepository.findByUsername(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        Student student = studentRepository.findByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("Student profile not found"));

        ExamAssignment assignment = examAssignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new RuntimeException("Exam not found"));

        // Check if already started
        var existing = examSubmissionRepository.findByExamAssignmentIdAndStudentId(assignmentId, student.getId());
        if (existing.isPresent()) {
            throw new RuntimeException("Exam already started");
        }

        // Validate time
        LocalDateTime now = LocalDateTime.now();
        if (now.isBefore(assignment.getStartTime()) || now.isAfter(assignment.getEndTime())) {
            throw new RuntimeException("Exam not available at this time");
        }

        // Create submission
        ExamSubmission submission = new ExamSubmission();
        submission.setExamAssignment(assignment);
        submission.setStudent(student);
        submission.setStartedAt(now);
        submission.setStatus(ExamSubmission.SubmissionStatus.IN_PROGRESS);
        ExamSubmission saved = examSubmissionRepository.save(submission);

        // Log exam started
        ProctoringLog log = new ProctoringLog();
        log.setSubmission(saved);
        log.setEventType(ProctoringLog.EventType.EXAM_STARTED);
        log.setDetails("Exam started by student");
        log.setSeverity(ProctoringLog.Severity.LOW);
        proctoringLogRepository.save(log);

        // Get questions (without correct answers)
        List<ExamQuestion> questions = examQuestionRepository.findByExamAssignmentIdOrderByQuestionNumber(assignmentId);
        questions.forEach(q -> q.setCorrectAnswer(null)); // Hide correct answers

        Map<String, Object> response = new HashMap<>();
        // Return submission data without lazy proxies
        Map<String, Object> submissionData = new HashMap<>();
        submissionData.put("id", saved.getId());
        submissionData.put("startedAt", saved.getStartedAt());
        submissionData.put("status", saved.getStatus());
        response.put("submission", submissionData);
        response.put("assignment", assignment);
        response.put("questions", questions);
        response.put("endTime", now.plusMinutes(assignment.getDurationMinutes()));

        return ResponseEntity.ok(response);
    }

    @GetMapping("/{submissionId}")
    @PreAuthorize("hasRole('STUDENT')")
    @Transactional(readOnly = true)
    public ResponseEntity<Map<String, Object>> getSubmission(@PathVariable Long submissionId) {
        ExamSubmission submission = examSubmissionRepository.findById(submissionId)
                .orElseThrow(() -> new RuntimeException("Submission not found"));

        ExamAssignment assignment = examAssignmentRepository.findById(submission.getExamAssignment().getId())
                .orElseThrow(() -> new RuntimeException("Assignment not found"));

        List<ExamQuestion> questions = examQuestionRepository
                .findByExamAssignmentIdOrderByQuestionNumber(assignment.getId());
        questions.forEach(q -> q.setCorrectAnswer(null)); // Hide correct answers

        List<ExamAnswer> answers = examAnswerRepository.findBySubmissionId(submissionId);

        Map<String, Object> response = new HashMap<>();
        Map<String, Object> submissionData = new HashMap<>();
        submissionData.put("id", submission.getId());
        submissionData.put("startedAt", submission.getStartedAt());
        submissionData.put("status", submission.getStatus());
        submissionData.put("tabSwitchCount", submission.getTabSwitchCount());
        submissionData.put("copyPasteCount", submission.getCopyPasteCount());
        submissionData.put("fullscreenExitCount", submission.getFullscreenExitCount());

        response.put("submission", submissionData);
        response.put("assignment", assignment);
        response.put("questions", questions);
        response.put("answers", answers);
        response.put("endTime", submission.getStartedAt().plusMinutes(assignment.getDurationMinutes()));

        return ResponseEntity.ok(response);
    }

    @PostMapping("/{submissionId}/save-answer")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ExamAnswer> saveAnswer(
            @PathVariable Long submissionId,
            @RequestBody AnswerRequest request) {

        ExamSubmission submission = examSubmissionRepository.findById(submissionId)
                .orElseThrow(() -> new RuntimeException("Submission not found"));

        if (submission.getStatus() != ExamSubmission.SubmissionStatus.IN_PROGRESS) {
            throw new RuntimeException("Cannot save answer - exam not in progress");
        }

        ExamAnswer answer = examAnswerRepository
                .findBySubmissionIdAndQuestionId(submissionId, request.getQuestionId())
                .orElse(new ExamAnswer());

        answer.setSubmission(submission);
        answer.setQuestion(examQuestionRepository.findById(request.getQuestionId())
                .orElseThrow(() -> new RuntimeException("Question not found")));
        answer.setAnswerText(request.getAnswerText());

        return ResponseEntity.ok(examAnswerRepository.save(answer));
    }

    @PostMapping("/{submissionId}/submit")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ExamSubmission> submitExam(@PathVariable Long submissionId) {
        ExamSubmission submission = examSubmissionRepository.findById(submissionId)
                .orElseThrow(() -> new RuntimeException("Submission not found"));

        submission.setSubmittedAt(LocalDateTime.now());
        submission.setStatus(ExamSubmission.SubmissionStatus.SUBMITTED);
        ExamSubmission saved = examSubmissionRepository.save(submission);

        // Log submission
        ProctoringLog log = new ProctoringLog();
        log.setSubmission(saved);
        log.setEventType(ProctoringLog.EventType.EXAM_SUBMITTED);
        log.setDetails("Exam submitted by student");
        log.setSeverity(ProctoringLog.Severity.LOW);
        proctoringLogRepository.save(log);

        return ResponseEntity.ok(saved);
    }

    @PostMapping("/{submissionId}/log-proctoring")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<HashMap<String, Object>> logProctoringEvent(
            @PathVariable Long submissionId,
            @RequestBody ProctoringEventRequest request) {

        ExamSubmission submission = examSubmissionRepository.findById(submissionId)
                .orElseThrow(() -> new RuntimeException("Submission not found"));

        ProctoringLog log = new ProctoringLog();
        log.setSubmission(submission);
        log.setEventType(request.getEventType());
        log.setDetails(request.getDetails());
        log.setSeverity(request.getSeverity());

        System.out.println("Received event: " + request.getEventType());

        // Update submission counters
        switch (request.getEventType()) {
            case TAB_SWITCH:
                submission.setTabSwitchCount(submission.getTabSwitchCount() + 1);
                if (submission.getTabSwitchCount() > submission.getExamAssignment().getMaxTabSwitches()) {
                    submission.setIsFlagged(true);
                    submission.setFlagReason("Exceeded maximum tab switches");
                }
                break;
            case FULLSCREEN_EXIT:
                submission.setFullscreenExitCount(submission.getFullscreenExitCount() + 1);
                break;
            case COPY_ATTEMPT:
            case PASTE_ATTEMPT:
                submission.setCopyPasteCount(submission.getCopyPasteCount() + 1);
                break;
            case FACE_NOT_DETECTED:
                submission.setFaceNotDetectedCount(submission.getFaceNotDetectedCount() + 1);
                break;
            case MULTIPLE_FACES:
                submission.setMultipleFacesCount(submission.getMultipleFacesCount() + 1);
                submission.setIsFlagged(true);
                submission.setFlagReason("Multiple faces detected");
                break;
            default:
                break;
        }

        examSubmissionRepository.save(submission);
//        return ResponseEntity.ok(proctoringLogRepository.save(log));
        return ResponseEntity.ok(new HashMap<String, Object>() {{
            put("success", true);
            put("message", "Violation logged successfully");
        }});
    }

    @PostMapping("/{submissionId}/upload-snapshot")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<Map<String, String>> uploadSnapshot(
            @PathVariable Long submissionId,
            @RequestParam("snapshot") MultipartFile file) throws IOException {

        ExamSubmission submission = examSubmissionRepository.findById(submissionId)
                .orElseThrow(() -> new RuntimeException("Submission not found"));

        // Create directory if not exists
        Files.createDirectories(Paths.get(SNAPSHOT_DIR));

        // Save file
        String filename = submission.getStudent().getId() + "_" +
                submission.getId() + "_" +
                System.currentTimeMillis() + ".jpg";
        Path filepath = Paths.get(SNAPSHOT_DIR, filename);
        Files.write(filepath, file.getBytes());

        // Log snapshot
        ProctoringLog log = new ProctoringLog();
        log.setSubmission(submission);
        log.setEventType(ProctoringLog.EventType.CAMERA_SNAPSHOT);
        log.setCameraSnapshotPath(filepath.toString());
        log.setSeverity(ProctoringLog.Severity.LOW);
        proctoringLogRepository.save(log);

        Map<String, String> response = new HashMap<>();
        response.put("path", filepath.toString());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{submissionId}/proctoring-logs")
    @PreAuthorize("hasAnyRole('STUDENT', 'FACULTY', 'HOD')")
    public ResponseEntity<List<ProctoringLog>> getProctoringLogs(@PathVariable Long submissionId) {
        return ResponseEntity.ok(proctoringLogRepository.findBySubmissionIdOrderByLoggedAtDesc(submissionId));
    }

    @GetMapping("/assignment/{assignmentId}/submissions")
    @PreAuthorize("hasAnyRole('FACULTY', 'HOD')")
    public ResponseEntity<List<ExamSubmission>> getSubmissionsByAssignment(@PathVariable Long assignmentId) {
        return ResponseEntity.ok(examSubmissionRepository.findByExamAssignmentId(assignmentId));
    }

    // DTO classes
    @lombok.Data
    public static class AnswerRequest {
        private Long questionId;
        private String answerText;
    }

    @lombok.Data
    public static class ProctoringEventRequest {
        private ProctoringLog.EventType eventType;
        private String details;
        private ProctoringLog.Severity severity;
    }
}
