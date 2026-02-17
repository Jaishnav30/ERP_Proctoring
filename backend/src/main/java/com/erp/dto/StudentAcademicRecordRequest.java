package com.erp.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StudentAcademicRecordRequest {

    @NotNull(message = "Semester ID is required")
    private Long semesterId;

    @DecimalMin(value = "0.0", message = "CGPA must be between 0 and 10")
    @DecimalMax(value = "10.0", message = "CGPA must be between 0 and 10")
    private BigDecimal cgpa;

    @DecimalMin(value = "0.0", message = "SGPA must be between 0 and 10")
    @DecimalMax(value = "10.0", message = "SGPA must be between 0 and 10")
    private BigDecimal sgpa;

    @Min(value = 0, message = "Total credits must be positive")
    private Integer totalCredits;

    @Min(value = 0, message = "Earned credits must be positive")
    private Integer earnedCredits;

    @DecimalMin(value = "0.0", message = "Attendance percentage must be between 0 and 100")
    @DecimalMax(value = "100.0", message = "Attendance percentage must be between 0 and 100")
    private BigDecimal attendancePercentage;

    private String remarks;
}
