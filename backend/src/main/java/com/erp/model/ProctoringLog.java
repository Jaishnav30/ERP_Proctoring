package com.erp.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "proctoring_logs")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProctoringLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "submission_id", nullable = false)
    private ExamSubmission submission;

    @Enumerated(EnumType.STRING)
    @Column(name = "event_type", nullable = false)
    private EventType eventType;

    @Column(columnDefinition = "TEXT")
    private String details;

    @Column(name = "camera_snapshot_path")
    private String cameraSnapshotPath;

    @Column(name = "severity")
    @Enumerated(EnumType.STRING)
    private Severity severity = Severity.LOW;

    @CreationTimestamp
    @Column(name = "logged_at", nullable = false)
    private LocalDateTime loggedAt;

    public enum EventType {
        EXAM_STARTED,
        EXAM_SUBMITTED,
        TAB_SWITCH,
        FULLSCREEN_EXIT,
        COPY_ATTEMPT,
        PASTE_ATTEMPT,
        FACE_NOT_DETECTED,
        MULTIPLE_FACES,
        CAMERA_BLOCKED,
        CAMERA_SNAPSHOT,
        SUSPICIOUS_ACTIVITY,
        NETWORK_ISSUE
    }

    public enum Severity {
        LOW,
        MEDIUM,
        HIGH,
        CRITICAL
    }
}
