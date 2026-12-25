package com.dailylogger.service;

import com.dailylogger.dto.LogItemDtos.CreateLogItemRequest;
import com.dailylogger.dto.LogItemDtos.LogItemResponse;
import com.dailylogger.dto.LogItemDtos.UpdateLogItemRequest;
import com.dailylogger.entity.DailyPlan;
import com.dailylogger.entity.LogItem;
import com.dailylogger.entity.LogType;
import com.dailylogger.entity.User;
import com.dailylogger.exception.ApiException;
import com.dailylogger.repository.DailyPlanRepository;
import com.dailylogger.repository.LogItemRepository;
import com.dailylogger.repository.LogTypeRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.util.List;

@Service
public class LogItemService {

    private final LogItemRepository logItemRepository;
    private final LogTypeRepository logTypeRepository;
    private final DailyPlanRepository dailyPlanRepository;
    private final PlannerService plannerService;
    private final CurrentUserService currentUserService;

    public LogItemService(
            LogItemRepository logItemRepository,
            LogTypeRepository logTypeRepository,
            DailyPlanRepository dailyPlanRepository,
            PlannerService plannerService,
            CurrentUserService currentUserService
    ) {
        this.logItemRepository = logItemRepository;
        this.logTypeRepository = logTypeRepository;
        this.dailyPlanRepository = dailyPlanRepository;
        this.plannerService = plannerService;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public List<LogItemResponse> list(LocalDate date, String tz, int limit) {
        Long uid = currentUserService.getCurrentUserId();
        ZoneId zone = TimeZoneUtil.resolveZone(tz);

        List<LogItem> items;
        if (date != null) {
            OffsetDateTime start = TimeZoneUtil.startOfDay(date, zone);
            OffsetDateTime end = TimeZoneUtil.startOfNextDay(date, zone);
            items = logItemRepository.findByUserUidAndTimeGreaterThanEqualAndTimeLessThanOrderByTimeDesc(uid, start, end);
        } else {
            int safeLimit = Math.max(1, Math.min(limit, 200));
            items = logItemRepository.findByUserUidOrderByTimeDesc(uid, PageRequest.of(0, safeLimit));
        }

        return items.stream().map(this::toResponse).toList();
    }

    @Transactional
    public LogItemResponse create(CreateLogItemRequest request, String tz) {
        User user = currentUserService.getCurrentUser();
        Long uid = user.getUid();

        LogType logType = logTypeRepository.findByLogTypeIdAndUserUid(request.logTypeId(), uid)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Log type not found"));

        OffsetDateTime logTime = (request.time() != null) ? request.time() : OffsetDateTime.now();
        String value = normalizeValue(request.value());

        LogItem item = new LogItem(logType, value, logTime, user);
        item = logItemRepository.save(item);

        // Determine the calendar date in client timezone (or the offset provided on time)
        ZoneId zone = (tz != null && !tz.isBlank()) ? TimeZoneUtil.resolveZone(tz) : logTime.getOffset();
        LocalDate planDate = TimeZoneUtil.toLocalDate(logTime, zone);

        // Ensure default plan entries exist for that date and link this log type in daily_plan
        plannerService.ensurePopulatedForDate(user, planDate);
        dailyPlanRepository.findByUserUidAndLogTypeLogTypeIdAndPlanDate(uid, logType.getLogTypeId(), planDate)
                .orElseGet(() -> dailyPlanRepository.save(new DailyPlan(user, logType, planDate)));

        return toResponse(item);
    }

    @Transactional
    public LogItemResponse update(Long logId, UpdateLogItemRequest request) {
        Long uid = currentUserService.getCurrentUserId();
        LogItem item = logItemRepository.findByLogIdAndUserUid(logId, uid)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Log item not found"));

        if (request.value() != null) {
            item.setValue(normalizeValue(request.value()));
        }
        if (request.time() != null) {
            item.setTime(request.time());
        }

        return toResponse(logItemRepository.save(item));
    }

    @Transactional
    public void delete(Long logId) {
        Long uid = currentUserService.getCurrentUserId();
        LogItem item = logItemRepository.findByLogIdAndUserUid(logId, uid)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Log item not found"));
        logItemRepository.delete(item);
    }

    public LogItemResponse toResponse(LogItem item) {
        LogType lt = item.getLogType();
        return new LogItemResponse(
                item.getLogId(),
                lt.getLogTypeId(),
                lt.getDescription(),
                lt.getDataType(),
                item.getValue(),
                item.getTime()
        );
    }

    private String normalizeValue(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
