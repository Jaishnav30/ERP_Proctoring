-- ===================================================================
-- CORRECTED Comprehensive Test Data for All ERP Tables
-- Run: PGPASSWORD=root123 psql -h localhost -U postgres -d erp_db -f complete-test-data-corrected.sql
-- ===================================================================

\echo '========================================='
\echo 'Loading Comprehensive Test Data...'
\echo '========================================='

-- 1. CERTIFICATE TYPES (NO description column, has code instead)
INSERT INTO certificate_types (name, code, is_active) VALUES
('Transfer Certificate', 'TC', true),
('Bonafide Certificate', 'BC', true),
('Character Certificate', 'CC', true),
('Course Completion', 'COURSE_COMP', true)
ON CONFLICT (code) DO NOTHING;

-- 2. LEAVE TYPES (NO description column, has code instead)
INSERT INTO leave_types (name, code, max_days_per_year, is_active) VALUES
('Casual Leave', 'CL', 12, true),
('Sick Leave', 'SL', 15, true),
('Earned Leave', 'EL', 30, true),
('Maternity Leave', 'ML', 180, true),
('Study Leave', 'STUDY', 365, true)
ON CONFLICT (code) DO NOTHING;

-- 3. SYSTEM CONFIG (NO is_active column)
INSERT INTO system_config (config_key, config_value, description) VALUES
('academic_session_start_month', '6', 'Month when academic session starts (June)'),
('attendance_percentage_required', '75', 'Minimum attendance percentage required'),
('max_subjects_per_semester', '8', 'Maximum subjects allowed per semester'),
('late_fee_per_day', '50', 'Late fee charged per day for fee payment')
ON CONFLICT (config_key) DO NOTHING;

-- 4. STAFF QUALIFICATIONS (degree NOT qualification_name)
INSERT INTO staff_qualifications (staff_id, degree, specialization, institution, university, year_of_passing, percentage)
SELECT s.id, 'Ph.D.', 'Computer Science', 'IIT Bombay', 'IIT Bombay', 2010, 85.0
FROM staff s WHERE s.employee_code = 'TEST-CSE-001'
ON CONFLICT DO NOTHING;

INSERT INTO staff_qualifications (staff_id, degree, specialization, institution, university, year_of_passing, percentage)
SELECT s.id, 'M.Tech', 'Computer Science', 'NIT Trichy', 'NIT Trichy', 2015, 82.0
FROM staff s WHERE s.employee_code = 'TEST-CSE-002'
ON CONFLICT DO NOTHING;

INSERT INTO staff_qualifications (staff_id, degree, specialization, institution, university, year_of_passing, percentage)
SELECT s.id, 'Ph.D.', 'Artificial Intelligence', 'IISC Bangalore', 'IISC Bangalore', 2012, 90.0
FROM staff s WHERE s.employee_code = 'TEST-CSE-003'
ON CONFLICT DO NOTHING;

-- 5. STAFF EMPLOYMENT HISTORY (NO department_id column in V1 schema)
INSERT INTO staff_employment_history (staff_id, organization, designation, from_date, to_date, responsibilities)
SELECT s.id, 'Tech Corp', 'Senior Engineer', '2005-06-01', '2010-05-31', 'Software development and team leadership'
FROM staff s WHERE s.employee_code = 'TEST-CSE-001'
ON CONFLICT DO NOTHING;

INSERT INTO staff_employment_history (staff_id, organization, designation, from_date, to_date, responsibilities)
SELECT s.id, 'TCS', 'Software Engineer', '2015-06-01', '2018-06-30', 'Full stack development'
FROM staff s WHERE s.employee_code = 'TEST-CSE-002'
ON CONFLICT DO NOTHING;

-- 6. STAFF SUBJECTS (V3 schema: subject_name and subject_code, NOT subject_id)
INSERT INTO staff_subjects (staff_id, subject_name, subject_code, is_primary)
SELECT s.id, 'Data Structures', 'CS101', true
FROM staff s WHERE s.employee_code = 'TEST-CSE-001'
ON CONFLICT (staff_id, subject_code) DO NOTHING;

INSERT INTO staff_subjects (staff_id, subject_name, subject_code, is_primary)
SELECT s.id, 'Database Management Systems', 'CS102', true
FROM staff s WHERE s.employee_code = 'TEST-CSE-002'
ON CONFLICT (staff_id, subject_code) DO NOTHING;

