package com.erp.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "student_academic_records", uniqueConstraints = {
        @UniqueConstraint(columnNames = { "student_id", "semester_id" })
})
@Data
@NoArgsConstructor
@AllArgsConstructor
public class StudentAcademicRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @ManyToOne
    @JoinColumn(name = "semester_id", nullable = false)
    private Semester semester;

    @Column(precision = 4, scale = 2)
    private BigDecimal cgpa;

    @Column(precision = 4, scale = 2)
    private BigDecimal sgpa;

    private Integer totalCredits;

    private Integer earnedCredits;

    @Column(precision = 5, scale = 2)
    private BigDecimal attendancePercentage;

    @Column(columnDefinition = "TEXT")
    private String remarks;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
