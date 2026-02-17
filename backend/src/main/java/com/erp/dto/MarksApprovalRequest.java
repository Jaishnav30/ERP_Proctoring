package com.erp.dto;

import lombok.Data;

@Data
public class MarksApprovalRequest {
    private Long examSubjectId;
    private String approvalLevel; // FACULTY, HOD, EXAM_CELL
    private String status; // APPROVED, REJECTED
    private String comments;
}
