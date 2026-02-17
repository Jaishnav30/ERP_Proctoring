package com.erp.repository;

import com.erp.model.ProctoringLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProctoringLogRepository extends JpaRepository<ProctoringLog, Long> {

    List<ProctoringLog> findBySubmissionIdOrderByLoggedAtDesc(Long submissionId);

    List<ProctoringLog> findBySubmissionIdAndEventType(Long submissionId, ProctoringLog.EventType eventType);

    List<ProctoringLog> findBySubmissionIdAndSeverity(Long submissionId, ProctoringLog.Severity severity);
}
