package com.dailylogger.service;

import com.dailylogger.dto.DashboardDtos.DailyBarPoint;
import com.dailylogger.dto.DashboardDtos.DashboardResponse;
import com.dailylogger.dto.DashboardDtos.PieSlice;
import com.dailylogger.dto.DashboardDtos.SummaryMetrics;
import com.dailylogger.dto.LogItemDtos.LogItemResponse;
import com.dailylogger.entity.DailyPlan;
import com.dailylogger.entity.LogItem;
import com.dailylogger.entity.User;
import com.dailylogger.repository.DailyPlanRepository;
import com.dailylogger.repository.LogItemRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private final DailyPlanRepository dailyPlanRepository;
    private final LogItemRepository logItemRepository;
    private final PlannerService plannerService;
    private final LogItemService logItemService;
    private final CurrentUserService currentUserService;

    public DashboardService(
            DailyPlanRepository dailyPlanRepository,
            LogItemRepository logItemRepository,
            PlannerService plannerService,
            LogItemService logItemService,
            CurrentUserService currentUserService
    ) {
        this.dailyPlanRepository = dailyPlanRepository;
        this.logItemRepository = logItemRepository;
        this.plannerService = plannerService;
        this.logItemService = logItemService;
        this.currentUserService = currentUserService;
    }

    @Transactional
    public DashboardResponse getDashboard(int days, String tz) {
        User user = currentUserService.getCurrentUser();
        Long uid = user.getUid();
        int safeDays = Math.max(1, Math.min(days, 90));
        ZoneId zone = TimeZoneUtil.resolveZone(tz);

        LocalDate today = LocalDate.now(zone);
        LocalDate startDate = today.minusDays(safeDays - 1L);

        // Ensure today's plan is populated so KPIs reflect the default routine right away
        plannerService.ensurePopulatedForDate(user, today);

        List<DailyPlan> plansInRange = dailyPlanRepository
                .findByUserUidAndPlanDateBetweenOrderByPlanDateAscPlanIdAsc(uid, startDate, today);

        OffsetDateTime rangeStart = TimeZoneUtil.startOfDay(startDate, zone);
        OffsetDateTime rangeEnd = TimeZoneUtil.startOfNextDay(today, zone);
        List<LogItem> logsInRange = logItemRepository
                .findByUserUidAndTimeGreaterThanEqualAndTimeLessThanOrderByTimeDesc(uid, rangeStart, rangeEnd);

        Map<LocalDate, List<DailyPlan>> plansByDate = plansInRange.stream()
                .collect(Collectors.groupingBy(DailyPlan::getPlanDate));

        Map<LocalDate, Set<Long>> loggedTypeIdsByDate = new HashMap<>();
        for (LogItem item : logsInRange) {
            LocalDate d = TimeZoneUtil.toLocalDate(item.getTime(), zone);
            loggedTypeIdsByDate
                    .computeIfAbsent(d, k -> new HashSet<>())
                    .add(item.getLogType().getLogTypeId());
        }

        List<DailyBarPoint> barChart = new ArrayList<>();
        int totalNotDoneInRange = 0;
        int loggedToday = 0;
        int notDoneToday = 0;

        for (int i = 0; i < safeDays; i++) {
            LocalDate date = startDate.plusDays(i);
            List<DailyPlan> dayPlans = plansByDate.getOrDefault(date, List.of());
            Set<Long> loggedIds = loggedTypeIdsByDate.getOrDefault(date, Set.of());

            int doneCount;
            int notDoneCount;
            if (!dayPlans.isEmpty()) {
                doneCount = (int) dayPlans.stream()
                        .filter(p -> loggedIds.contains(p.getLogType().getLogTypeId()))
                        .count();
                notDoneCount = dayPlans.size() - doneCount;
            } else {
                doneCount = loggedIds.size();
                notDoneCount = 0;
            }

            totalNotDoneInRange += notDoneCount;
            if (date.equals(today)) {
                loggedToday = doneCount;
                notDoneToday = notDoneCount;
            }

            barChart.add(new DailyBarPoint(date.toString(), doneCount, notDoneCount));
        }

        int todayTotal = loggedToday + notDoneToday;
        double completionRate = todayTotal == 0
                ? 0.0
                : Math.round(((double) loggedToday / todayTotal) * 1000.0) / 10.0;

        SummaryMetrics summary = new SummaryMetrics(
                completionRate,
                loggedToday,
                notDoneToday,
                logsInRange.size()
        );

        // Pie chart: counts by log type description + "Unlogged / Not Done"
        Map<String, Long> categoryCounts = new LinkedHashMap<>();
        for (LogItem item : logsInRange) {
            String name = item.getLogType().getDescription();
            categoryCounts.merge(name, 1L, Long::sum);
        }

        List<PieSlice> pieChart = categoryCounts.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .map(e -> new PieSlice(e.getKey(), e.getValue(), false))
                .collect(Collectors.toCollection(ArrayList::new));

        if (totalNotDoneInRange > 0) {
            pieChart.add(new PieSlice("Unlogged / Not Done", totalNotDoneInRange, true));
        }

        List<LogItemResponse> recentLogs = logItemRepository
                .findByUserUidOrderByTimeDesc(uid, PageRequest.of(0, 30))
                .stream()
                .map(logItemService::toResponse)
                .toList();

        return new DashboardResponse(summary, barChart, pieChart, recentLogs);
    }
}
