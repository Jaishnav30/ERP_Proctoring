package com.erp.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StaffExperienceResponse {

    private Long id;
    private Long staffId;
    private String organization;
    private String designation;
    private LocalDate fromDate;
    private LocalDate toDate;
    private BigDecimal durationYears;
    private String responsibilities;
    private LocalDateTime createdAt;
}
