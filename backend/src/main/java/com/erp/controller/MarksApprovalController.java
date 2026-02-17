package com.erp.controller;

import com.erp.dto.MarksApprovalRequest;
import com.erp.model.MarksApproval;
import com.erp.service.MarksApprovalService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/marks-approval")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class MarksApprovalController {
    private final MarksApprovalService marksApprovalService;

    @GetMapping("/exam-subject/{examSubjectId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HOD', 'EXAM_CELL', 'FACULTY')")
    public ResponseEntity<List<MarksApproval>> getApprovalsByExamSubject(@PathVariable Long examSubjectId) {
        return ResponseEntity.ok(marksApprovalService.getApprovalsByExamSubject(examSubjectId));
    }

    @GetMapping("/pending")
    @PreAuthorize("hasAnyRole('ADMIN', 'HOD', 'EXAM_CELL')")
    public ResponseEntity<List<MarksApproval>> getPendingApprovals() {
        return ResponseEntity.ok(marksApprovalService.getPendingApprovals());
    }

    @GetMapping("/approver/{approverId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HOD', 'EXAM_CELL', 'FACULTY')")
    public ResponseEntity<List<MarksApproval>> getApprovalsByApprover(@PathVariable Long approverId) {
        return ResponseEntity.ok(marksApprovalService.getApprovalsByApprover(approverId));
    }

    @PostMapping("/submit/{examSubjectId}/{approvalLevel}")
    @PreAuthorize("hasAnyRole('ADMIN', 'EXAM_CELL', 'FACULTY', 'HOD')")
    public ResponseEntity<MarksApproval> submitForApproval(
            @PathVariable Long examSubjectId,
            @PathVariable String approvalLevel) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(marksApprovalService.submitForApproval(examSubjectId, approvalLevel));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HOD', 'EXAM_CELL')")
    public ResponseEntity<MarksApproval> processApproval(
            @PathVariable Long id,
            @RequestBody MarksApprovalRequest request) {
        return ResponseEntity.ok(marksApprovalService.processApproval(id, request));
    }
}
