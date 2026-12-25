package com.dailylogger.dto;

import com.dailylogger.dto.LogItemDtos.LogItemResponse;
import com.dailylogger.entity.DataType;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public final class PlannerDtos {

    private PlannerDtos() {
    }

    public record PlannerItemResponse(
            Long planId,
            Long logTypeId,
            String description,
            DataType dataType,
            boolean isDefault,
            LocalDate planDate,
            String status,
            LogItemResponse logItem
    ) {
    }

    public record AddPlannerItemRequest(
            @NotNull(message = "logTypeId is required")
            Long logTypeId,
            @NotNull(message = "planDate is required")
            LocalDate planDate
    ) {
    }
}
