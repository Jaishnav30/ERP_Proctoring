package com.erp.controller;

import com.erp.dto.StudentMarksRequest;
import com.erp.model.StudentMarks;
import com.erp.service.StudentMarksService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/marks")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class StudentMarksController {
    private final StudentMarksService studentMarksService;

    @GetMapping("/exam-subject/{examSubjectId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HOD', 'EXAM_CELL', 'FACULTY')")
    public ResponseEntity<List<StudentMarks>> getMarksByExamSubject(@PathVariable Long examSubjectId) {
        return ResponseEntity.ok(studentMarksService.getMarksByExamSubject(examSubjectId));
    }

    @GetMapping("/student/{studentId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HOD', 'EXAM_CELL', 'FACULTY', 'STUDENT')")
    public ResponseEntity<List<StudentMarks>> getMarksByStudent(@PathVariable Long studentId) {
        return ResponseEntity.ok(studentMarksService.getMarksByStudent(studentId));
    }

    @GetMapping("/examination/{examinationId}/student/{studentId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HOD', 'EXAM_CELL', 'FACULTY', 'STUDENT')")
    public ResponseEntity<List<StudentMarks>> getMarksByExaminationAndStudent(
            @PathVariable Long examinationId,
            @PathVariable Long studentId) {
        return ResponseEntity.ok(studentMarksService.getMarksByExaminationAndStudent(examinationId, studentId));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'EXAM_CELL', 'FACULTY')")
    public ResponseEntity<StudentMarks> enterMarks(@RequestBody StudentMarksRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(studentMarksService.enterMarks(request));
    }

    @PostMapping("/bulk")
    @PreAuthorize("hasAnyRole('ADMIN', 'EXAM_CELL', 'FACULTY')")
    public ResponseEntity<List<StudentMarks>> enterBulkMarks(@RequestBody List<StudentMarksRequest> requests) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(studentMarksService.enterBulkMarks(requests));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'EXAM_CELL')")
    public ResponseEntity<Void> deleteMarks(@PathVariable Long id) {
        studentMarksService.deleteMarks(id);
        return ResponseEntity.noContent().build();
    }
}
