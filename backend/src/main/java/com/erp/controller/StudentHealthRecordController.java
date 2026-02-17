package com.erp.controller;

import com.erp.dto.StudentHealthRecordRequest;
import com.erp.dto.StudentHealthRecordResponse;
import com.erp.service.StudentHealthRecordService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/students/{studentId}/health-record")
@RequiredArgsConstructor
@CrossOrigin(origins = "*", maxAge = 3600)
public class StudentHealthRecordController {

    private final StudentHealthRecordService healthRecordService;

    @PostMapping
    @PreAuthorize("hasAnyAuthority('ADMIN', 'FACULTY', 'HOD')")
    public ResponseEntity<StudentHealthRecordResponse> createOrUpdateHealthRecord(
            @PathVariable Long studentId,
            @Valid @RequestBody StudentHealthRecordRequest request) {
        StudentHealthRecordResponse response = healthRecordService.createOrUpdateHealthRecord(studentId, request);
        return ResponseEntity.ok(response);
    }

    @GetMapping
    @PreAuthorize("hasAnyAuthority('ADMIN', 'FACULTY', 'HOD', 'STUDENT')")
    public ResponseEntity<StudentHealthRecordResponse> getHealthRecord(@PathVariable Long studentId) {
        StudentHealthRecordResponse response = healthRecordService.getHealthRecordByStudentId(studentId);
        return ResponseEntity.ok(response);
    }
}
