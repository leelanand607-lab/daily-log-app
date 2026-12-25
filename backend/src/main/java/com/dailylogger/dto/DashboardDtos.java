package com.dailylogger.dto;

import com.dailylogger.dto.LogItemDtos.LogItemResponse;

import java.util.List;

public final class DashboardDtos {

    private DashboardDtos() {
    }

    public record SummaryMetrics(
            double completionRate,
            int loggedToday,
            int notDoneToday,
            int totalLogsInRange
    ) {
    }

    public record DailyBarPoint(
            String date,
            int doneCount,
            int notDoneCount
    ) {
    }

    public record PieSlice(
            String name,
            long value,
            boolean unlogged
    ) {
    }

    public record DashboardResponse(
            SummaryMetrics summary,
            List<DailyBarPoint> barChart,
            List<PieSlice> pieChart,
            List<LogItemResponse> recentLogs
    ) {
    }
}
