package com.erp.repository;

import com.erp.model.StaffExperience;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StaffExperienceRepository extends JpaRepository<StaffExperience, Long> {

    List<StaffExperience> findByStaffId(Long staffId);

    void deleteByStaffId(Long staffId);
}
