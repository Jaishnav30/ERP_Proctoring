package com.erp.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StaffRequest {

    @NotBlank(message = "Employee code is required")
    private String employeeCode;

    @NotNull(message = "Department is required")
    private Long departmentId;

    @NotBlank(message = "Designation is required")
    private String designation;

    @NotBlank(message = "Staff type is required")
    private String staffType; // TEACHING, NON_TEACHING, ADMINISTRATIVE

    @NotNull(message = "Date of joining is required")
    private LocalDate dateOfJoining;

    @NotNull(message = "Date of birth is required")
    private LocalDate dateOfBirth;

    @NotBlank(message = "Gender is required")
    private String gender;

    private String bloodGroup;
    private String maritalStatus;

    // Contact & Address
    private String address;
    private String city;
    private String state;
    private String pincode;
    private String country = "India";

    private String emergencyContactName;
    private String emergencyContactPhone;
    private String emergencyContactRelation;

    // Professional
    private String qualification;
    private String specialization;
    private Integer experienceYears;
    private BigDecimal salary;
    private String panNumber;
    private String aadharNumber;

    // Employment
    private String employmentType = "PERMANENT";
    private String status = "ACTIVE";

    // User details
    @NotBlank(message = "Username is required")
    private String username;

    @NotBlank(message = "Email is required")
    @Email(message = "Email should be valid")
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 6, message = "Password must be at least 6 characters")
    private String password;

    @NotBlank(message = "First name is required")
    private String firstName;

    @NotBlank(message = "Last name is required")
    private String lastName;

    private String phone;
}
