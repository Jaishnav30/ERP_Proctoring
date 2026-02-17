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
@Table(name = "exam_submissions")
@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
public class ExamSubmission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "exam_assignment_id", nullable = false)
    @JsonIgnore // Don't serialize assignment in submission, avoid circular reference
    private ExamAssignment examAssignment;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    @JsonIgnore // Don't serialize student in submission
    private Student student;

    @Column(name = "started_at", nullable = false)
    private LocalDateTime startedAt;

    @Column(name = "submitted_at")
    private LocalDateTime submittedAt;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SubmissionStatus status = SubmissionStatus.IN_PROGRESS;

    @Column(name = "obtained_marks")
    private Integer obtainedMarks;

    @Column(columnDefinition = "TEXT")
    private String feedback;

    // Proctoring violations
    @Column(name = "tab_switch_count")
    private Integer tabSwitchCount = 0;

    @Column(name = "copy_paste_count")
    private Integer copyPasteCount = 0;

    @Column(name = "fullscreen_exit_count")
    private Integer fullscreenExitCount = 0;

    @Column(name = "face_not_detected_count")
    private Integer faceNotDetectedCount = 0;

    @Column(name = "multiple_faces_count")
    private Integer multipleFacesCount = 0;

    @Column(name = "is_flagged", nullable = false)
    private Boolean isFlagged = false;

    @Column(name = "flag_reason", columnDefinition = "TEXT")
    private String flagReason;

    @OneToMany(mappedBy = "submission", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnore // Don't serialize answers in submission list
    private List<ExamAnswer> answers = new ArrayList<>();

    @OneToMany(mappedBy = "submission", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnore // Don't serialize logs in submission list
    private List<ProctoringLog> proctoringLogs = new ArrayList<>();

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    public enum SubmissionStatus {
        NOT_STARTED,
        IN_PROGRESS,
        SUBMITTED,
        AUTO_SUBMITTED, // Time expired
        EVALUATED,
        FLAGGED
    }
}
