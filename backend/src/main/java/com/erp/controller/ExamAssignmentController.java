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

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/exam-assignments")
@RequiredArgsConstructor
public class ExamAssignmentController {

    private final ExamAssignmentRepository examAssignmentRepository;
    private final ExamQuestionRepository examQuestionRepository;
    private final StaffRepository staffRepository;
    private final SubjectRepository subjectRepository;
    private final SemesterRepository semesterRepository;
    private final UserRepository userRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('FACULTY', 'HOD', 'ADMIN')")
    public ResponseEntity<List<ExamAssignment>> getAllAssignments() {
        return ResponseEntity.ok(examAssignmentRepository.findAll());
    }

    @GetMapping("/my-assignments")
    @PreAuthorize("hasAnyRole('FACULTY', 'HOD')")
    public ResponseEntity<List<ExamAssignment>> getMyAssignments(@AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByUsername(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        Staff staff = staffRepository.findByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("Staff profile not found"));
        return ResponseEntity.ok(examAssignmentRepository.findByCreatedBy(staff));
    }

    @GetMapping("/semester/{semesterId}")
    @PreAuthorize("hasAnyRole('STUDENT', 'FACULTY', 'HOD', 'ADMIN')")
    public ResponseEntity<List<ExamAssignment>> getAssignmentsBySemester(@PathVariable Long semesterId) {
        return ResponseEntity
                .ok(examAssignmentRepository.findBySemesterIdAndIsPublishedTrueAndIsActiveTrue(semesterId));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('STUDENT', 'FACULTY', 'HOD', 'ADMIN')")
    @Transactional(readOnly = true)
    public ResponseEntity<Map<String, Object>> getAssignmentById(@PathVariable Long id) {
        ExamAssignment assignment = examAssignmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Exam assignment not found"));
        List<ExamQuestion> questions = examQuestionRepository.findByExamAssignmentIdOrderByQuestionNumber(id);

        Map<String, Object> response = new HashMap<>();
        response.put("assignment", assignment);
        response.put("questions", questions);

        return ResponseEntity.ok(response);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('FACULTY', 'HOD')")
    public ResponseEntity<ExamAssignment> createAssignment(
            @RequestBody ExamAssignmentRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        User user = userRepository.findByUsername(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        Staff staff = staffRepository.findByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("Staff profile not found"));

        ExamAssignment assignment = new ExamAssignment();
        assignment.setTitle(request.getTitle());
        assignment.setDescription(request.getDescription());
        assignment.setSubject(subjectRepository.findById(request.getSubjectId())
                .orElseThrow(() -> new RuntimeException("Subject not found")));
        assignment.setSemester(semesterRepository.findById(request.getSemesterId())
                .orElseThrow(() -> new RuntimeException("Semester not found")));
        assignment.setCreatedBy(staff);
        assignment.setStartTime(request.getStartTime());
        assignment.setEndTime(request.getEndTime());
        assignment.setDurationMinutes(request.getDurationMinutes());
        assignment.setTotalMarks(request.getTotalMarks());
        assignment.setPassingMarks(request.getPassingMarks());
        assignment.setCameraRequired(request.getCameraRequired());
        assignment.setFullScreenRequired(request.getFullScreenRequired());
        assignment.setTabSwitchAllowed(request.getTabSwitchAllowed());
        assignment.setMaxTabSwitches(request.getMaxTabSwitches());
        assignment.setCopyPasteAllowed(request.getCopyPasteAllowed());
        assignment.setSnapshotIntervalSeconds(request.getSnapshotIntervalSeconds());
        assignment.setIsPublished(false);

        ExamAssignment savedAssignment = examAssignmentRepository.save(assignment);

        // Save questions
        if (request.getQuestions() != null) {
            for (QuestionRequest qReq : request.getQuestions()) {
                ExamQuestion question = new ExamQuestion();
                question.setExamAssignment(savedAssignment);
                question.setQuestionNumber(qReq.getQuestionNumber());
                question.setQuestionText(qReq.getQuestionText());
                question.setQuestionType(qReq.getQuestionType());
                question.setOptions(qReq.getOptions());
                question.setCorrectAnswer(qReq.getCorrectAnswer());
                question.setMarks(qReq.getMarks());
                examQuestionRepository.save(question);
            }
        }

        return ResponseEntity.ok(savedAssignment);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('FACULTY', 'HOD')")
    public ResponseEntity<ExamAssignment> updateAssignment(
            @PathVariable Long id,
            @RequestBody ExamAssignmentRequest request) {

        ExamAssignment assignment = examAssignmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Exam assignment not found"));

        assignment.setTitle(request.getTitle());
        assignment.setDescription(request.getDescription());
        assignment.setStartTime(request.getStartTime());
        assignment.setEndTime(request.getEndTime());
        assignment.setDurationMinutes(request.getDurationMinutes());
        assignment.setTotalMarks(request.getTotalMarks());
        assignment.setPassingMarks(request.getPassingMarks());
        assignment.setCameraRequired(request.getCameraRequired());
        assignment.setFullScreenRequired(request.getFullScreenRequired());
        assignment.setTabSwitchAllowed(request.getTabSwitchAllowed());
        assignment.setMaxTabSwitches(request.getMaxTabSwitches());
        assignment.setCopyPasteAllowed(request.getCopyPasteAllowed());
        assignment.setSnapshotIntervalSeconds(request.getSnapshotIntervalSeconds());

        ExamAssignment saved = examAssignmentRepository.save(assignment);

        // Update questions
        if (request.getQuestions() != null) {
            examQuestionRepository.deleteByExamAssignmentId(id);
            for (QuestionRequest qReq : request.getQuestions()) {
                ExamQuestion question = new ExamQuestion();
                question.setExamAssignment(saved);
                question.setQuestionNumber(qReq.getQuestionNumber());
                question.setQuestionText(qReq.getQuestionText());
                question.setQuestionType(qReq.getQuestionType());
                question.setOptions(qReq.getOptions());
                question.setCorrectAnswer(qReq.getCorrectAnswer());
                question.setMarks(qReq.getMarks());
                examQuestionRepository.save(question);
            }
        }

        return ResponseEntity.ok(saved);
    }

    @PutMapping("/{id}/publish")
    @PreAuthorize("hasAnyRole('FACULTY', 'HOD')")
    public ResponseEntity<ExamAssignment> publishAssignment(@PathVariable Long id) {
        ExamAssignment assignment = examAssignmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Exam assignment not found"));
        assignment.setIsPublished(true);
        return ResponseEntity.ok(examAssignmentRepository.save(assignment));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('FACULTY', 'HOD')")
    public ResponseEntity<Void> deleteAssignment(@PathVariable Long id) {
        examAssignmentRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // DTO classes
    @lombok.Data
    public static class ExamAssignmentRequest {
        private String title;
        private String description;
        private Long subjectId;
        private Long semesterId;
        private LocalDateTime startTime;
        private LocalDateTime endTime;
        private Integer durationMinutes;
        private Integer totalMarks;
        private Integer passingMarks;
        private Boolean cameraRequired;
        private Boolean fullScreenRequired;
        private Boolean tabSwitchAllowed;
        private Integer maxTabSwitches;
        private Boolean copyPasteAllowed;
        private Integer snapshotIntervalSeconds;
        private List<QuestionRequest> questions;
    }

    @lombok.Data
    public static class QuestionRequest {
        private Integer questionNumber;
        private String questionText;
        private ExamQuestion.QuestionType questionType;
        private String options;
        private String correctAnswer;
        private Integer marks;
    }
}
