package com.erp.controller;

import com.erp.model.Student;
import com.erp.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin(origins = "*")
public class DashboardController {

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private StaffRepository staffRepository;

    @Autowired
    private ExaminationRepository examinationRepository;

    @Autowired
    private DepartmentRepository departmentRepository;

    @Autowired
    private SubjectRepository subjectRepository;

    @GetMapping("/stats")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY', 'HOD', 'EXAM_CELL', 'STUDENT')")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();

        // Count total students
        long totalStudents = studentRepository.count();
        stats.put("totalStudents", totalStudents);

        // Count active students
        long activeStudents = studentRepository.countByStatus(Student.StudentStatus.ACTIVE);
        stats.put("activeStudents", activeStudents);

        // Count total staff
        long totalStaff = staffRepository.count();
        stats.put("totalStaff", totalStaff);

        // Count active staff
        long activeStaff = staffRepository.countByStatus("ACTIVE");
        stats.put("activeStaff", activeStaff);

        // Count active examinations (SCHEDULED or ONGOING)
        long activeExams = examinationRepository.countByStatusIn(java.util.Arrays.asList("SCHEDULED", "ONGOING"));
        stats.put("activeExams", activeExams);

        // Count total examinations
        long totalExams = examinationRepository.count();
        stats.put("totalExams", totalExams);

        // Count departments
        long totalDepartments = departmentRepository.count();
        stats.put("totalDepartments", totalDepartments);

        // Count active departments
        long activeDepartments = departmentRepository.countByIsActive(true);
        stats.put("activeDepartments", activeDepartments);

        // Count subjects
        long totalSubjects = subjectRepository.count();
        stats.put("totalSubjects", totalSubjects);

        // Count active subjects
        long activeSubjects = subjectRepository.countByIsActive(true);
        stats.put("activeSubjects", activeSubjects);

        return ResponseEntity.ok(stats);
    }
}
