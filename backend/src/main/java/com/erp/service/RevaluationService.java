package com.erp.service;

import com.erp.dto.RevaluationRequestRequest;
import com.erp.exception.ResourceNotFoundException;
import com.erp.model.RevaluationRequest;
import com.erp.model.Student;
import com.erp.model.StudentMarks;
import com.erp.model.User;
import com.erp.repository.RevaluationRequestRepository;
import com.erp.repository.StudentMarksRepository;
import com.erp.repository.StudentRepository;
import com.erp.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RevaluationService {
    private final RevaluationRequestRepository revaluationRequestRepository;
    private final StudentMarksRepository studentMarksRepository;
    private final StudentRepository studentRepository;
    private final UserRepository userRepository;

    public List<RevaluationRequest> getAllRequests() {
        return revaluationRequestRepository.findAll();
    }

    public List<RevaluationRequest> getRequestsByStudent(Long studentId) {
        return revaluationRequestRepository.findByStudentId(studentId);
    }

    public List<RevaluationRequest> getRequestsByStatus(String status) {
        return revaluationRequestRepository.findByStatus(status);
    }

    @Transactional
    public RevaluationRequest createRequest(RevaluationRequestRequest request) {
        StudentMarks studentMarks = studentMarksRepository.findById(request.getStudentMarkId())
                .orElseThrow(() -> new ResourceNotFoundException("Student marks not found"));

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String username = authentication.getName();
        User currentUser = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Student student = studentRepository.findByUserId(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Student not found for current user"));

        if (!student.getId().equals(studentMarks.getStudent().getId())) {
            throw new RuntimeException("Cannot request revaluation for another student's marks");
        }

        RevaluationRequest revaluationRequest = new RevaluationRequest();
        revaluationRequest.setStudentMark(studentMarks);
        revaluationRequest.setStudent(student);
        revaluationRequest.setReason(request.getReason());
        revaluationRequest.setOriginalMarks(studentMarks.getMarksObtained());
        revaluationRequest.setStatus("PENDING");
        revaluationRequest.setRequestDate(LocalDateTime.now());

        return revaluationRequestRepository.save(revaluationRequest);
    }

    @Transactional
    public RevaluationRequest approveRequest(Long id, String comments) {
        RevaluationRequest request = revaluationRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Revaluation request not found"));

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String username = authentication.getName();
        User currentUser = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        request.setStatus("APPROVED");
        request.setReviewedBy(currentUser);
        request.setReviewedAt(LocalDateTime.now());
        request.setReviewComments(comments);

        return revaluationRequestRepository.save(request);
    }

    @Transactional
    public RevaluationRequest rejectRequest(Long id, String comments) {
        RevaluationRequest request = revaluationRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Revaluation request not found"));

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String username = authentication.getName();
        User currentUser = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        request.setStatus("REJECTED");
        request.setReviewedBy(currentUser);
        request.setReviewedAt(LocalDateTime.now());
        request.setReviewComments(comments);

        return revaluationRequestRepository.save(request);
    }

    @Transactional
    public RevaluationRequest completeRevaluation(Long id, BigDecimal revisedMarks) {
        RevaluationRequest request = revaluationRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Revaluation request not found"));

        if (!"APPROVED".equals(request.getStatus())) {
            throw new RuntimeException("Can only complete approved revaluation requests");
        }

        request.setRevisedMarks(revisedMarks);
        request.setStatus("COMPLETED");

        // Update student marks
        StudentMarks studentMarks = request.getStudentMark();
        studentMarks.setMarksObtained(revisedMarks);
        studentMarksRepository.save(studentMarks);

        return revaluationRequestRepository.save(request);
    }
}
