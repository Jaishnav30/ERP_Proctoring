package com.erp.service;

import com.erp.dto.StaffRequest;
import com.erp.dto.StaffResponse;
import com.erp.exception.ResourceNotFoundException;
import com.erp.model.Department;
import com.erp.model.Role;
import com.erp.model.Staff;
import com.erp.model.User;
import com.erp.repository.DepartmentRepository;
import com.erp.repository.RoleRepository;
import com.erp.repository.StaffRepository;
import com.erp.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StaffService {

    private final StaffRepository staffRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public List<StaffResponse> getAllStaff() {
        return staffRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public StaffResponse getStaffById(Long id) {
        Staff staff = staffRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Staff not found with id: " + id));
        return mapToResponse(staff);
    }

    @Transactional(readOnly = true)
    public StaffResponse getStaffByEmployeeCode(String employeeCode) {
        Staff staff = staffRepository.findByEmployeeCode(employeeCode)
                .orElseThrow(
                        () -> new ResourceNotFoundException("Staff not found with employee code: " + employeeCode));
        return mapToResponse(staff);
    }

    @Transactional(readOnly = true)
    public List<StaffResponse> getStaffByDepartment(Long departmentId) {
        return staffRepository.findByDepartmentId(departmentId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<StaffResponse> getStaffByStatus(String status) {
        return staffRepository.findByStatus(status).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<StaffResponse> getStaffByType(String staffType) {
        return staffRepository.findByStaffType(staffType).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public StaffResponse createStaff(StaffRequest request) {
        // Check if employee code already exists
        if (staffRepository.existsByEmployeeCode(request.getEmployeeCode())) {
            throw new RuntimeException("Employee code already exists");
        }

        // Check if username or email already exists
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Username already exists");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        // Create user
        User user = new User();
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setPhone(request.getPhone());
        user.setIsActive(true);
        user.setIsLocked(false);

        // Assign FACULTY role for teaching staff, STAFF role for others
        Set<Role> roles = new HashSet<>();
        if ("TEACHING".equalsIgnoreCase(request.getStaffType())) {
            Role facultyRole = roleRepository.findByName("FACULTY")
                    .orElseThrow(() -> new RuntimeException("FACULTY role not found"));
            roles.add(facultyRole);
        } else {
            Role staffRole = roleRepository.findByName("STAFF")
                    .orElseGet(() -> {
                        Role newRole = new Role();
                        newRole.setName("STAFF");
                        newRole.setDescription("Staff member");
                        return roleRepository.save(newRole);
                    });
            roles.add(staffRole);
        }
        user.setRoles(roles);

        user = userRepository.save(user);

        // Create staff
        Staff staff = new Staff();
        staff.setUser(user);
        staff.setEmployeeCode(request.getEmployeeCode());

        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new RuntimeException("Department not found"));
        staff.setDepartment(department);

        staff.setDesignation(request.getDesignation());
        staff.setStaffType(request.getStaffType());
        staff.setDateOfJoining(request.getDateOfJoining());
        staff.setDateOfBirth(request.getDateOfBirth());
        staff.setGender(request.getGender());
        staff.setBloodGroup(request.getBloodGroup());
        staff.setMaritalStatus(request.getMaritalStatus());

        staff.setAddress(request.getAddress());
        staff.setCity(request.getCity());
        staff.setState(request.getState());
        staff.setPincode(request.getPincode());
        staff.setCountry(request.getCountry());

        staff.setEmergencyContactName(request.getEmergencyContactName());
        staff.setEmergencyContactPhone(request.getEmergencyContactPhone());
        staff.setEmergencyContactRelation(request.getEmergencyContactRelation());

        staff.setQualification(request.getQualification());
        staff.setSpecialization(request.getSpecialization());
        staff.setExperienceYears(request.getExperienceYears());
        staff.setSalary(request.getSalary());
        staff.setPanNumber(request.getPanNumber());
        staff.setAadharNumber(request.getAadharNumber());

        staff.setEmploymentType(request.getEmploymentType());
        staff.setStatus(request.getStatus());

        staff = staffRepository.save(staff);

        return mapToResponse(staff);
    }

    @Transactional
    public StaffResponse updateStaff(Long id, StaffRequest request) {
        Staff staff = staffRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Staff not found with id: " + id));

        // Update department if changed
        if (!staff.getDepartment().getId().equals(request.getDepartmentId())) {
            Department department = departmentRepository.findById(request.getDepartmentId())
                    .orElseThrow(() -> new RuntimeException("Department not found"));
            staff.setDepartment(department);
        }

        staff.setDesignation(request.getDesignation());
        staff.setStaffType(request.getStaffType());
        staff.setDateOfJoining(request.getDateOfJoining());
        staff.setDateOfBirth(request.getDateOfBirth());
        staff.setGender(request.getGender());
        staff.setBloodGroup(request.getBloodGroup());
        staff.setMaritalStatus(request.getMaritalStatus());

        staff.setAddress(request.getAddress());
        staff.setCity(request.getCity());
        staff.setState(request.getState());
        staff.setPincode(request.getPincode());
        staff.setCountry(request.getCountry());

        staff.setEmergencyContactName(request.getEmergencyContactName());
        staff.setEmergencyContactPhone(request.getEmergencyContactPhone());
        staff.setEmergencyContactRelation(request.getEmergencyContactRelation());

        staff.setQualification(request.getQualification());
        staff.setSpecialization(request.getSpecialization());
        staff.setExperienceYears(request.getExperienceYears());
        staff.setSalary(request.getSalary());
        staff.setPanNumber(request.getPanNumber());
        staff.setAadharNumber(request.getAadharNumber());

        staff.setEmploymentType(request.getEmploymentType());
        staff.setStatus(request.getStatus());

        // Update user details
        User user = staff.getUser();
        user.setEmail(request.getEmail());
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setPhone(request.getPhone());
        userRepository.save(user);

        staff = staffRepository.save(staff);

        return mapToResponse(staff);
    }

    @Transactional
    public void deleteStaff(Long id) {
        Staff staff = staffRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Staff not found with id: " + id));

        User user = staff.getUser();
        staffRepository.delete(staff);
        userRepository.delete(user);
    }

    private StaffResponse mapToResponse(Staff staff) {
        StaffResponse response = new StaffResponse();
        response.setId(staff.getId());

        // Map user
        StaffResponse.UserDTO userDTO = new StaffResponse.UserDTO();
        userDTO.setId(staff.getUser().getId());
        userDTO.setUsername(staff.getUser().getUsername());
        userDTO.setEmail(staff.getUser().getEmail());
        userDTO.setFirstName(staff.getUser().getFirstName());
        userDTO.setLastName(staff.getUser().getLastName());
        userDTO.setPhone(staff.getUser().getPhone());
        response.setUser(userDTO);

        response.setEmployeeCode(staff.getEmployeeCode());

        // Map department
        if (staff.getDepartment() != null) {
            StaffResponse.DepartmentDTO departmentDTO = new StaffResponse.DepartmentDTO();
            departmentDTO.setId(staff.getDepartment().getId());
            departmentDTO.setCode(staff.getDepartment().getCode());
            departmentDTO.setName(staff.getDepartment().getName());
            response.setDepartment(departmentDTO);
        }

        response.setDesignation(staff.getDesignation());
        response.setStaffType(staff.getStaffType());
        response.setDateOfJoining(staff.getDateOfJoining());
        response.setDateOfBirth(staff.getDateOfBirth());
        response.setGender(staff.getGender());
        response.setBloodGroup(staff.getBloodGroup());
        response.setMaritalStatus(staff.getMaritalStatus());

        response.setAddress(staff.getAddress());
        response.setCity(staff.getCity());
        response.setState(staff.getState());
        response.setPincode(staff.getPincode());
        response.setCountry(staff.getCountry());

        response.setEmergencyContactName(staff.getEmergencyContactName());
        response.setEmergencyContactPhone(staff.getEmergencyContactPhone());
        response.setEmergencyContactRelation(staff.getEmergencyContactRelation());

        response.setQualification(staff.getQualification());
        response.setSpecialization(staff.getSpecialization());
        response.setExperienceYears(staff.getExperienceYears());
        response.setSalary(staff.getSalary());
        response.setPanNumber(staff.getPanNumber());
        response.setAadharNumber(staff.getAadharNumber());

        response.setEmploymentType(staff.getEmploymentType());
        response.setStatus(staff.getStatus());

        response.setCreatedAt(staff.getCreatedAt());
        response.setUpdatedAt(staff.getUpdatedAt());

        return response;
    }
}
