package com.erp.repository;

import com.erp.model.StudentMarks;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentMarksRepository extends JpaRepository<StudentMarks, Long> {
    List<StudentMarks> findByExamSubjectId(Long examSubjectId);

    List<StudentMarks> findByStudentId(Long studentId);

    Optional<StudentMarks> findByExamSubjectIdAndStudentId(Long examSubjectId, Long studentId);

    List<StudentMarks> findByIsAbsent(Boolean isAbsent);

    @Query("SELECT sm FROM StudentMarks sm WHERE sm.examSubject.examination.id = :examinationId AND sm.student.id = :studentId")
    List<StudentMarks> findByExaminationIdAndStudentId(@Param("examinationId") Long examinationId,
            @Param("studentId") Long studentId);
}
