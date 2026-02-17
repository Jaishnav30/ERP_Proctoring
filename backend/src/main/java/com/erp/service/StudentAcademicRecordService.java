package com.erp.service;

import com.erp.dto.StudentAcademicRecordRequest;
import com.erp.dto.StudentAcademicRecordResponse;
import com.erp.model.Semester;
import com.erp.model.Student;
import com.erp.model.StudentAcademicRecord;
import com.erp.repository.SemesterRepository;
import com.erp.repository.StudentAcademicRecordRepository;
import com.erp.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StudentAcademicRecordService {

    private final StudentAcademicRecordRepository academicRecordRepository;
    private final StudentRepository studentRepository;
    private final SemesterRepository semesterRepository;

    @Transactional
    public StudentAcademicRecordResponse createOrUpdateAcademicRecord(Long studentId,
            StudentAcademicRecordRequest request) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        Semester semester = semesterRepository.findById(request.getSemesterId())
                .orElseThrow(() -> new RuntimeException("Semester not found"));

        StudentAcademicRecord record = academicRecordRepository
                .findByStudentIdAndSemesterId(studentId, request.getSemesterId())
                .orElse(new StudentAcademicRecord());

        record.setStudent(student);
        record.setSemester(semester);
        record.setCgpa(request.getCgpa());
        record.setSgpa(request.getSgpa());
        record.setTotalCredits(request.getTotalCredits());
        record.setEarnedCredits(request.getEarnedCredits());
        record.setAttendancePercentage(request.getAttendancePercentage());
        record.setRemarks(request.getRemarks());

        record = academicRecordRepository.save(record);

        return mapToResponse(record);
    }

    @Transactional(readOnly = true)
    public List<StudentAcademicRecordResponse> getAcademicRecordsByStudentId(Long studentId) {
        List<StudentAcademicRecord> records = academicRecordRepository
                .findByStudentIdOrderBySemesterSemesterNumberAsc(studentId);

        return records.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public StudentAcademicRecordResponse getAcademicRecordById(Long id) {
        StudentAcademicRecord record = academicRecordRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Academic record not found"));

        return mapToResponse(record);
    }

    @Transactional
    public void deleteAcademicRecord(Long id) {
        if (!academicRecordRepository.existsById(id)) {
            throw new RuntimeException("Academic record not found");
        }
        academicRecordRepository.deleteById(id);
    }

    private StudentAcademicRecordResponse mapToResponse(StudentAcademicRecord record) {
        StudentAcademicRecordResponse.SemesterInfo semesterInfo = new StudentAcademicRecordResponse.SemesterInfo(
                record.getSemester().getId(),
                record.getSemester().getName(),
                record.getSemester().getSemesterNumber(),
                record.getSemester().getAcademicYear().getYear());

        return new StudentAcademicRecordResponse(
                record.getId(),
                record.getStudent().getId(),
                semesterInfo,
                record.getCgpa(),
                record.getSgpa(),
                record.getTotalCredits(),
                record.getEarnedCredits(),
                record.getAttendancePercentage(),
                record.getRemarks());
    }
}
