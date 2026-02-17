package com.erp.repository;

import com.erp.model.StaffQualification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StaffQualificationRepository extends JpaRepository<StaffQualification, Long> {

    List<StaffQualification> findByStaffId(Long staffId);

    void deleteByStaffId(Long staffId);
}
