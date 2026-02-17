package com.erp.dto;

import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class ExaminationResponse {
    private Long id;
    private ExamTypeDTO examType;
    private AcademicYearDTO academicYear;
    private SemesterDTO semester;
    private DepartmentDTO department;
    private String examName;
    private String examCode;
    private LocalDate startDate;
    private LocalDate endDate;
    private Integer maxMarks;
    private Integer passingMarks;
    private String status;
    private Boolean isResultPublished;
    private LocalDateTime resultPublishedDate;
    private Boolean isFrozen;
    private UserDTO frozenBy;
    private LocalDateTime frozenAt;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @Data
    public static class ExamTypeDTO {
        private Long id;
        private String name;
        private String code;
    }

    @Data
    public static class AcademicYearDTO {
        private Long id;
        private String year;
    }

    @Data
    public static class SemesterDTO {
        private Long id;
        private String name;
        private Integer semesterNumber;
    }

    @Data
    public static class DepartmentDTO {
        private Long id;
        private String name;
        private String code;
    }

    @Data
    public static class UserDTO {
        private Long id;
        private String username;
        private String firstName;
        private String lastName;
    }
}
