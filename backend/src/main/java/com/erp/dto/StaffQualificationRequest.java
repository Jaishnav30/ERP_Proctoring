package com.erp.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StaffQualificationRequest {

    @NotNull(message = "Staff ID is required")
    private Long staffId;

    @NotBlank(message = "Degree is required")
    private String degree;

    private String specialization;

    @NotBlank(message = "Institution is required")
    private String institution;

    private String university;
    private Integer yearOfPassing;
    private BigDecimal percentage;
    private String grade;
}
