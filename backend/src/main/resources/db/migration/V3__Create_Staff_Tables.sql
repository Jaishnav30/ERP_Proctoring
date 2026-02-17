-- Staff table
CREATE TABLE staff (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    employee_code VARCHAR(50) NOT NULL UNIQUE,
    department_id BIGINT REFERENCES departments(id),
    designation VARCHAR(100) NOT NULL,
    staff_type VARCHAR(50) NOT NULL, -- TEACHING, NON_TEACHING, ADMINISTRATIVE
    date_of_joining DATE NOT NULL,
    date_of_birth DATE NOT NULL,
    gender VARCHAR(20) NOT NULL,
    blood_group VARCHAR(10),
    marital_status VARCHAR(20),
    
    -- Contact & Address
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    pincode VARCHAR(20),
    country VARCHAR(50) DEFAULT 'India',
    emergency_contact_name VARCHAR(100),
    emergency_contact_phone VARCHAR(20),
    emergency_contact_relation VARCHAR(50),
    
    -- Professional
    qualification VARCHAR(200),
    specialization VARCHAR(200),
    experience_years INTEGER DEFAULT 0,
    salary DECIMAL(12, 2),
    pan_number VARCHAR(20),
    aadhar_number VARCHAR(20),
    
    -- Employment
    employment_type VARCHAR(50) DEFAULT 'PERMANENT', -- PERMANENT, CONTRACT, TEMPORARY, VISITING
    status VARCHAR(50) DEFAULT 'ACTIVE', -- ACTIVE, ON_LEAVE, RESIGNED, RETIRED
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT unique_user_staff UNIQUE(user_id)
);

-- Staff Qualifications table
CREATE TABLE staff_qualifications (
    id BIGSERIAL PRIMARY KEY,
    staff_id BIGINT NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
    degree VARCHAR(100) NOT NULL,
    specialization VARCHAR(200),
    institution VARCHAR(200) NOT NULL,
    university VARCHAR(200),
    year_of_passing INTEGER,
    percentage DECIMAL(5, 2),
    grade VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Staff Experience table
CREATE TABLE staff_experience (
    id BIGSERIAL PRIMARY KEY,
    staff_id BIGINT NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
    organization VARCHAR(200) NOT NULL,
    designation VARCHAR(100) NOT NULL,
    from_date DATE NOT NULL,
    to_date DATE,
    duration_years DECIMAL(4, 2),
    responsibilities TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Staff Subjects (for teaching staff)
CREATE TABLE staff_subjects (
    id BIGSERIAL PRIMARY KEY,
    staff_id BIGINT NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
    subject_name VARCHAR(100) NOT NULL,
    subject_code VARCHAR(50),
    is_primary BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT unique_staff_subject UNIQUE(staff_id, subject_code)
);

-- Staff Attendance table
CREATE TABLE staff_attendance (
    id BIGSERIAL PRIMARY KEY,
    staff_id BIGINT NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    status VARCHAR(50) NOT NULL, -- PRESENT, ABSENT, HALF_DAY, ON_LEAVE, HOLIDAY
    check_in_time TIME,
    check_out_time TIME,
    working_hours DECIMAL(4, 2),
    remarks TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT unique_staff_attendance_date UNIQUE(staff_id, date)
);

-- Create indexes
CREATE INDEX idx_staff_user_id ON staff(user_id);
CREATE INDEX idx_staff_department_id ON staff(department_id);
CREATE INDEX idx_staff_employee_code ON staff(employee_code);
CREATE INDEX idx_staff_status ON staff(status);
CREATE INDEX idx_staff_qualifications_staff_id ON staff_qualifications(staff_id);
CREATE INDEX idx_staff_experience_staff_id ON staff_experience(staff_id);
CREATE INDEX idx_staff_subjects_staff_id ON staff_subjects(staff_id);
CREATE INDEX idx_staff_attendance_staff_id ON staff_attendance(staff_id);
CREATE INDEX idx_staff_attendance_date ON staff_attendance(date);
