package com.erp.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class RevaluationRequestRequest {
    @NotNull(message = "Student mark ID is required")
    private Long studentMarkId;

    @NotBlank(message = "Reason is required")
    private String reason;
}
