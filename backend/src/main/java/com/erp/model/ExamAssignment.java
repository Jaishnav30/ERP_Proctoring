package com.erp.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "exam_assignments")
@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
public class ExamAssignment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "subject_id", nullable = false)
    @JsonIgnoreProperties({ "hibernateLazyInitializer", "handler", "department", "academicYear" })
    private Subject subject;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "semester_id", nullable = false)
    @JsonIgnoreProperties({ "hibernateLazyInitializer", "handler", "academicYear" })
    private Semester semester;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "created_by_staff_id", nullable = false)
    @JsonIgnoreProperties({ "hibernateLazyInitializer", "handler", "user", "department" })
    private Staff createdBy;

    @Column(name = "start_time", nullable = false)
    private LocalDateTime startTime;

    @Column(name = "end_time", nullable = false)
    private LocalDateTime endTime;

    @Column(name = "duration_minutes", nullable = false)
    private Integer durationMinutes;

    @Column(name = "total_marks", nullable = false)
    private Integer totalMarks;

    @Column(name = "passing_marks", nullable = false)
    private Integer passingMarks;

    // Proctoring settings
    @Column(name = "camera_required", nullable = false)
    private Boolean cameraRequired = true;

    @Column(name = "full_screen_required", nullable = false)
    private Boolean fullScreenRequired = true;

    @Column(name = "tab_switch_allowed", nullable = false)
    private Boolean tabSwitchAllowed = false;

    @Column(name = "max_tab_switches")
    private Integer maxTabSwitches = 0;

    @Column(name = "copy_paste_allowed", nullable = false)
    private Boolean copyPasteAllowed = false;

    @Column(name = "snapshot_interval_seconds")
    private Integer snapshotIntervalSeconds = 30;

    @Column(name = "is_published", nullable = false)
    private Boolean isPublished = false;

    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true;

    @OneToMany(mappedBy = "examAssignment", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnore // Don't serialize questions in list view, students get them when starting exam
    private List<ExamQuestion> questions = new ArrayList<>();

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
}
