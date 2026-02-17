package com.erp.controller;

import com.erp.model.ExamType;
import com.erp.repository.ExamTypeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/exam-types")
@RequiredArgsConstructor
@CrossOrigin(origins = "*", maxAge = 3600)
public class ExamTypeController {

    private final ExamTypeRepository examTypeRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY', 'HOD', 'EXAM_CELL')")
    public ResponseEntity<List<ExamType>> getAllExamTypes() {
        return ResponseEntity.ok(examTypeRepository.findAll());
    }

    @GetMapping("/active")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY', 'HOD', 'EXAM_CELL')")
    public ResponseEntity<List<ExamType>> getActiveExamTypes() {
        return ResponseEntity.ok(examTypeRepository.findByIsActive(true));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY', 'HOD', 'EXAM_CELL')")
    public ResponseEntity<ExamType> getExamTypeById(@PathVariable Long id) {
        return examTypeRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ExamType> createExamType(@RequestBody ExamType examType) {
        ExamType saved = examTypeRepository.save(examType);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ExamType> updateExamType(@PathVariable Long id, @RequestBody ExamType examType) {
        return examTypeRepository.findById(id)
                .map(existing -> {
                    examType.setId(id);
                    return ResponseEntity.ok(examTypeRepository.save(examType));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteExamType(@PathVariable Long id) {
        if (examTypeRepository.existsById(id)) {
            examTypeRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}
