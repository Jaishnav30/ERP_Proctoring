package com.erp.service;

import com.erp.dto.StudentRequest;
import com.erp.dto.StudentResponse;
import com.erp.exception.ResourceNotFoundException;
import com.erp.model.Department;
import com.erp.model.Role;
import com.erp.model.Student;
import com.erp.model.User;
import com.erp.repository.DepartmentRepository;
import com.erp.repository.RoleRepository;
import com.erp.repository.StudentRepository;
import com.erp.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StudentService {

    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public List<StudentResponse> getAllStudents() {
        return studentRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<StudentResponse> getStudentsByDepartment(Long departmentId) {
        return studentRepository.findByDepartmentId(departmentId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<StudentResponse> getStudentsByStatus(String status) {
        Student.StudentStatus studentStatus = Student.StudentStatus.valueOf(status);
        return studentRepository.findByStatus(studentStatus).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public StudentResponse getStudentById(Long id) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Student not found with id: " + id));
        return mapToResponse(student);
    }

    @Transactional(readOnly = true)
    public StudentResponse getStudentByRollNumber(String rollNumber) {
        Student student = studentRepository.findByRollNumber(rollNumber)
                .orElseThrow(() -> new RuntimeException("Student not found with roll number: " + rollNumber));
        return mapToResponse(student);
    }

    @Transactional(readOnly = true)
    public StudentResponse getMyProfile() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String username = authentication.getName();

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Student student = studentRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Student profile not found for user: " + username + ". " +
                                "Please contact the administrator to create your student profile."));

        return mapToResponse(student);
    }

    @Transactional
    public StudentResponse createStudent(StudentRequest request) {
        // Check if username or email already exists
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Username already exists");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists");
        }
        if (studentRepository.existsByRollNumber(request.getRollNumber())) {
            throw new RuntimeException("Roll number already exists");
        }
        if (studentRepository.existsByAdmissionNumber(request.getAdmissionNumber())) {
            throw new RuntimeException("Admission number already exists");
        }

        // Create user account
        User user = new User();
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setPhone(request.getPhone());
        user.setIsActive(true);
        user.setIsLocked(false);

        Role studentRole = roleRepository.findByName("STUDENT")
                .orElseThrow(() -> new RuntimeException("STUDENT role not found"));
        Set<Role> roles = new HashSet<>();
        roles.add(studentRole);
        user.setRoles(roles);

        User savedUser = userRepository.save(user);

        // Create student profile
        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new RuntimeException("Department not found"));

        Student student = new Student();
        student.setUser(savedUser);
        student.setRollNumber(request.getRollNumber());
        student.setAdmissionNumber(request.getAdmissionNumber());
        student.setDepartment(department);
        student.setAdmissionDate(request.getAdmissionDate());
        student.setDateOfBirth(request.getDateOfBirth());
        student.setGender(Student.Gender.valueOf(request.getGender()));
        student.setBloodGroup(request.getBloodGroup());
        student.setAddress(request.getAddress());
        student.setCity(request.getCity());
        student.setState(request.getState());
        student.setPincode(request.getPincode());
        student.setCountry(request.getCountry());
        student.setGuardianName(request.getGuardianName());
        student.setGuardianPhone(request.getGuardianPhone());
        student.setGuardianEmail(request.getGuardianEmail());
        student.setCurrentSemester(request.getCurrentSemester());
        student.setStatus(Student.StudentStatus.valueOf(request.getStatus()));

        Student savedStudent = studentRepository.save(student);
        return mapToResponse(savedStudent);
    }

    @Transactional
    public StudentResponse updateStudent(Long id, StudentRequest request) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Student not found with id: " + id));

        // Update user details
        User user = student.getUser();
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setPhone(request.getPhone());
        user.setEmail(request.getEmail());
        userRepository.save(user);

        // Update student details
        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new RuntimeException("Department not found"));

        student.setDepartment(department);
        student.setDateOfBirth(request.getDateOfBirth());
        student.setGender(Student.Gender.valueOf(request.getGender()));
        student.setBloodGroup(request.getBloodGroup());
        student.setAddress(request.getAddress());
        student.setCity(request.getCity());
        student.setState(request.getState());
        student.setPincode(request.getPincode());
        student.setCountry(request.getCountry());
        student.setGuardianName(request.getGuardianName());
        student.setGuardianPhone(request.getGuardianPhone());
        student.setGuardianEmail(request.getGuardianEmail());
        student.setCurrentSemester(request.getCurrentSemester());
        student.setStatus(Student.StudentStatus.valueOf(request.getStatus()));

        Student updatedStudent = studentRepository.save(student);
        return mapToResponse(updatedStudent);
    }

    @Transactional
    public void deleteStudent(Long id) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Student not found with id: " + id));
        studentRepository.delete(student);
    }

    private StudentResponse mapToResponse(Student student) {
        StudentResponse response = new StudentResponse();
        response.setId(student.getId());
        response.setRollNumber(student.getRollNumber());
        response.setAdmissionNumber(student.getAdmissionNumber());
        response.setAdmissionDate(student.getAdmissionDate());
        response.setDateOfBirth(student.getDateOfBirth());
        response.setGender(student.getGender().name());
        response.setBloodGroup(student.getBloodGroup());
        response.setAddress(student.getAddress());
        response.setCity(student.getCity());
        response.setState(student.getState());
        response.setPincode(student.getPincode());
        response.setCountry(student.getCountry());
        response.setGuardianName(student.getGuardianName());
        response.setGuardianPhone(student.getGuardianPhone());
        response.setGuardianEmail(student.getGuardianEmail());
        response.setCurrentSemester(student.getCurrentSemester());
        response.setStatus(student.getStatus().name());
        response.setCreatedAt(student.getCreatedAt());
        response.setUpdatedAt(student.getUpdatedAt());

        StudentResponse.UserInfo userInfo = new StudentResponse.UserInfo();
        userInfo.setId(student.getUser().getId());
        userInfo.setUsername(student.getUser().getUsername());
        userInfo.setEmail(student.getUser().getEmail());
        userInfo.setFirstName(student.getUser().getFirstName());
        userInfo.setLastName(student.getUser().getLastName());
        userInfo.setPhone(student.getUser().getPhone());
        response.setUser(userInfo);

        StudentResponse.DepartmentInfo deptInfo = new StudentResponse.DepartmentInfo();
        deptInfo.setId(student.getDepartment().getId());
        deptInfo.setCode(student.getDepartment().getCode());
        deptInfo.setName(student.getDepartment().getName());
        response.setDepartment(deptInfo);

        return response;
    }
}
