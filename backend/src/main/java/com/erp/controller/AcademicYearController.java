package com.erp.controller;

import com.erp.model.AcademicYear;
import com.erp.repository.AcademicYearRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/academic-years")
@RequiredArgsConstructor
@CrossOrigin(origins = "*", maxAge = 3600)
public class AcademicYearController {

    private final AcademicYearRepository academicYearRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY', 'HOD', 'EXAM_CELL')")
    public ResponseEntity<List<AcademicYear>> getAllAcademicYears() {
        return ResponseEntity.ok(academicYearRepository.findAll());
    }

    @GetMapping("/current")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY', 'HOD', 'EXAM_CELL')")
    public ResponseEntity<AcademicYear> getCurrentAcademicYear() {
        return academicYearRepository.findByIsCurrent(true)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY', 'HOD', 'EXAM_CELL')")
    public ResponseEntity<AcademicYear> getAcademicYearById(@PathVariable Long id) {
        return academicYearRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AcademicYear> createAcademicYear(@RequestBody AcademicYear academicYear) {
        AcademicYear saved = academicYearRepository.save(academicYear);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AcademicYear> updateAcademicYear(@PathVariable Long id,
            @RequestBody AcademicYear academicYear) {
        return academicYearRepository.findById(id)
                .map(existing -> {
                    academicYear.setId(id);
                    return ResponseEntity.ok(academicYearRepository.save(academicYear));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteAcademicYear(@PathVariable Long id) {
        if (academicYearRepository.existsById(id)) {
            academicYearRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }

    @PutMapping("/{id}/set-current")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AcademicYear> setCurrentAcademicYear(@PathVariable Long id) {
        return academicYearRepository.findById(id)
                .map(year -> {
                    // Unset all current flags
                    academicYearRepository.findAll().forEach(ay -> {
                        if (ay.getIsCurrent()) {
                            ay.setIsCurrent(false);
                            academicYearRepository.save(ay);
                        }
                    });
                    // Set the new current year
                    year.setIsCurrent(true);
                    return ResponseEntity.ok(academicYearRepository.save(year));
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
