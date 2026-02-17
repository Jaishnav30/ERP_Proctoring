package com.erp.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "staff_qualifications")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class StaffQualification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "staff_id", nullable = false)
    private Staff staff;

    @Column(nullable = false, length = 100)
    private String degree;

    @Column(length = 200)
    private String specialization;

    @Column(nullable = false, length = 200)
    private String institution;

    @Column(length = 200)
    private String university;

    @Column(name = "year_of_passing")
    private Integer yearOfPassing;

    @Column(precision = 5, scale = 2)
    private BigDecimal percentage;

    @Column(length = 20)
    private String grade;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
