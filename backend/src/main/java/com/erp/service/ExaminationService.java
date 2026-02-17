package com.erp.service;

import com.erp.dto.ExaminationRequest;
import com.erp.dto.ExaminationResponse;
import com.erp.exception.ResourceNotFoundException;
import com.erp.model.*;
import com.erp.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ExaminationService {
    private final ExaminationRepository examinationRepository;
    private final ExamTypeRepository examTypeRepository;
    private final AcademicYearRepository academicYearRepository;
    private final SemesterRepository semesterRepository;
    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;

    public List<ExaminationResponse> getAllExaminations() {
        return examinationRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public ExaminationResponse getExaminationById(Long id) {
        Examination examination = examinationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Examination not found with id: " + id));
        return mapToResponse(examination);
    }

    public List<ExaminationResponse> getExaminationsByStatus(String status) {
        return examinationRepository.findByStatus(status).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<ExaminationResponse> getExaminationsByDepartment(Long departmentId) {
        return examinationRepository.findByDepartmentId(departmentId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public ExaminationResponse createExamination(ExaminationRequest request) {
        Examination examination = new Examination();

        ExamType examType = examTypeRepository.findById(request.getExamTypeId())
                .orElseThrow(() -> new ResourceNotFoundException("Exam type not found"));
        examination.setExamType(examType);

        AcademicYear academicYear = academicYearRepository.findById(request.getAcademicYearId())
                .orElseThrow(() -> new ResourceNotFoundException("Academic year not found"));
        examination.setAcademicYear(academicYear);

        Semester semester = semesterRepository.findById(request.getSemesterId())
                .orElseThrow(() -> new ResourceNotFoundException("Semester not found"));
        examination.setSemester(semester);

        if (request.getDepartmentId() != null) {
            Department department = departmentRepository.findById(request.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department not found"));
            examination.setDepartment(department);
        }

        examination.setExamName(request.getExamName());
        examination.setExamCode(request.getExamCode());
        examination.setStartDate(request.getStartDate());
        examination.setEndDate(request.getEndDate());
        examination.setMaxMarks(request.getMaxMarks());
        examination.setPassingMarks(request.getPassingMarks());
        examination.setStatus(request.getStatus() != null ? request.getStatus() : "SCHEDULED");
        examination.setIsResultPublished(false);
        examination.setIsFrozen(false);

        Examination saved = examinationRepository.save(examination);
        return mapToResponse(saved);
    }

    @Transactional
    public ExaminationResponse updateExamination(Long id, ExaminationRequest request) {
        Examination examination = examinationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Examination not found with id: " + id));

        if (examination.getIsFrozen()) {
            throw new RuntimeException("Cannot update frozen examination");
        }

        ExamType examType = examTypeRepository.findById(request.getExamTypeId())
                .orElseThrow(() -> new ResourceNotFoundException("Exam type not found"));
        examination.setExamType(examType);

        AcademicYear academicYear = academicYearRepository.findById(request.getAcademicYearId())
                .orElseThrow(() -> new ResourceNotFoundException("Academic year not found"));
        examination.setAcademicYear(academicYear);

        Semester semester = semesterRepository.findById(request.getSemesterId())
                .orElseThrow(() -> new ResourceNotFoundException("Semester not found"));
        examination.setSemester(semester);

        if (request.getDepartmentId() != null) {
            Department department = departmentRepository.findById(request.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department not found"));
            examination.setDepartment(department);
        }

        examination.setExamName(request.getExamName());
        examination.setExamCode(request.getExamCode());
        examination.setStartDate(request.getStartDate());
        examination.setEndDate(request.getEndDate());
        examination.setMaxMarks(request.getMaxMarks());
        examination.setPassingMarks(request.getPassingMarks());

        if (request.getStatus() != null) {
            examination.setStatus(request.getStatus());
        }

        Examination updated = examinationRepository.save(examination);
        return mapToResponse(updated);
    }

    @Transactional
    public void deleteExamination(Long id) {
        Examination examination = examinationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Examination not found with id: " + id));

        if (examination.getIsFrozen()) {
            throw new RuntimeException("Cannot delete frozen examination");
        }

        examinationRepository.delete(examination);
    }

    @Transactional
    public ExaminationResponse freezeExamination(Long id, Long userId) {
        Examination examination = examinationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Examination not found with id: " + id));

        if (examination.getIsFrozen()) {
            throw new RuntimeException("Examination is already frozen");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        examination.setIsFrozen(true);
        examination.setFrozenBy(user);
        examination.setFrozenAt(LocalDateTime.now());

        Examination updated = examinationRepository.save(examination);
        return mapToResponse(updated);
    }

    @Transactional
    public ExaminationResponse publishResults(Long id) {
        Examination examination = examinationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Examination not found with id: " + id));

        if (!examination.getIsFrozen()) {
            throw new RuntimeException("Cannot publish results for unfrozen examination");
        }

        examination.setIsResultPublished(true);
        examination.setResultPublishedDate(LocalDateTime.now());

        Examination updated = examinationRepository.save(examination);
        return mapToResponse(updated);
    }

    private ExaminationResponse mapToResponse(Examination examination) {
        ExaminationResponse response = new ExaminationResponse();
        response.setId(examination.getId());

        if (examination.getExamType() != null) {
            ExaminationResponse.ExamTypeDTO examTypeDTO = new ExaminationResponse.ExamTypeDTO();
            examTypeDTO.setId(examination.getExamType().getId());
            examTypeDTO.setName(examination.getExamType().getName());
            examTypeDTO.setCode(examination.getExamType().getCode());
            response.setExamType(examTypeDTO);
        }

        if (examination.getAcademicYear() != null) {
            ExaminationResponse.AcademicYearDTO academicYearDTO = new ExaminationResponse.AcademicYearDTO();
            academicYearDTO.setId(examination.getAcademicYear().getId());
            academicYearDTO.setYear(examination.getAcademicYear().getYear());
            response.setAcademicYear(academicYearDTO);
        }

        if (examination.getSemester() != null) {
            ExaminationResponse.SemesterDTO semesterDTO = new ExaminationResponse.SemesterDTO();
            semesterDTO.setId(examination.getSemester().getId());
            semesterDTO.setName(examination.getSemester().getName());
            semesterDTO.setSemesterNumber(examination.getSemester().getSemesterNumber());
            response.setSemester(semesterDTO);
        }

        if (examination.getDepartment() != null) {
            ExaminationResponse.DepartmentDTO departmentDTO = new ExaminationResponse.DepartmentDTO();
            departmentDTO.setId(examination.getDepartment().getId());
            departmentDTO.setName(examination.getDepartment().getName());
            departmentDTO.setCode(examination.getDepartment().getCode());
            response.setDepartment(departmentDTO);
        }

        if (examination.getFrozenBy() != null) {
            ExaminationResponse.UserDTO userDTO = new ExaminationResponse.UserDTO();
            userDTO.setId(examination.getFrozenBy().getId());
            userDTO.setUsername(examination.getFrozenBy().getUsername());
            userDTO.setFirstName(examination.getFrozenBy().getFirstName());
            userDTO.setLastName(examination.getFrozenBy().getLastName());
            response.setFrozenBy(userDTO);
        }

        response.setExamName(examination.getExamName());
        response.setExamCode(examination.getExamCode());
        response.setStartDate(examination.getStartDate());
        response.setEndDate(examination.getEndDate());
        response.setMaxMarks(examination.getMaxMarks());
        response.setPassingMarks(examination.getPassingMarks());
        response.setStatus(examination.getStatus());
        response.setIsResultPublished(examination.getIsResultPublished());
        response.setResultPublishedDate(examination.getResultPublishedDate());
        response.setIsFrozen(examination.getIsFrozen());
        response.setFrozenAt(examination.getFrozenAt());
        response.setCreatedAt(examination.getCreatedAt());
        response.setUpdatedAt(examination.getUpdatedAt());

        return response;
    }
}
