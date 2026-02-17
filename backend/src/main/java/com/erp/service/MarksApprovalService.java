package com.erp.service;

import com.erp.dto.MarksApprovalRequest;
import com.erp.exception.ResourceNotFoundException;
import com.erp.model.ExamSubject;
import com.erp.model.MarksApproval;
import com.erp.model.User;
import com.erp.repository.ExamSubjectRepository;
import com.erp.repository.MarksApprovalRepository;
import com.erp.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MarksApprovalService {
    private final MarksApprovalRepository marksApprovalRepository;
    private final ExamSubjectRepository examSubjectRepository;
    private final UserRepository userRepository;

    public List<MarksApproval> getApprovalsByExamSubject(Long examSubjectId) {
        return marksApprovalRepository.findByExamSubjectId(examSubjectId);
    }

    public List<MarksApproval> getPendingApprovals() {
        return marksApprovalRepository.findByStatus("PENDING");
    }

    public List<MarksApproval> getApprovalsByApprover(Long approverId) {
        return marksApprovalRepository.findByApproverId(approverId);
    }

    @Transactional
    public MarksApproval submitForApproval(Long examSubjectId, String approvalLevel) {
        ExamSubject examSubject = examSubjectRepository.findById(examSubjectId)
                .orElseThrow(() -> new ResourceNotFoundException("Exam subject not found"));

        if (examSubject.getExamination().getIsFrozen()) {
            throw new RuntimeException("Cannot submit frozen examination for approval");
        }

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String username = authentication.getName();
        User currentUser = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        MarksApproval approval = marksApprovalRepository
                .findByExamSubjectIdAndApprovalLevel(examSubjectId, approvalLevel)
                .orElse(new MarksApproval());

        approval.setExamSubject(examSubject);
        approval.setApprovalLevel(approvalLevel);
        approval.setApprover(currentUser);
        approval.setStatus("PENDING");

        return marksApprovalRepository.save(approval);
    }

    @Transactional
    public MarksApproval processApproval(Long id, MarksApprovalRequest request) {
        MarksApproval approval = marksApprovalRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Marks approval not found"));

        if (!"PENDING".equals(approval.getStatus())) {
            throw new RuntimeException("Approval already processed");
        }

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String username = authentication.getName();
        User currentUser = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        approval.setStatus(request.getStatus());
        approval.setComments(request.getComments());
        approval.setApprover(currentUser);
        approval.setApprovedAt(LocalDateTime.now());

        MarksApproval updated = marksApprovalRepository.save(approval);

        // If approved and this is EXAM_CELL level, mark marks entry as completed
        if ("APPROVED".equals(request.getStatus()) && "EXAM_CELL".equals(approval.getApprovalLevel())) {
            ExamSubject examSubject = approval.getExamSubject();
            examSubject.setIsMarksEntryCompleted(true);
            examSubject.setMarksEntryCompletedDate(LocalDateTime.now());
            examSubjectRepository.save(examSubject);
        }

        return updated;
    }
}
