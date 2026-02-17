-- Exam Types table
CREATE TABLE IF NOT EXISTS exam_types (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    code VARCHAR(50) NOT NULL UNIQUE,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Subjects table
CREATE TABLE IF NOT EXISTS subjects (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    code VARCHAR(50) NOT NULL UNIQUE,
    description TEXT,
    department_id BIGINT REFERENCES departments(id),
    credits INTEGER,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add semester column if it doesn't exist (for backward compatibility)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='subjects' AND column_name='semester') THEN
        ALTER TABLE subjects ADD COLUMN semester VARCHAR(20);
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_subjects_department ON subjects(department_id);
CREATE INDEX IF NOT EXISTS idx_subjects_semester ON subjects(semester);

-- Insert default exam types (ignore if already exist)
INSERT INTO exam_types (name, code, description) VALUES
('Mid-Term Examination', 'MID', 'Mid-semester examination'),
('End-Term Examination', 'END', 'End-semester examination'),
('Internal Assessment', 'IA', 'Internal assessment examination'),
('Practical Examination', 'PRAC', 'Practical/Lab examination'),
('Supplementary Examination', 'SUPP', 'Supplementary examination')
ON CONFLICT (code) DO NOTHING;

-- Examinations table
CREATE TABLE IF NOT EXISTS examinations (
    id BIGSERIAL PRIMARY KEY,
    exam_type_id BIGINT NOT NULL REFERENCES exam_types(id),
    academic_year_id BIGINT NOT NULL REFERENCES academic_years(id),
    semester_id BIGINT NOT NULL REFERENCES semesters(id),
    department_id BIGINT REFERENCES departments(id),
    exam_name VARCHAR(200) NOT NULL,
    exam_code VARCHAR(50) UNIQUE,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    max_marks INTEGER NOT NULL DEFAULT 100,
    passing_marks INTEGER NOT NULL DEFAULT 40,
    status VARCHAR(50) DEFAULT 'SCHEDULED', -- SCHEDULED, ONGOING, COMPLETED, CANCELLED
    is_result_published BOOLEAN DEFAULT FALSE,
    result_published_date TIMESTAMP,
    is_frozen BOOLEAN DEFAULT FALSE,
    frozen_by BIGINT REFERENCES users(id),
    frozen_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_examinations_exam_type ON examinations(exam_type_id);
CREATE INDEX IF NOT EXISTS idx_examinations_academic_year ON examinations(academic_year_id);
CREATE INDEX IF NOT EXISTS idx_examinations_semester ON examinations(semester_id);
CREATE INDEX IF NOT EXISTS idx_examinations_department ON examinations(department_id);
CREATE INDEX IF NOT EXISTS idx_examinations_status ON examinations(status);

-- Exam Subjects table
CREATE TABLE IF NOT EXISTS exam_subjects (
    id BIGSERIAL PRIMARY KEY,
    examination_id BIGINT NOT NULL REFERENCES examinations(id) ON DELETE CASCADE,
    subject_id BIGINT NOT NULL REFERENCES subjects(id),
    faculty_id BIGINT REFERENCES staff(id), -- Faculty assigned for this subject
    max_marks INTEGER NOT NULL DEFAULT 100,
    passing_marks INTEGER NOT NULL DEFAULT 40,
    exam_date DATE,
    exam_time TIME,
    duration_minutes INTEGER,
    is_marks_entry_completed BOOLEAN DEFAULT FALSE,
    marks_entry_completed_date TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_exam_subject UNIQUE(examination_id, subject_id)
);

CREATE INDEX IF NOT EXISTS idx_exam_subjects_examination ON exam_subjects(examination_id);
CREATE INDEX IF NOT EXISTS idx_exam_subjects_subject ON exam_subjects(subject_id);
CREATE INDEX IF NOT EXISTS idx_exam_subjects_faculty ON exam_subjects(faculty_id);

-- Student Marks table
CREATE TABLE IF NOT EXISTS student_marks (
    id BIGSERIAL PRIMARY KEY,
    exam_subject_id BIGINT NOT NULL REFERENCES exam_subjects(id) ON DELETE CASCADE,
    student_id BIGINT NOT NULL REFERENCES students(id),
    marks_obtained DECIMAL(5, 2),
    is_absent BOOLEAN DEFAULT FALSE,
    grade VARCHAR(5),
    remarks TEXT,
    entered_by BIGINT NOT NULL REFERENCES users(id), -- Faculty who entered marks
    entered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_student_exam_subject UNIQUE(exam_subject_id, student_id)
);

CREATE INDEX IF NOT EXISTS idx_student_marks_exam_subject ON student_marks(exam_subject_id);
CREATE INDEX IF NOT EXISTS idx_student_marks_student ON student_marks(student_id);
CREATE INDEX IF NOT EXISTS idx_student_marks_entered_by ON student_marks(entered_by);

-- Marks Approval Workflow table
CREATE TABLE IF NOT EXISTS marks_approval (
    id BIGSERIAL PRIMARY KEY,
    exam_subject_id BIGINT NOT NULL REFERENCES exam_subjects(id) ON DELETE CASCADE,
    approval_level VARCHAR(50) NOT NULL, -- FACULTY, HOD, EXAM_CELL
    approver_id BIGINT NOT NULL REFERENCES users(id),
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING', -- PENDING, APPROVED, REJECTED
    comments TEXT,
    approved_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_exam_subject_approval_level UNIQUE(exam_subject_id, approval_level)
);

CREATE INDEX IF NOT EXISTS idx_marks_approval_exam_subject ON marks_approval(exam_subject_id);
CREATE INDEX IF NOT EXISTS idx_marks_approval_approver ON marks_approval(approver_id);
CREATE INDEX IF NOT EXISTS idx_marks_approval_status ON marks_approval(status);

-- Revaluation Requests table
CREATE TABLE IF NOT EXISTS revaluation_requests (
    id BIGSERIAL PRIMARY KEY,
    student_mark_id BIGINT NOT NULL REFERENCES student_marks(id) ON DELETE CASCADE,
    student_id BIGINT NOT NULL REFERENCES students(id),
    request_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    reason TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'PENDING', -- PENDING, APPROVED, REJECTED, COMPLETED
    reviewed_by BIGINT REFERENCES users(id),
    reviewed_at TIMESTAMP,
    review_comments TEXT,
    original_marks DECIMAL(5, 2),
    revised_marks DECIMAL(5, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_revaluation_requests_student_mark ON revaluation_requests(student_mark_id);
CREATE INDEX IF NOT EXISTS idx_revaluation_requests_student ON revaluation_requests(student_id);
CREATE INDEX IF NOT EXISTS idx_revaluation_requests_status ON revaluation_requests(status);

-- Grade Configuration table
CREATE TABLE IF NOT EXISTS grade_config (
    id BIGSERIAL PRIMARY KEY,
    department_id BIGINT REFERENCES departments(id),
    grade VARCHAR(5) NOT NULL,
    min_percentage DECIMAL(5, 2) NOT NULL,
    max_percentage DECIMAL(5, 2) NOT NULL,
    grade_point DECIMAL(4, 2) NOT NULL,
    description VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT check_percentage_range CHECK (min_percentage >= 0 AND max_percentage <= 100 AND min_percentage < max_percentage)
);

CREATE INDEX IF NOT EXISTS idx_grade_config_department ON grade_config(department_id);
CREATE INDEX IF NOT EXISTS idx_grade_config_active ON grade_config(is_active);

-- Insert default grade configuration (ignore if already exist)
INSERT INTO grade_config (grade, min_percentage, max_percentage, grade_point, description) VALUES
('O', 90, 100, 10.0, 'Outstanding'),
('A+', 80, 89.99, 9.0, 'Excellent'),
('A', 70, 79.99, 8.0, 'Very Good'),
('B+', 60, 69.99, 7.0, 'Good'),
('B', 55, 59.99, 6.0, 'Above Average'),
('C', 50, 54.99, 5.0, 'Average'),
('P', 40, 49.99, 4.0, 'Pass'),
('F', 0, 39.99, 0.0, 'Fail')
ON CONFLICT DO NOTHING;
