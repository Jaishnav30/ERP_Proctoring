package com.erp.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StaffExperienceRequest {

    @NotNull(message = "Staff ID is required")
    private Long staffId;

    @NotBlank(message = "Organization is required")
    private String organization;

    @NotBlank(message = "Designation is required")
    private String designation;

    @NotNull(message = "From date is required")
    private LocalDate fromDate;

    private LocalDate toDate;
    private BigDecimal durationYears;
    private String responsibilities;
}
