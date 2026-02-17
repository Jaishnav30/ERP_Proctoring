package com.erp.controller;

import com.erp.dto.StudentAcademicRecordRequest;
import com.erp.dto.StudentAcademicRecordResponse;
import com.erp.service.StudentAcademicRecordService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/students/{studentId}/academic-records")
@RequiredArgsConstructor
@CrossOrigin(origins = "*", maxAge = 3600)
public class StudentAcademicRecordController {

    private final StudentAcademicRecordService academicRecordService;

    @PostMapping
    @PreAuthorize("hasAnyAuthority('ADMIN', 'FACULTY', 'HOD', 'EXAM_CELL')")
    public ResponseEntity<StudentAcademicRecordResponse> createOrUpdateAcademicRecord(
            @PathVariable Long studentId,
            @Valid @RequestBody StudentAcademicRecordRequest request) {
        StudentAcademicRecordResponse response = academicRecordService.createOrUpdateAcademicRecord(studentId, request);
        return ResponseEntity.ok(response);
    }

    @GetMapping
    @PreAuthorize("hasAnyAuthority('ADMIN', 'FACULTY', 'HOD', 'EXAM_CELL', 'STUDENT')")
    public ResponseEntity<List<StudentAcademicRecordResponse>> getAcademicRecords(@PathVariable Long studentId) {
        List<StudentAcademicRecordResponse> records = academicRecordService.getAcademicRecordsByStudentId(studentId);
        return ResponseEntity.ok(records);
    }

    @DeleteMapping("/{recordId}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<Void> deleteAcademicRecord(@PathVariable Long recordId) {
        academicRecordService.deleteAcademicRecord(recordId);
        return ResponseEntity.noContent().build();
    }
}
