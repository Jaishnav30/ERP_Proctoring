package com.erp.repository;

import com.erp.model.ExamAssignment;
import com.erp.model.Semester;
import com.erp.model.Staff;
import com.erp.model.Subject;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ExamAssignmentRepository extends JpaRepository<ExamAssignment, Long> {

    List<ExamAssignment> findBySemesterAndIsPublishedTrue(Semester semester);

    List<ExamAssignment> findByCreatedBy(Staff staff);

    List<ExamAssignment> findBySubject(Subject subject);

    List<ExamAssignment> findByIsPublishedTrueAndIsActiveTrueAndStartTimeBeforeAndEndTimeAfter(
            LocalDateTime now1, LocalDateTime now2);

    List<ExamAssignment> findBySemesterIdAndIsPublishedTrueAndIsActiveTrue(Long semesterId);
}
