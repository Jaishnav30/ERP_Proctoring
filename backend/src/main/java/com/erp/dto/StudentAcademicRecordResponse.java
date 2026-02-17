package com.erp.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StudentAcademicRecordResponse {
    private Long id;
    private Long studentId;
    private SemesterInfo semester;
    private BigDecimal cgpa;
    private BigDecimal sgpa;
    private Integer totalCredits;
    private Integer earnedCredits;
    private BigDecimal attendancePercentage;
    private String remarks;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SemesterInfo {
        private Long id;
        private String name;
        private Integer semesterNumber;
        private String academicYear;
    }
}
