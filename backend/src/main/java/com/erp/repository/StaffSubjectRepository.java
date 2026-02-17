package com.erp.repository;

import com.erp.model.StaffSubject;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StaffSubjectRepository extends JpaRepository<StaffSubject, Long> {

    List<StaffSubject> findByStaffId(Long staffId);

    void deleteByStaffId(Long staffId);
}
