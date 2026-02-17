package com.erp.repository;

import com.erp.model.Subject;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SubjectRepository extends JpaRepository<Subject, Long> {
    Optional<Subject> findByCode(String code);

    List<Subject> findByDepartmentId(Long departmentId);

    List<Subject> findByIsActive(Boolean isActive);

    List<Subject> findBySemester(String semester);

    long countByIsActive(Boolean isActive);
}
