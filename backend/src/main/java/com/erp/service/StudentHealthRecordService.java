package com.erp.service;

import com.erp.dto.StudentHealthRecordRequest;
import com.erp.dto.StudentHealthRecordResponse;
import com.erp.model.Student;
import com.erp.model.StudentHealthRecord;
import com.erp.repository.StudentHealthRecordRepository;
import com.erp.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class StudentHealthRecordService {

    private final StudentHealthRecordRepository healthRecordRepository;
    private final StudentRepository studentRepository;

    @Transactional
    public StudentHealthRecordResponse createOrUpdateHealthRecord(Long studentId, StudentHealthRecordRequest request) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        StudentHealthRecord healthRecord = healthRecordRepository.findByStudentId(studentId)
                .orElse(new StudentHealthRecord());

        healthRecord.setStudent(student);
        healthRecord.setHeight(request.getHeight());
        healthRecord.setWeight(request.getWeight());
        healthRecord.setMedicalConditions(request.getMedicalConditions());
        healthRecord.setAllergies(request.getAllergies());
        healthRecord.setMedications(request.getMedications());
        healthRecord.setEmergencyContactName(request.getEmergencyContactName());
        healthRecord.setEmergencyContactPhone(request.getEmergencyContactPhone());
        healthRecord.setLastCheckupDate(request.getLastCheckupDate());

        healthRecord = healthRecordRepository.save(healthRecord);

        return mapToResponse(healthRecord);
    }

    @Transactional(readOnly = true)
    public StudentHealthRecordResponse getHealthRecordByStudentId(Long studentId) {
        StudentHealthRecord healthRecord = healthRecordRepository.findByStudentId(studentId)
                .orElseThrow(() -> new RuntimeException("Health record not found for student"));

        return mapToResponse(healthRecord);
    }

    private StudentHealthRecordResponse mapToResponse(StudentHealthRecord healthRecord) {
        return new StudentHealthRecordResponse(
                healthRecord.getId(),
                healthRecord.getStudent().getId(),
                healthRecord.getHeight(),
                healthRecord.getWeight(),
                healthRecord.getMedicalConditions(),
                healthRecord.getAllergies(),
                healthRecord.getMedications(),
                healthRecord.getEmergencyContactName(),
                healthRecord.getEmergencyContactPhone(),
                healthRecord.getLastCheckupDate());
    }
}
