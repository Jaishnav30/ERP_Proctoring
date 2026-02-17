package com.erp.controller;

import com.erp.model.Semester;
import com.erp.repository.SemesterRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/semesters")
@RequiredArgsConstructor
@CrossOrigin(origins = "*", maxAge = 3600)
public class SemesterController {

    private final SemesterRepository semesterRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY', 'HOD', 'EXAM_CELL')")
    public ResponseEntity<List<Semester>> getAllSemesters() {
        return ResponseEntity.ok(semesterRepository.findAll());
    }

    @GetMapping("/current")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY', 'HOD', 'EXAM_CELL')")
    public ResponseEntity<Semester> getCurrentSemester() {
        return semesterRepository.findByIsCurrent(true)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY', 'HOD', 'EXAM_CELL')")
    public ResponseEntity<Semester> getSemesterById(@PathVariable Long id) {
        return semesterRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/academic-year/{academicYearId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY', 'HOD', 'EXAM_CELL')")
    public ResponseEntity<List<Semester>> getSemestersByAcademicYear(@PathVariable Long academicYearId) {
        return ResponseEntity.ok(semesterRepository.findByAcademicYearId(academicYearId));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Semester> createSemester(@RequestBody Semester semester) {
        Semester saved = semesterRepository.save(semester);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Semester> updateSemester(@PathVariable Long id, @RequestBody Semester semester) {
        return semesterRepository.findById(id)
                .map(existing -> {
                    semester.setId(id);
                    return ResponseEntity.ok(semesterRepository.save(semester));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteSemester(@PathVariable Long id) {
        if (semesterRepository.existsById(id)) {
            semesterRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}
