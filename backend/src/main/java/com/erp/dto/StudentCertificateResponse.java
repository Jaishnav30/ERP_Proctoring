package com.erp.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StudentCertificateResponse {
    private Long id;
    private String certificateNumber;
    private String certificateType;
    private LocalDate issueDate;
    private String purpose;
    private String status;
    private String issuedByName;
    private String filePath;
}
