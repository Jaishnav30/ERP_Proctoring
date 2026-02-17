package com.erp.repository;

import com.erp.model.Student;
import com.erp.model.Student.StudentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {

    Optional<Student> findByRollNumber(String rollNumber);

    Optional<Student> findByAdmissionNumber(String admissionNumber);

    Optional<Student> findByUserId(Long userId);

    List<Student> findByDepartmentId(Long departmentId);

    long countByStatus(StudentStatus status);

    List<Student> findByStatus(StudentStatus status);

    Boolean existsByRollNumber(String rollNumber);

    Boolean existsByAdmissionNumber(String admissionNumber);
}
