package com.erp.repository;

import com.erp.model.Semester;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface SemesterRepository extends JpaRepository<Semester, Long> {
    List<Semester> findByAcademicYearId(Long academicYearId);

    Optional<Semester> findByIsCurrent(Boolean isCurrent);

    List<Semester> findByAcademicYearIdOrderBySemesterNumberAsc(Long academicYearId);
}
