-- Create online exam assignment and proctoring tables
CREATE TABLE exam_assignments (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    subject_id BIGINT NOT NULL REFERENCES subjects(id),
    semester_id BIGINT NOT NULL REFERENCES semesters(id),
    created_by_staff_id BIGINT NOT NULL REFERENCES staff(id),
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP NOT NULL,
    duration_minutes INTEGER NOT NULL,
    total_marks INTEGER NOT NULL,
    passing_marks INTEGER NOT NULL,
    camera_required BOOLEAN NOT NULL DEFAULT TRUE,
    full_screen_required BOOLEAN NOT NULL DEFAULT TRUE,
    tab_switch_allowed BOOLEAN NOT NULL DEFAULT FALSE,
    max_tab_switches INTEGER DEFAULT 0,
    copy_paste_allowed BOOLEAN NOT NULL DEFAULT FALSE,
    snapshot_interval_seconds INTEGER DEFAULT 30,
    is_published BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE exam_questions (
    id BIGSERIAL PRIMARY KEY,
    exam_assignment_id BIGINT NOT NULL REFERENCES exam_assignments(id) ON DELETE CASCADE,
    question_number INTEGER NOT NULL,
    question_text TEXT NOT NULL,
    question_type VARCHAR(20) NOT NULL CHECK (question_type IN ('MCQ', 'SHORT_ANSWER', 'LONG_ANSWER', 'TRUE_FALSE', 'FILL_BLANK')),
    options TEXT,
    correct_answer TEXT,
    marks INTEGER NOT NULL,
    UNIQUE (exam_assignment_id, question_number)
);

CREATE TABLE exam_submissions (
    id BIGSERIAL PRIMARY KEY,
    exam_assignment_id BIGINT NOT NULL REFERENCES exam_assignments(id),
    student_id BIGINT NOT NULL REFERENCES students(id),
    started_at TIMESTAMP NOT NULL,
    submitted_at TIMESTAMP,
    status VARCHAR(20) NOT NULL DEFAULT 'IN_PROGRESS' CHECK (status IN ('NOT_STARTED', 'IN_PROGRESS', 'SUBMITTED', 'AUTO_SUBMITTED', 'EVALUATED', 'FLAGGED')),
    obtained_marks INTEGER,
    feedback TEXT,
    tab_switch_count INTEGER DEFAULT 0,
    copy_paste_count INTEGER DEFAULT 0,
    fullscreen_exit_count INTEGER DEFAULT 0,
    face_not_detected_count INTEGER DEFAULT 0,
    multiple_faces_count INTEGER DEFAULT 0,
    is_flagged BOOLEAN NOT NULL DEFAULT FALSE,
    flag_reason TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (exam_assignment_id, student_id)
);

CREATE TABLE exam_answers (
    id BIGSERIAL PRIMARY KEY,
    submission_id BIGINT NOT NULL REFERENCES exam_submissions(id) ON DELETE CASCADE,
    question_id BIGINT NOT NULL REFERENCES exam_questions(id),
    answer_text TEXT,
    marks_obtained INTEGER,
    is_correct BOOLEAN,
    staff_feedback TEXT,
    answered_at TIMESTAMP,
    UNIQUE (submission_id, question_id)
);

CREATE TABLE proctoring_logs (
    id BIGSERIAL PRIMARY KEY,
    submission_id BIGINT NOT NULL REFERENCES exam_submissions(id) ON DELETE CASCADE,
    event_type VARCHAR(30) NOT NULL CHECK (event_type IN ('EXAM_STARTED', 'EXAM_SUBMITTED', 'TAB_SWITCH', 'FULLSCREEN_EXIT', 'COPY_ATTEMPT', 'PASTE_ATTEMPT', 'FACE_NOT_DETECTED', 'MULTIPLE_FACES', 'CAMERA_BLOCKED', 'CAMERA_SNAPSHOT', 'SUSPICIOUS_ACTIVITY', 'NETWORK_ISSUE')),
    details TEXT,
    camera_snapshot_path VARCHAR(500),
    severity VARCHAR(10) NOT NULL DEFAULT 'LOW' CHECK (severity IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    logged_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_exam_assignments_semester ON exam_assignments(semester_id);
CREATE INDEX idx_exam_assignments_subject ON exam_assignments(subject_id);
CREATE INDEX idx_exam_assignments_staff ON exam_assignments(created_by_staff_id);
CREATE INDEX idx_exam_assignments_published ON exam_assignments(is_published, is_active);
CREATE INDEX idx_exam_submissions_student ON exam_submissions(student_id);
CREATE INDEX idx_exam_submissions_status ON exam_submissions(status);
CREATE INDEX idx_exam_submissions_flagged ON exam_submissions(is_flagged);
CREATE INDEX idx_proctoring_logs_submission ON proctoring_logs(submission_id);
CREATE INDEX idx_proctoring_logs_event ON proctoring_logs(event_type);
