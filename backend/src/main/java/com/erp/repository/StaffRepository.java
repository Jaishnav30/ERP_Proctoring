package com.erp.repository;

import com.erp.model.Staff;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StaffRepository extends JpaRepository<Staff, Long> {

    Optional<Staff> findByEmployeeCode(String employeeCode);

    Optional<Staff> findByUserId(Long userId);

    List<Staff> findByDepartmentId(Long departmentId);

    long countByStatus(String status);

    List<Staff> findByStatus(String status);

    List<Staff> findByStaffType(String staffType);

    boolean existsByEmployeeCode(String employeeCode);
}
