package com.erp.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class StudentMarksRequest {
    private Long examSubjectId;
    private Long studentId;
    private BigDecimal marksObtained;
    private Boolean isAbsent;
    private String remarks;
}
