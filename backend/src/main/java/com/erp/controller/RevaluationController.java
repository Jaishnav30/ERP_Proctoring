package com.erp.controller;

import com.erp.dto.RevaluationRequestRequest;
import com.erp.model.RevaluationRequest;
import com.erp.service.RevaluationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/revaluation")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class RevaluationController {
    private final RevaluationService revaluationService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'EXAM_CELL', 'HOD')")
    public ResponseEntity<List<RevaluationRequest>> getAllRequests() {
        return ResponseEntity.ok(revaluationService.getAllRequests());
    }

    @GetMapping("/student/{studentId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'EXAM_CELL', 'HOD', 'STUDENT')")
    public ResponseEntity<List<RevaluationRequest>> getRequestsByStudent(@PathVariable Long studentId) {
        return ResponseEntity.ok(revaluationService.getRequestsByStudent(studentId));
    }

    @GetMapping("/status/{status}")
    @PreAuthorize("hasAnyRole('ADMIN', 'EXAM_CELL', 'HOD')")
    public ResponseEntity<List<RevaluationRequest>> getRequestsByStatus(@PathVariable String status) {
        return ResponseEntity.ok(revaluationService.getRequestsByStatus(status));
    }

    @PostMapping
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<RevaluationRequest> createRequest(@Valid @RequestBody RevaluationRequestRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(revaluationService.createRequest(request));
    }

    @PostMapping("/{id}/approve")
    @PreAuthorize("hasAnyRole('ADMIN', 'EXAM_CELL')")
    public ResponseEntity<RevaluationRequest> approveRequest(
            @PathVariable Long id,
            @RequestBody(required = false) String comments) {
        return ResponseEntity.ok(revaluationService.approveRequest(id, comments));
    }

    @PostMapping("/{id}/reject")
    @PreAuthorize("hasAnyRole('ADMIN', 'EXAM_CELL')")
    public ResponseEntity<RevaluationRequest> rejectRequest(
            @PathVariable Long id,
            @RequestBody(required = false) String comments) {
        return ResponseEntity.ok(revaluationService.rejectRequest(id, comments));
    }

    @PostMapping("/{id}/complete")
    @PreAuthorize("hasAnyRole('ADMIN', 'EXAM_CELL')")
    public ResponseEntity<RevaluationRequest> completeRevaluation(
            @PathVariable Long id,
            @RequestBody BigDecimal revisedMarks) {
        return ResponseEntity.ok(revaluationService.completeRevaluation(id, revisedMarks));
    }
}
