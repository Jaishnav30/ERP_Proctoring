package com.erp.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalTime;

@Data
public class ExamSubjectRequest {
    @NotNull(message = "Examination ID is required")
    private Long examinationId;

    @NotNull(message = "Subject ID is required")
    private Long subjectId;

    private Long facultyId;

    @NotNull(message = "Max marks is required")
    private Integer maxMarks;

    @NotNull(message = "Passing marks is required")
    private Integer passingMarks;

    private LocalDate examDate;
    private LocalTime examTime;
    private Integer durationMinutes;
}
