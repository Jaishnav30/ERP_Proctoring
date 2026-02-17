package com.erp.repository;

import com.erp.model.RevaluationRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RevaluationRequestRepository extends JpaRepository<RevaluationRequest, Long> {
    List<RevaluationRequest> findByStudentId(Long studentId);

    List<RevaluationRequest> findByStatus(String status);

    List<RevaluationRequest> findByReviewedById(Long reviewedById);

    List<RevaluationRequest> findByStudentMarkId(Long studentMarkId);
}
