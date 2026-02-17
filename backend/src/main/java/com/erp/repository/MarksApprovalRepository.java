package com.erp.repository;

import com.erp.model.MarksApproval;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MarksApprovalRepository extends JpaRepository<MarksApproval, Long> {
    List<MarksApproval> findByExamSubjectId(Long examSubjectId);

    List<MarksApproval> findByStatus(String status);

    List<MarksApproval> findByApproverId(Long approverId);

    Optional<MarksApproval> findByExamSubjectIdAndApprovalLevel(Long examSubjectId, String approvalLevel);
}
