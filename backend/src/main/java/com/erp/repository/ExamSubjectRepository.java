package com.erp.repository;

import com.erp.model.ExamSubject;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExamSubjectRepository extends JpaRepository<ExamSubject, Long> {
    List<ExamSubject> findByExaminationId(Long examinationId);

    List<ExamSubject> findBySubjectId(Long subjectId);

    List<ExamSubject> findByFacultyId(Long facultyId);

    List<ExamSubject> findByIsMarksEntryCompleted(Boolean isCompleted);
}
