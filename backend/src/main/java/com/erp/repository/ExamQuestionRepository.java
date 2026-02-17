package com.erp.repository;

import com.erp.model.ExamQuestion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExamQuestionRepository extends JpaRepository<ExamQuestion, Long> {

    List<ExamQuestion> findByExamAssignmentIdOrderByQuestionNumber(Long examAssignmentId);

    void deleteByExamAssignmentId(Long examAssignmentId);
}
