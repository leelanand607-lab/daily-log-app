package com.dailylogger.service;

import com.dailylogger.dto.LogItemDtos.LogItemResponse;
import com.dailylogger.dto.PlannerDtos.AddPlannerItemRequest;
import com.dailylogger.dto.PlannerDtos.PlannerItemResponse;
import com.dailylogger.entity.DailyPlan;
import com.dailylogger.entity.LogItem;
import com.dailylogger.entity.LogType;
import com.dailylogger.entity.User;
import com.dailylogger.exception.ApiException;
import com.dailylogger.repository.DailyPlanRepository;
import com.dailylogger.repository.LogItemRepository;
import com.dailylogger.repository.LogTypeRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class PlannerService {

    private final DailyPlanRepository dailyPlanRepository;
    private final LogTypeRepository logTypeRepository;
    private final LogItemRepository logItemRepository;
    private final CurrentUserService currentUserService;

    public PlannerService(
            DailyPlanRepository dailyPlanRepository,
            LogTypeRepository logTypeRepository,
            LogItemRepository logItemRepository,
            CurrentUserService currentUserService
    ) {
        this.dailyPlanRepository = dailyPlanRepository;
        this.logTypeRepository = logTypeRepository;
        this.logItemRepository = logItemRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional
    public List<DailyPlan> ensurePopulatedForDate(User user, LocalDate date) {
        Long uid = user.getUid();
        List<DailyPlan> existing = dailyPlanRepository.findByUserUidAndPlanDateOrderByPlanIdAsc(uid, date);
        if (!existing.isEmpty()) {
            return existing;
        }
        List<LogType> defaults = logTypeRepository.findByUserUidAndIsDefaultTrueOrderByLogTypeIdAsc(uid);
        if (defaults.isEmpty()) {
            return existing;
        }
        List<DailyPlan> created = defaults.stream()
                .map(lt -> new DailyPlan(user, lt, date))
                .toList();
        return dailyPlanRepository.saveAll(created);
    }

    @Transactional
    public List<PlannerItemResponse> getPlanForDate(LocalDate date, String tz) {
        User user = currentUserService.getCurrentUser();
        ZoneId zone = TimeZoneUtil.resolveZone(tz);
        List<DailyPlan> plans = ensurePopulatedForDate(user, date);

        OffsetDateTime start = TimeZoneUtil.startOfDay(date, zone);
        OffsetDateTime end = TimeZoneUtil.startOfNextDay(date, zone);
        List<LogItem> dayLogs = logItemRepository
                .findByUserUidAndTimeGreaterThanEqualAndTimeLessThanOrderByTimeDesc(user.getUid(), start, end);

        // Keep most recent log item per log_type_id for this date
        Map<Long, LogItem> latestByType = new HashMap<>();
        for (LogItem item : dayLogs) {
            latestByType.putIfAbsent(item.getLogType().getLogTypeId(), item);
        }

        return plans.stream().map(plan -> {
            LogType lt = plan.getLogType();
            LogItem log = latestByType.get(lt.getLogTypeId());
            String status = (log == null) ? "NOT_DONE" : "DONE";
            LogItemResponse logDto = (log == null) ? null : new LogItemResponse(
                    log.getLogId(),
                    lt.getLogTypeId(),
                    lt.getDescription(),
                    lt.getDataType(),
                    log.getValue(),
                    log.getTime()
            );
            return new PlannerItemResponse(
                    plan.getPlanId(),
                    lt.getLogTypeId(),
                    lt.getDescription(),
                    lt.getDataType(),
                    lt.isDefault(),
                    plan.getPlanDate(),
                    status,
                    logDto
            );
        }).toList();
    }

    @Transactional
    public PlannerItemResponse addItem(AddPlannerItemRequest request, String tz) {
        User user = currentUserService.getCurrentUser();
        Long uid = user.getUid();

        LogType logType = logTypeRepository.findByLogTypeIdAndUserUid(request.logTypeId(), uid)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Log type not found"));

        DailyPlan plan = dailyPlanRepository
                .findByUserUidAndLogTypeLogTypeIdAndPlanDate(uid, logType.getLogTypeId(), request.planDate())
                .orElseGet(() -> dailyPlanRepository.save(new DailyPlan(user, logType, request.planDate())));

        ZoneId zone = TimeZoneUtil.resolveZone(tz);
        OffsetDateTime start = TimeZoneUtil.startOfDay(request.planDate(), zone);
        OffsetDateTime end = TimeZoneUtil.startOfNextDay(request.planDate(), zone);
        LogItem matchingLog = logItemRepository
                .findByUserUidAndTimeGreaterThanEqualAndTimeLessThanOrderByTimeDesc(uid, start, end)
                .stream()
                .filter(i -> i.getLogType().getLogTypeId().equals(logType.getLogTypeId()))
                .findFirst()
                .orElse(null);

        LogItemResponse logDto = (matchingLog == null) ? null : new LogItemResponse(
                matchingLog.getLogId(),
                logType.getLogTypeId(),
                logType.getDescription(),
                logType.getDataType(),
                matchingLog.getValue(),
                matchingLog.getTime()
        );

        return new PlannerItemResponse(
                plan.getPlanId(),
                logType.getLogTypeId(),
                logType.getDescription(),
                logType.getDataType(),
                logType.isDefault(),
                plan.getPlanDate(),
                matchingLog == null ? "NOT_DONE" : "DONE",
                logDto
        );
    }

    @Transactional
    public void removeItem(Long planId) {
        Long uid = currentUserService.getCurrentUserId();
        DailyPlan plan = dailyPlanRepository.findByPlanIdAndUserUid(planId, uid)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Planner item not found"));
        dailyPlanRepository.delete(plan);
    }
}
