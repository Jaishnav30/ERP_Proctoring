package com.erp.repository;

import com.erp.model.StudentAcademicRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface StudentAcademicRecordRepository extends JpaRepository<StudentAcademicRecord, Long> {
    List<StudentAcademicRecord> findByStudentId(Long studentId);

    Optional<StudentAcademicRecord> findByStudentIdAndSemesterId(Long studentId, Long semesterId);

    List<StudentAcademicRecord> findByStudentIdOrderBySemesterSemesterNumberAsc(Long studentId);
}
