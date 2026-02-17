package com.erp.repository;

import com.erp.model.StudentCertificate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface StudentCertificateRepository extends JpaRepository<StudentCertificate, Long> {
    List<StudentCertificate> findByStudentId(Long studentId);

    List<StudentCertificate> findByStudentIdAndStatus(Long studentId, String status);

    boolean existsByCertificateNumber(String certificateNumber);
}
