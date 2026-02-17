package com.erp.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StudentHealthRecordResponse {
    private Long id;
    private Long studentId;
    private BigDecimal height;
    private BigDecimal weight;
    private String medicalConditions;
    private String allergies;
    private String medications;
    private String emergencyContactName;
    private String emergencyContactPhone;
    private LocalDate lastCheckupDate;
}
