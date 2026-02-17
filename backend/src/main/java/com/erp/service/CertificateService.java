package com.erp.service;

import com.erp.dto.CertificateGenerationRequest;
import com.erp.dto.StudentCertificateResponse;
import com.erp.model.*;
import com.erp.repository.*;
import com.itextpdf.kernel.colors.ColorConstants;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Text;
import com.itextpdf.layout.properties.TextAlignment;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CertificateService {

    private final StudentCertificateRepository certificateRepository;
    private final StudentRepository studentRepository;
    private final CertificateTypeRepository certificateTypeRepository;
    private final UserRepository userRepository;

    private static final String CERTIFICATE_STORAGE_PATH = "certificates/";

    @Transactional
    public StudentCertificateResponse generateCertificate(CertificateGenerationRequest request) throws IOException {
        Student student = studentRepository.findById(request.getStudentId())
                .orElseThrow(() -> new RuntimeException("Student not found"));

        CertificateType certificateType = certificateTypeRepository.findByCode(request.getCertificateTypeCode())
                .orElseThrow(() -> new RuntimeException("Certificate type not found"));

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        User issuedBy = userRepository.findByUsername(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Generate certificate number
        String certificateNumber = generateCertificateNumber(request.getCertificateTypeCode());

        // Generate PDF
        byte[] pdfContent = generateCertificatePDF(student, certificateType, request.getPurpose(), certificateNumber);

        // Save PDF to file system
        String fileName = certificateNumber + ".pdf";
        Path filePath = Paths.get(CERTIFICATE_STORAGE_PATH, fileName);
        Files.createDirectories(filePath.getParent());
        Files.write(filePath, pdfContent);

        // Save certificate record
        StudentCertificate certificate = new StudentCertificate();
        certificate.setStudent(student);
        certificate.setCertificateType(certificateType);
        certificate.setCertificateNumber(certificateNumber);
        certificate.setIssueDate(LocalDate.now());
        certificate.setPurpose(request.getPurpose());
        certificate.setFilePath(filePath.toString());
        certificate.setIssuedBy(issuedBy);
        certificate.setStatus("ISSUED");

        certificate = certificateRepository.save(certificate);

        return mapToResponse(certificate);
    }

    @Transactional(readOnly = true)
    public List<StudentCertificateResponse> getCertificatesByStudentId(Long studentId) {
        List<StudentCertificate> certificates = certificateRepository.findByStudentId(studentId);
        return certificates.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public byte[] downloadCertificate(Long certificateId) throws IOException {
        StudentCertificate certificate = certificateRepository.findById(certificateId)
                .orElseThrow(() -> new RuntimeException("Certificate not found"));

        Path filePath = Paths.get(certificate.getFilePath());
        if (!Files.exists(filePath)) {
            throw new RuntimeException("Certificate file not found");
        }

        return Files.readAllBytes(filePath);
    }

    private String generateCertificateNumber(String certificateTypeCode) {
        String year = String.valueOf(LocalDate.now().getYear());
        String uniqueId = UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        return certificateTypeCode + "/" + year + "/" + uniqueId;
    }

    private byte[] generateCertificatePDF(Student student, CertificateType certificateType,
            String purpose, String certificateNumber) throws IOException {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        PdfWriter writer = new PdfWriter(baos);
        PdfDocument pdf = new PdfDocument(writer);
        Document document = new Document(pdf);

        // Header
        Paragraph header = new Paragraph()
                .add(new Text("YOUR INSTITUTE NAME\n").setFontSize(20).setBold())
                .add(new Text("Institute Address, City, State\n").setFontSize(10))
                .setTextAlignment(TextAlignment.CENTER)
                .setMarginBottom(30);
        document.add(header);

        // Certificate Title
        Paragraph title = new Paragraph(certificateType.getName().toUpperCase())
                .setFontSize(18)
                .setBold()
                .setTextAlignment(TextAlignment.CENTER)
                .setMarginBottom(20)
                .setFontColor(ColorConstants.BLUE);
        document.add(title);

        // Certificate Number and Date
        Paragraph certInfo = new Paragraph()
                .add(new Text("Certificate No: " + certificateNumber + "\n").setFontSize(10))
                .add(new Text(
                        "Date of Issue: " + LocalDate.now().format(DateTimeFormatter.ofPattern("dd-MMM-yyyy")) + "\n")
                        .setFontSize(10))
                .setTextAlignment(TextAlignment.RIGHT)
                .setMarginBottom(20);
        document.add(certInfo);

        // Certificate Body
        String studentName = student.getUser().getFirstName() + " " + student.getUser().getLastName();
        String departmentName = student.getDepartment().getName();

        Paragraph body = new Paragraph()
                .add(new Text("This is to certify that ").setFontSize(12))
                .add(new Text(studentName).setFontSize(12).setBold())
                .add(new Text(" with Roll Number ").setFontSize(12))
                .add(new Text(student.getRollNumber()).setFontSize(12).setBold())
                .add(new Text(" is a bonafide student of ").setFontSize(12))
                .add(new Text(departmentName).setFontSize(12).setBold())
                .add(new Text(" department.\n\n").setFontSize(12))
                .add(new Text("Date of Admission: "
                        + student.getAdmissionDate().format(DateTimeFormatter.ofPattern("dd-MMM-yyyy")) + "\n")
                        .setFontSize(12))
                .add(new Text("Current Semester: "
                        + (student.getCurrentSemester() != null ? student.getCurrentSemester() : "N/A") + "\n\n")
                        .setFontSize(12))
                .add(new Text("Purpose: " + purpose + "\n\n").setFontSize(12))
                .setTextAlignment(TextAlignment.JUSTIFIED)
                .setMarginBottom(40);
        document.add(body);

        // Footer/Signature
        Paragraph footer = new Paragraph()
                .add(new Text("\n\n\n"))
                .add(new Text("Authorized Signatory\n").setFontSize(10).setBold())
                .add(new Text("Principal/HOD\n").setFontSize(10))
                .setTextAlignment(TextAlignment.RIGHT);
        document.add(footer);

        document.close();
        return baos.toByteArray();
    }

    private StudentCertificateResponse mapToResponse(StudentCertificate certificate) {
        return new StudentCertificateResponse(
                certificate.getId(),
                certificate.getCertificateNumber(),
                certificate.getCertificateType().getName(),
                certificate.getIssueDate(),
                certificate.getPurpose(),
                certificate.getStatus(),
                certificate.getIssuedBy() != null
                        ? certificate.getIssuedBy().getFirstName() + " " + certificate.getIssuedBy().getLastName()
                        : null,
                certificate.getFilePath());
    }
}
