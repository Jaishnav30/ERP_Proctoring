package com.erp.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StaffResponse {

    private Long id;
    private UserDTO user;
    private String employeeCode;
    private DepartmentDTO department;
    private String designation;
    private String staffType;
    private LocalDate dateOfJoining;
    private LocalDate dateOfBirth;
    private String gender;
    private String bloodGroup;
    private String maritalStatus;

    private String address;
    private String city;
    private String state;
    private String pincode;
    private String country;

    private String emergencyContactName;
    private String emergencyContactPhone;
    private String emergencyContactRelation;

    private String qualification;
    private String specialization;
    private Integer experienceYears;
    private BigDecimal salary;
    private String panNumber;
    private String aadharNumber;

    private String employmentType;
    private String status;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UserDTO {
        private Long id;
        private String username;
        private String email;
        private String firstName;
        private String lastName;
        private String phone;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DepartmentDTO {
        private Long id;
        private String code;
        private String name;
    }
}
