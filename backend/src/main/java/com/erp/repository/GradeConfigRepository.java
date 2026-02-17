package com.erp.repository;

import com.erp.model.GradeConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface GradeConfigRepository extends JpaRepository<GradeConfig, Long> {
    List<GradeConfig> findByDepartmentId(Long departmentId);

    List<GradeConfig> findByIsActive(Boolean isActive);

    @Query("SELECT gc FROM GradeConfig gc WHERE gc.isActive = true AND " +
            "(gc.department.id = :departmentId OR gc.department IS NULL) AND " +
            ":percentage >= gc.minPercentage AND :percentage <= gc.maxPercentage " +
            "ORDER BY gc.department.id DESC NULLS LAST")
    Optional<GradeConfig> findGradeByPercentage(@Param("percentage") BigDecimal percentage,
            @Param("departmentId") Long departmentId);
}