INSERT INTO staff_subjects (staff_id, subject_name, subject_code, is_primary)
SELECT s.id, 'Operating Systems', 'CS103', true
FROM staff s WHERE s.employee_code = 'TEST-CSE-003'
ON CONFLICT (staff_id, subject_code) DO NOTHING;

-- 7. STAFF ATTENDANCE (column is 'date' NOT 'attendance_date', status values differ)
INSERT INTO staff_attendance (staff_id, date, check_in_time, check_out_time, status, remarks)
SELECT s.id, CURRENT_DATE - 5, '09:00:00', '17:30:00', 'PRESENT', 'Regular day'
FROM staff s WHERE s.employee_code = 'TEST-CSE-001'
ON CONFLICT (staff_id, date) DO NOTHING;

INSERT INTO staff_attendance (staff_id, date, check_in_time, check_out_time, status, remarks)
SELECT s.id, CURRENT_DATE - 4, '09:15:00', '17:00:00', 'PRESENT', 'Meeting in morning'
FROM staff s WHERE s.employee_code = 'TEST-CSE-001'
ON CONFLICT (staff_id, date) DO NOTHING;

INSERT INTO staff_attendance (staff_id, date, check_in_time, check_out_time, status, remarks)
SELECT s.id, CURRENT_DATE - 3, NULL, NULL, 'LEAVE', 'Sick leave'
FROM staff s WHERE s.employee_code = 'TEST-CSE-001'
ON CONFLICT (staff_id, date) DO NOTHING;

-- 8. LEAVE REQUESTS (column is 'total_days' NOT 'number_of_days')
INSERT INTO leave_requests (staff_id, leave_type_id, from_date, to_date, total_days, reason, status)
SELECT s.id, lt.id, CURRENT_DATE - 3, CURRENT_DATE - 3, 1, 'Fever and body ache', 'APPROVED'
FROM staff s, leave_types lt
WHERE s.employee_code = 'TEST-CSE-001' AND lt.code = 'SL'
ON CONFLICT DO NOTHING;

INSERT INTO leave_requests (staff_id, leave_type_id, from_date, to_date, total_days, reason, status)
SELECT s.id, lt.id, CURRENT_DATE + 10, CURRENT_DATE + 12, 3, 'Family function', 'PENDING'
FROM staff s, leave_types lt
WHERE s.employee_code = 'TEST-CSE-002' AND lt.code = 'CL'
ON CONFLICT DO NOTHING;

-- 9. SUBJECT ASSIGNMENTS (staff-to-subject mapping, NO student_id!)
INSERT INTO subject_assignments (subject_id, staff_id, semester_id)
SELECT sub.id, s.id, sem.id
FROM subjects sub, staff s, semesters sem, academic_years ay
WHERE sub.code = 'CS101' 
  AND s.employee_code = 'TEST-CSE-001'
  AND sem.academic_year_id = ay.id
  AND ay.year = '2025-2026'
  AND sem.semester_number = 1
ON CONFLICT (subject_id, staff_id, semester_id) DO NOTHING;

INSERT INTO subject_assignments (subject_id, staff_id, semester_id)
SELECT sub.id, s.id, sem.id
FROM subjects sub, staff s, semesters sem, academic_years ay
WHERE sub.code = 'CS102' 
  AND s.employee_code = 'TEST-CSE-002'
  AND sem.academic_year_id = ay.id
  AND ay.year = '2025-2026'
  AND sem.semester_number = 2
ON CONFLICT (subject_id, staff_id, semester_id) DO NOTHING;

-- 10. STUDENT ACADEMIC RECORDS (semester_id NOT academic_year_id)
INSERT INTO student_academic_records (student_id, semester_id, sgpa, cgpa, total_credits, earned_credits)
SELECT st.id, sem.id, 8.5, 8.5, 24, 24
FROM students st, semesters sem, academic_years ay
WHERE st.roll_number = 'TEST-CSE-001'
  AND sem.academic_year_id = ay.id
  AND ay.year = '2025-2026'
  AND sem.semester_number = 1
ON CONFLICT (student_id, semester_id) DO NOTHING;

