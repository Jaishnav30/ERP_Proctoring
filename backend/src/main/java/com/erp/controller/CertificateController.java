package com.erp.controller;

import com.erp.dto.CertificateGenerationRequest;
import com.erp.dto.StudentCertificateResponse;
import com.erp.service.CertificateService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/certificates")
@RequiredArgsConstructor
@CrossOrigin(origins = "*", maxAge = 3600)
public class CertificateController {

    private final CertificateService certificateService;

    @PostMapping("/generate")
    @PreAuthorize("hasAnyAuthority('ADMIN', 'HOD', 'EXAM_CELL')")
    public ResponseEntity<StudentCertificateResponse> generateCertificate(
            @Valid @RequestBody CertificateGenerationRequest request) throws IOException {
        StudentCertificateResponse response = certificateService.generateCertificate(request);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/student/{studentId}")
    @PreAuthorize("hasAnyAuthority('ADMIN', 'FACULTY', 'HOD', 'EXAM_CELL', 'STUDENT')")
    public ResponseEntity<List<StudentCertificateResponse>> getStudentCertificates(@PathVariable Long studentId) {
        List<StudentCertificateResponse> certificates = certificateService.getCertificatesByStudentId(studentId);
        return ResponseEntity.ok(certificates);
    }

    @GetMapping("/{certificateId}/download")
    @PreAuthorize("hasAnyAuthority('ADMIN', 'FACULTY', 'HOD', 'EXAM_CELL', 'STUDENT')")
    public ResponseEntity<byte[]> downloadCertificate(@PathVariable Long certificateId) throws IOException {
        byte[] pdfContent = certificateService.downloadCertificate(certificateId);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDispositionFormData("attachment", "certificate.pdf");

        return ResponseEntity.ok()
                .headers(headers)
                .body(pdfContent);
    }
}
