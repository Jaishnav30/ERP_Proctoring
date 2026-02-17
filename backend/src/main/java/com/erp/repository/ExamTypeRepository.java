package com.erp.repository;

import com.erp.model.ExamType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ExamTypeRepository extends JpaRepository<ExamType, Long> {
    Optional<ExamType> findByCode(String code);

    List<ExamType> findByIsActive(Boolean isActive);
}
