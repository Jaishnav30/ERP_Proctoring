-- Insert default roles
INSERT INTO roles (name, description) VALUES
('ADMIN', 'System Administrator with full access'),
('FACULTY', 'Teaching staff member'),
('HOD', 'Head of Department'),
('EXAM_CELL', 'Examination cell member'),
('STUDENT', 'Student user');

-- Insert default certificate types
INSERT INTO certificate_types (name, code) VALUES
('Bonafide Certificate', 'BONAFIDE'),
('Transfer Certificate', 'TC'),
('Study Certificate', 'STUDY_CERT'),
('Character Certificate', 'CHAR_CERT');

-- Insert default examination types
INSERT INTO examination_types (name, code, weightage) VALUES
('Internal Assessment 1', 'IA1', 20),
('Internal Assessment 2', 'IA2', 20),
('Internal Assessment 3', 'IA3', 20),
('Semester End Examination', 'SEE', 40);

-- Insert default leave types
INSERT INTO leave_types (name, code, max_days_per_year) VALUES
('Casual Leave', 'CL', 12),
('Sick Leave', 'SL', 15),
('Earned Leave', 'EL', 30),
('Maternity Leave', 'ML', 180),
('Paternity Leave', 'PL', 15);

-- Insert system configuration
INSERT INTO system_config (config_key, config_value, description) VALUES
('institute_name', 'Your Institute Name', 'Name of the educational institution'),
('institute_code', 'INST001', 'Institution code'),
('academic_session_start_month', '7', 'Month when academic session starts (1-12)'),
('max_revaluation_requests', '2', 'Maximum number of revaluation requests per exam'),
('marks_entry_deadline_days', '7', 'Days after exam to submit marks'),
('student_portal_enabled', 'true', 'Enable/disable student portal access'),
('staff_portal_enabled', 'true', 'Enable/disable staff portal access');
