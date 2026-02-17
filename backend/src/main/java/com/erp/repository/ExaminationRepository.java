package com.erp.repository;

import com.erp.model.Examination;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ExaminationRepository extends JpaRepository<Examination, Long> {
    Optional<Examination> findByExamCode(String examCode);

    List<Examination> findByStatus(String status);

    List<Examination> findByDepartmentId(Long departmentId);

    List<Examination> findByAcademicYearId(Long academicYearId);

    List<Examination> findBySemesterId(Long semesterId);

    List<Examination> findByExamTypeId(Long examTypeId);

    List<Examination> findByIsResultPublished(Boolean isPublished);

    List<Examination> findByIsFrozen(Boolean isFrozen);

    long countByStatusIn(java.util.List<String> statuses);
}