INSERT INTO student_academic_records (student_id, semester_id, sgpa, cgpa, total_credits, earned_credits)
SELECT st.id, sem.id, 7.8, 7.8, 24, 24
FROM students st, semesters sem, academic_years ay
WHERE st.roll_number = 'TEST-CSE-002'
  AND sem.academic_year_id = ay.id
  AND ay.year = '2025-2026'
  AND sem.semester_number = 1
ON CONFLICT (student_id, semester_id) DO NOTHING;

-- 11. STUDENT CERTIFICATES
INSERT INTO student_certificates (student_id, certificate_type_id, certificate_number, issue_date, purpose, issued_by, status)
SELECT st.id, ct.id, 'BC-2025-001', CURRENT_DATE - 30, 'Bank loan application', s.user_id, 'ISSUED'
FROM students st, certificate_types ct, staff s
WHERE st.roll_number = 'TEST-CSE-001'
  AND ct.code = 'BC'
  AND s.employee_code = 'TEST-CSE-001'
ON CONFLICT (certificate_number) DO NOTHING;

INSERT INTO student_certificates (student_id, certificate_type_id, certificate_number, issue_date, purpose, issued_by, status)
SELECT st.id, ct.id, 'BC-2025-002', CURRENT_DATE - 15, 'Passport application', s.user_id, 'ISSUED'
FROM students st, certificate_types ct, staff s
WHERE st.roll_number = 'TEST-CSE-002'
  AND ct.code = 'BC'
  AND s.employee_code = 'TEST-CSE-001'
ON CONFLICT (certificate_number) DO NOTHING;

