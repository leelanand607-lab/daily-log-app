package com.dailylogger.dto;

import com.dailylogger.entity.DataType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public final class LogTypeDtos {

    private LogTypeDtos() {
    }

    public record LogTypeResponse(
            Long logTypeId,
            String description,
            DataType dataType,
            boolean isDefault
    ) {
    }

    public record CreateLogTypeRequest(
            @NotBlank(message = "Description is required")
            @Size(max = 120, message = "Description must be at most 120 characters")
            String description,
            @NotNull(message = "Data type is required")
            DataType dataType,
            Boolean isDefault
    ) {
    }

    public record UpdateLogTypeRequest(
            @Size(max = 120, message = "Description must be at most 120 characters")
            String description,
            DataType dataType,
            Boolean isDefault
    ) {
    }
}
