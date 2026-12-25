package com.dailylogger.dto;

import com.dailylogger.entity.DataType;
import jakarta.validation.constraints.NotNull;

import java.time.OffsetDateTime;

public final class LogItemDtos {

    private LogItemDtos() {
    }

    public record LogItemResponse(
            Long logId,
            Long logTypeId,
            String description,
            DataType dataType,
            String value,
            OffsetDateTime time
    ) {
    }

    public record CreateLogItemRequest(
            @NotNull(message = "logTypeId is required")
            Long logTypeId,
            String value,
            OffsetDateTime time
    ) {
    }

    public record UpdateLogItemRequest(
            String value,
            OffsetDateTime time
    ) {
    }
}
