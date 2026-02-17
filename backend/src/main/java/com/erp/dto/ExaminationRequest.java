package com.erp.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

@Data
public class ExaminationRequest {
    @NotNull(message = "Exam type ID is required")
    private Long examTypeId;

    @NotNull(message = "Academic year ID is required")
    private Long academicYearId;

    @NotNull(message = "Semester ID is required")
    private Long semesterId;

    private Long departmentId;

    @NotBlank(message = "Exam name is required")
    private String examName;

    private String examCode;

    @NotNull(message = "Start date is required")
    private LocalDate startDate;

    @NotNull(message = "End date is required")
    private LocalDate endDate;

    @NotNull(message = "Max marks is required")
    private Integer maxMarks;

    @NotNull(message = "Passing marks is required")
    private Integer passingMarks;

    private String status;
}
