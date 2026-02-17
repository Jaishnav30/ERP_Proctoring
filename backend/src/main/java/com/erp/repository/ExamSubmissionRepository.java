package com.erp.repository;

import com.erp.model.ExamSubmission;
import com.erp.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ExamSubmissionRepository extends JpaRepository<ExamSubmission, Long> {

    Optional<ExamSubmission> findByExamAssignmentIdAndStudentId(Long examAssignmentId, Long studentId);

    List<ExamSubmission> findByExamAssignmentId(Long examAssignmentId);

    List<ExamSubmission> findByStudentAndStatus(Student student, ExamSubmission.SubmissionStatus status);

    List<ExamSubmission> findByStudentId(Long studentId);

    List<ExamSubmission> findByIsFlaggedTrue();

    long countByExamAssignmentIdAndStatus(Long examAssignmentId, ExamSubmission.SubmissionStatus status);
}
