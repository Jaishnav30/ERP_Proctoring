-- ===================================================================
-- CORRECTED Simple Test Data - Core Entities Only
-- Run: PGPASSWORD=root123 psql -h localhost -U postgres -d erp_db -f test-data-corrected.sql
-- ===================================================================

\echo 'Loading basic test data...'

-- 0. DEPARTMENTS (Create if not exists)
INSERT INTO departments (code, name, description, is_active) VALUES
('CSE', 'Computer Science and Engineering', 'Department of Computer Science', true),
('ECE', 'Electronics and Communication', 'Department of Electronics', true),
('MECH', 'Mechanical Engineering', 'Department of Mechanical Engineering', true)
ON CONFLICT (code) DO NOTHING;

-- 1. USERS (Password: password123)
INSERT INTO users (username, password, email, first_name, last_name, phone, is_active, is_locked, created_at, updated_at) VALUES
('faculty1', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhCu', 'faculty1@erp.edu', 'Rajesh', 'Kumar', '9876543210', true, false, NOW(), NOW()),
('faculty2', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhCu', 'faculty2@erp.edu', 'Priya', 'Sharma', '9876543211', true, false, NOW(), NOW()),
('hod_cse', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhCu', 'hod.cse@erp.edu', 'Suresh', 'Reddy', '9876543213', true, false, NOW(), NOW()),
('student1', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhCu', 'student1@erp.edu', 'Arjun', 'Singh', '9876543220', true, false, NOW(), NOW()),
('student2', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhCu', 'student2@erp.edu', 'Sneha', 'Gupta', '9876543221', true, false, NOW(), NOW()),
('student3', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhCu', 'student3@erp.edu', 'Vikram', 'Joshi', '9876543222', true, false, NOW(), NOW())
ON CONFLICT (username) DO NOTHING;

-- 2. USER ROLES
INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id
FROM users u, roles r
WHERE u.username IN ('faculty1', 'faculty2', 'hod_cse') AND r.name = 'ROLE_FACULTY'
  AND NOT EXISTS (SELECT 1 FROM user_roles WHERE user_id = u.id AND role_id = r.id);

INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id
FROM users u, roles r
WHERE u.username IN ('student1', 'student2', 'student3') AND r.name = 'ROLE_STUDENT'
  AND NOT EXISTS (SELECT 1 FROM user_roles WHERE user_id = u.id AND role_id = r.id);

-- 3. ACADEMIC YEARS
INSERT INTO academic_years (year, start_date, end_date, is_current) VALUES
('2024-2025', '2024-06-01', '2025-05-31', false),
('2025-2026', '2025-06-01', '2026-05-31', true)
ON CONFLICT (year) DO NOTHING;

-- 4. SEMESTERS
INSERT INTO semesters (academic_year_id, name, semester_number, start_date, end_date, is_current)
SELECT ay.id, 'Semester 1', 1, '2025-06-01', '2025-11-30', false
FROM academic_years ay WHERE ay.year = '2025-2026'
ON CONFLICT (academic_year_id, semester_number) DO NOTHING;

INSERT INTO semesters (academic_year_id, name, semester_number, start_date, end_date, is_current)
SELECT ay.id, 'Semester 2', 2, '2025-12-01', '2026-05-31', true
FROM academic_years ay WHERE ay.year = '2025-2026'
ON CONFLICT (academic_year_id, semester_number) DO NOTHING;

-- 5. STAFF (V3 schema: employee_code, not employee_id)
INSERT INTO staff (employee_code, user_id, department_id, designation, staff_type, date_of_joining, date_of_birth, gender, qualification, employment_type, status)
SELECT 'TEST-CSE-001', u.id, d.id, 'Professor & HOD', 'TEACHING', '2015-06-01', '1975-03-15', 'MALE', 'Ph.D. Computer Science', 'PERMANENT', 'ACTIVE'
FROM users u, departments d
WHERE u.username = 'hod_cse' AND d.code = 'CSE'
ON CONFLICT (employee_code) DO NOTHING;

INSERT INTO staff (employee_code, user_id, department_id, designation, staff_type, date_of_joining, date_of_birth, gender, qualification, employment_type, status)
SELECT 'TEST-CSE-002', u.id, d.id, 'Assistant Professor', 'TEACHING', '2018-07-01', '1985-06-20', 'MALE', 'M.Tech Computer Science', 'PERMANENT', 'ACTIVE'
FROM users u, departments d
WHERE u.username = 'faculty1' AND d.code = 'CSE'
ON CONFLICT (employee_code) DO NOTHING;

INSERT INTO staff (employee_code, user_id, department_id, designation, staff_type, date_of_joining, date_of_birth, gender, qualification, employment_type, status)
SELECT 'TEST-CSE-003', u.id, d.id, 'Associate Professor', 'TEACHING', '2016-08-01', '1980-09-10', 'FEMALE', 'Ph.D. Computer Science', 'PERMANENT', 'ACTIVE'
FROM users u, departments d
WHERE u.username = 'faculty2' AND d.code = 'CSE'
ON CONFLICT (employee_code) DO NOTHING;

-- 6. STUDENTS (NO academic_year_id column!)
INSERT INTO students (roll_number, admission_number, user_id, department_id, admission_date, date_of_birth, gender, blood_group, current_semester, guardian_name, guardian_phone, status)
SELECT 'TEST-CSE-001', 'ADM-2025-001', u.id, d.id, '2025-06-15', '2005-03-15', 'MALE', 'O+', 2, 'Mr. Ramesh Singh', '9876543230', 'ACTIVE'
FROM users u, departments d
WHERE u.username = 'student1' AND d.code = 'CSE'
ON CONFLICT (roll_number) DO NOTHING;

INSERT INTO students (roll_number, admission_number, user_id, department_id, admission_date, date_of_birth, gender, blood_group, current_semester, guardian_name, guardian_phone, status)
SELECT 'TEST-CSE-002', 'ADM-2025-002', u.id, d.id, '2025-06-15', '2005-07-22', 'FEMALE', 'A+', 2, 'Mr. Sunil Gupta', '9876543231', 'ACTIVE'
FROM users u, departments d
WHERE u.username = 'student2' AND d.code = 'CSE'
ON CONFLICT (roll_number) DO NOTHING;

INSERT INTO students (roll_number, admission_number, user_id, department_id, admission_date, date_of_birth, gender, blood_group, current_semester, guardian_name, guardian_phone, status)
SELECT 'TEST-CSE-003', 'ADM-2025-003', u.id, d.id, '2025-06-15', '2005-11-08', 'MALE', 'B+', 2, 'Mr. Prakash Joshi', '9876543232', 'ACTIVE'
FROM users u, departments d
WHERE u.username = 'student3' AND d.code = 'CSE'
ON CONFLICT (roll_number) DO NOTHING;

-- 7. SUBJECTS (V4 schema - NO academic_year_id, use semester_number)
INSERT INTO subjects (code, name, description, department_id, credits, semester_number, subject_type, is_elective, is_active) VALUES
('CS101', 'Data Structures', 'Fundamental data structures and algorithms', (SELECT id FROM departments WHERE code = 'CSE'), 4, 1, 'THEORY', false, true),
('CS102', 'Database Management Systems', 'Relational databases and SQL', (SELECT id FROM departments WHERE code = 'CSE'), 4, 2, 'THEORY', false, true),
('CS103', 'Operating Systems', 'Process management and scheduling', (SELECT id FROM departments WHERE code = 'CSE'), 4, 2, 'THEORY', false, true)
ON CONFLICT (code) DO NOTHING;

-- 8. EXAMINATIONS
INSERT INTO examinations (exam_type_id, academic_year_id, semester_id, department_id, exam_name, exam_code, start_date, end_date, max_marks, passing_marks, status, is_frozen, is_result_published)
SELECT et.id, ay.id, s.id, d.id, 'Mid-Term Exam - Sem 2', 'MID-2025-2-CSE', CURRENT_DATE - 30, CURRENT_DATE - 25, 50, 20, 'COMPLETED', false, false
FROM exam_types et, academic_years ay, semesters s, departments d
WHERE et.code = 'MID' AND ay.year = '2025-2026' AND s.academic_year_id = ay.id AND s.semester_number = 2 AND d.code = 'CSE'
ON CONFLICT (exam_code) DO NOTHING;

INSERT INTO examinations (exam_type_id, academic_year_id, semester_id, department_id, exam_name, exam_code, start_date, end_date, max_marks, passing_marks, status, is_frozen, is_result_published)
SELECT et.id, ay.id, s.id, d.id, 'End-Term Exam - Sem 2', 'END-2025-2-CSE', CURRENT_DATE + 2, CURRENT_DATE + 9, 100, 40, 'SCHEDULED', false, false
FROM exam_types et, academic_years ay, semesters s, departments d
WHERE et.code = 'END' AND ay.year = '2025-2026' AND s.academic_year_id = ay.id AND s.semester_number = 2 AND d.code = 'CSE'
ON CONFLICT (exam_code) DO NOTHING;

\echo 'Test data loaded!'

SELECT 'Users' as table_name, COUNT(*) as count FROM users WHERE username LIKE 'student%' OR username LIKE 'faculty%' OR username LIKE 'hod%'
UNION ALL SELECT 'Staff', COUNT(*) FROM staff WHERE employee_code LIKE 'TEST%'
UNION ALL SELECT 'Students', COUNT(*) FROM students WHERE roll_number LIKE 'TEST%'
UNION ALL SELECT 'Subjects', COUNT(*) FROM subjects WHERE code LIKE 'CS%'
UNION ALL SELECT 'Examinations', COUNT(*) FROM examinations WHERE exam_code LIKE '%2025%';
