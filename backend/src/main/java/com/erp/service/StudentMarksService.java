package com.erp.service;

import com.erp.dto.StudentMarksRequest;
import com.erp.exception.ResourceNotFoundException;
import com.erp.model.*;
import com.erp.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
@RequiredArgsConstructor
public class StudentMarksService {
    private final StudentMarksRepository studentMarksRepository;
    private final ExamSubjectRepository examSubjectRepository;
    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final GradeConfigRepository gradeConfigRepository;

    public List<StudentMarks> getMarksByExamSubject(Long examSubjectId) {
        return studentMarksRepository.findByExamSubjectId(examSubjectId);
    }

    public List<StudentMarks> getMarksByStudent(Long studentId) {
        return studentMarksRepository.findByStudentId(studentId);
    }

    public List<StudentMarks> getMarksByExaminationAndStudent(Long examinationId, Long studentId) {
        return studentMarksRepository.findByExaminationIdAndStudentId(examinationId, studentId);
    }

    @Transactional
    public StudentMarks enterMarks(StudentMarksRequest request) {
        ExamSubject examSubject = examSubjectRepository.findById(request.getExamSubjectId())
                .orElseThrow(() -> new ResourceNotFoundException("Exam subject not found"));

        if (examSubject.getExamination().getIsFrozen()) {
            throw new RuntimeException("Cannot enter marks for frozen examination");
        }

        Student student = studentRepository.findById(request.getStudentId())
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String username = authentication.getName();
        User currentUser = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        StudentMarks studentMarks = studentMarksRepository
                .findByExamSubjectIdAndStudentId(request.getExamSubjectId(), request.getStudentId())
                .orElse(new StudentMarks());

        studentMarks.setExamSubject(examSubject);
        studentMarks.setStudent(student);
        studentMarks.setMarksObtained(request.getMarksObtained());
        studentMarks.setIsAbsent(request.getIsAbsent() != null ? request.getIsAbsent() : false);
        studentMarks.setRemarks(request.getRemarks());
        studentMarks.setEnteredBy(currentUser);

        // Calculate grade
        if (!studentMarks.getIsAbsent() && request.getMarksObtained() != null) {
            BigDecimal percentage = request.getMarksObtained()
                    .multiply(BigDecimal.valueOf(100))
                    .divide(BigDecimal.valueOf(examSubject.getMaxMarks()), 2, RoundingMode.HALF_UP);

            Long departmentId = student.getDepartment() != null ? student.getDepartment().getId() : null;
            gradeConfigRepository.findGradeByPercentage(percentage, departmentId)
                    .ifPresent(gradeConfig -> studentMarks.setGrade(gradeConfig.getGrade()));
        } else {
            studentMarks.setGrade(studentMarks.getIsAbsent() ? "AB" : null);
        }

        return studentMarksRepository.save(studentMarks);
    }

    @Transactional
    public List<StudentMarks> enterBulkMarks(List<StudentMarksRequest> requests) {
        return requests.stream()
                .map(this::enterMarks)
                .toList();
    }

    @Transactional
    public void deleteMarks(Long id) {
        StudentMarks studentMarks = studentMarksRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student marks not found"));

        if (studentMarks.getExamSubject().getExamination().getIsFrozen()) {
            throw new RuntimeException("Cannot delete marks for frozen examination");
        }

        studentMarksRepository.delete(studentMarks);
    }
}
