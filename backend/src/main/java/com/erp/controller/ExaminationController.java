package com.erp.controller;

import com.erp.dto.ExaminationRequest;
import com.erp.dto.ExaminationResponse;
import com.erp.model.User;
import com.erp.repository.UserRepository;
import com.erp.service.ExaminationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/examinations")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ExaminationController {
    private final ExaminationService examinationService;
    private final UserRepository userRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HOD', 'EXAM_CELL', 'FACULTY')")
    public ResponseEntity<List<ExaminationResponse>> getAllExaminations() {
        return ResponseEntity.ok(examinationService.getAllExaminations());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HOD', 'EXAM_CELL', 'FACULTY', 'STUDENT')")
    public ResponseEntity<ExaminationResponse> getExaminationById(@PathVariable Long id) {
        return ResponseEntity.ok(examinationService.getExaminationById(id));
    }

    @GetMapping("/status/{status}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HOD', 'EXAM_CELL', 'FACULTY')")
    public ResponseEntity<List<ExaminationResponse>> getExaminationsByStatus(@PathVariable String status) {
        return ResponseEntity.ok(examinationService.getExaminationsByStatus(status));
    }

    @GetMapping("/department/{departmentId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HOD', 'EXAM_CELL', 'FACULTY')")
    public ResponseEntity<List<ExaminationResponse>> getExaminationsByDepartment(@PathVariable Long departmentId) {
        return ResponseEntity.ok(examinationService.getExaminationsByDepartment(departmentId));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'EXAM_CELL')")
    public ResponseEntity<ExaminationResponse> createExamination(@Valid @RequestBody ExaminationRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(examinationService.createExamination(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'EXAM_CELL')")
    public ResponseEntity<ExaminationResponse> updateExamination(
            @PathVariable Long id,
            @Valid @RequestBody ExaminationRequest request) {
        return ResponseEntity.ok(examinationService.updateExamination(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteExamination(@PathVariable Long id) {
        examinationService.deleteExamination(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/freeze")
    @PreAuthorize("hasAnyRole('ADMIN', 'EXAM_CELL')")
    public ResponseEntity<ExaminationResponse> freezeExamination(@PathVariable Long id) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String username = authentication.getName();
        User currentUser = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return ResponseEntity.ok(examinationService.freezeExamination(id, currentUser.getId()));
    }

    @PostMapping("/{id}/publish")
    @PreAuthorize("hasAnyRole('ADMIN', 'EXAM_CELL')")
    public ResponseEntity<ExaminationResponse> publishResults(@PathVariable Long id) {
        return ResponseEntity.ok(examinationService.publishResults(id));
    }
}
