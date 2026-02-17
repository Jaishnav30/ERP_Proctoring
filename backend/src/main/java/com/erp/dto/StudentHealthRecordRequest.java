package com.erp.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StudentHealthRecordRequest {

    @DecimalMin(value = "0.0", message = "Height must be positive")
    private BigDecimal height;

    @DecimalMin(value = "0.0", message = "Weight must be positive")
    private BigDecimal weight;

    @Size(max = 1000, message = "Medical conditions must not exceed 1000 characters")
    private String medicalConditions;

    @Size(max = 1000, message = "Allergies must not exceed 1000 characters")
    private String allergies;

    @Size(max = 1000, message = "Medications must not exceed 1000 characters")
    private String medications;

    @Size(max = 200, message = "Emergency contact name must not exceed 200 characters")
    private String emergencyContactName;

    @Size(max = 20, message = "Emergency contact phone must not exceed 20 characters")
    private String emergencyContactPhone;

    private LocalDate lastCheckupDate;
}
