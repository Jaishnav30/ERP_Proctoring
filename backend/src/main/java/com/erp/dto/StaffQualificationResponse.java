package com.erp.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StaffQualificationResponse {

    private Long id;
    private Long staffId;
    private String degree;
    private String specialization;
    private String institution;
    private String university;
    private Integer yearOfPassing;
    private BigDecimal percentage;
    private String grade;
    private LocalDateTime createdAt;
}