-- 12. STUDENT HEALTH RECORDS (NO blood_group column - it's in students table)
INSERT INTO student_health_records (student_id, height, weight, medical_conditions, allergies, emergency_contact_name, emergency_contact_phone)
SELECT st.id, 175.5, 68.0, 'None', 'Dust allergy', 'Father - Ramesh Singh', '9876543230'
FROM students st WHERE st.roll_number = 'TEST-CSE-001'
ON CONFLICT (student_id) DO NOTHING;

INSERT INTO student_health_records (student_id, height, weight, medical_conditions, allergies, emergency_contact_name, emergency_contact_phone)
SELECT st.id, 165.0, 55.0, 'Asthma (mild)', 'Pollen', 'Mother - Sunita Gupta', '9876543235'
FROM students st WHERE st.roll_number = 'TEST-CSE-002'
ON CONFLICT (student_id) DO NOTHING;

INSERT INTO student_health_records (student_id, height, weight, medical_conditions, allergies, emergency_contact_name, emergency_contact_phone)
SELECT st.id, 180.0, 75.0, 'None', 'None', 'Father - Prakash Joshi', '9876543232'
FROM students st WHERE st.roll_number = 'TEST-CSE-003'
ON CONFLICT (student_id) DO NOTHING;

-- 13. EXAM SUBJECTS
INSERT INTO exam_subjects (examination_id, subject_id, faculty_id, max_marks, passing_marks, exam_date)
SELECT e.id, sub.id, s.id, 50, 20, CURRENT_DATE - 28
FROM examinations e, subjects sub, staff s
WHERE e.exam_code = 'MID-2025-2-CSE' AND sub.code = 'CS101' AND s.employee_code = 'TEST-CSE-001'
ON CONFLICT (examination_id, subject_id) DO NOTHING;

INSERT INTO exam_subjects (examination_id, subject_id, faculty_id, max_marks, passing_marks, exam_date)
SELECT e.id, sub.id, s.id, 50, 20, CURRENT_DATE - 26
FROM examinations e, subjects sub, staff s
WHERE e.exam_code = 'MID-2025-2-CSE' AND sub.code = 'CS102' AND s.employee_code = 'TEST-CSE-002'
ON CONFLICT (examination_id, subject_id) DO NOTHING;

-- 14. STUDENT MARKS (V4 schema - NO created_at, has entered_by/entered_at instead)
INSERT INTO student_marks (exam_subject_id, student_id, marks_obtained, is_absent, entered_by, entered_at)
SELECT es.id, st.id, 42, false, s.user_id, NOW()
FROM exam_subjects es, students st, staff s, examinations e, subjects sub
WHERE es.examination_id = e.id
  AND es.subject_id = sub.id
  AND e.exam_code = 'MID-2025-2-CSE'
  AND sub.code = 'CS101'
  AND st.roll_number = 'TEST-CSE-001'
  AND s.employee_code = 'TEST-CSE-001'
ON CONFLICT (exam_subject_id, student_id) DO NOTHING;

INSERT INTO student_marks (exam_subject_id, student_id, marks_obtained, is_absent, entered_by, entered_at)
SELECT es.id, st.id, 38, false, s.user_id, NOW()
FROM exam_subjects es, students st, staff s, examinations e, subjects sub
WHERE es.examination_id = e.id
  AND es.subject_id = sub.id
  AND e.exam_code = 'MID-2025-2-CSE'
  AND sub.code = 'CS101'
  AND st.roll_number = 'TEST-CSE-002'
  AND s.employee_code = 'TEST-CSE-001'
ON CONFLICT (exam_subject_id, student_id) DO NOTHING;

INSERT INTO student_marks (exam_subject_id, student_id, marks_obtained, is_absent, entered_by, entered_at)
SELECT es.id, st.id, 40, false, s.user_id, NOW()
FROM exam_subjects es, students st, staff s, examinations e, subjects sub
WHERE es.examination_id = e.id
  AND es.subject_id = sub.id
  AND e.exam_code = 'MID-2025-2-CSE'
  AND sub.code = 'CS102'
  AND st.roll_number = 'TEST-CSE-001'
  AND s.employee_code = 'TEST-CSE-002'
ON CONFLICT (exam_subject_id, student_id) DO NOTHING;

-- 15. MARKS APPROVAL (V4 schema - approval_level is number not text)
INSERT INTO marks_approval (exam_subject_id, approval_level, approver_id, status, comments, approved_at)
SELECT es.id, 'FACULTY', s.user_id, 'APPROVED', 'Marks verified and approved', CURRENT_DATE - 20
FROM exam_subjects es, staff s, examinations e, subjects sub
WHERE es.examination_id = e.id
  AND es.subject_id = sub.id
  AND e.exam_code = 'MID-2025-2-CSE'
  AND sub.code = 'CS101'
  AND s.employee_code = 'TEST-CSE-001'
ON CONFLICT (exam_subject_id, approval_level) DO NOTHING;

-- 16. REVALUATION REQUESTS (V4 schema: student_mark_id NOT student_marks_id)
INSERT INTO revaluation_requests (student_mark_id, student_id, reason, status, request_date)
SELECT sm.id, sm.student_id, 'Request for revaluation of answer sheet', 'PENDING', CURRENT_DATE - 10
FROM student_marks sm, exam_subjects es, examinations e, subjects sub, students st
WHERE sm.exam_subject_id = es.id
  AND es.examination_id = e.id
  AND es.subject_id = sub.id
  AND sm.student_id = st.id
  AND e.exam_code = 'MID-2025-2-CSE'
  AND sub.code = 'CS102'
  AND st.roll_number = 'TEST-CSE-002'
ON CONFLICT DO NOTHING;

\echo '========================================='
\echo 'Test Data Summary:'
\echo '========================================='

SELECT 'Certificate Types' as entity, COUNT(*) as count FROM certificate_types
UNION ALL SELECT 'Leave Types', COUNT(*) FROM leave_types
UNION ALL SELECT 'System Config', COUNT(*) FROM system_config
UNION ALL SELECT 'Staff Qualifications', COUNT(*) FROM staff_qualifications
UNION ALL SELECT 'Staff Employment History', COUNT(*) FROM staff_employment_history
UNION ALL SELECT 'Staff Subjects', COUNT(*) FROM staff_subjects
UNION ALL SELECT 'Staff Attendance', COUNT(*) FROM staff_attendance
UNION ALL SELECT 'Leave Requests', COUNT(*) FROM leave_requests
UNION ALL SELECT 'Subject Assignments', COUNT(*) FROM subject_assignments
UNION ALL SELECT 'Student Academic Records', COUNT(*) FROM student_academic_records
UNION ALL SELECT 'Student Certificates', COUNT(*) FROM student_certificates
UNION ALL SELECT 'Student Health Records', COUNT(*) FROM student_health_records
UNION ALL SELECT 'Exam Subjects', COUNT(*) FROM exam_subjects
UNION ALL SELECT 'Student Marks', COUNT(*) FROM student_marks
UNION ALL SELECT 'Marks Approval', COUNT(*) FROM marks_approval
UNION ALL SELECT 'Revaluation Requests', COUNT(*) FROM revaluation_requests;

\echo ''
\echo 'Complete test data loaded successfully!'
