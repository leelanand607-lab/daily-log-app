package com.dailylogger.service;

import com.dailylogger.dto.LogTypeDtos.CreateLogTypeRequest;
import com.dailylogger.dto.LogTypeDtos.LogTypeResponse;
import com.dailylogger.dto.LogTypeDtos.UpdateLogTypeRequest;
import com.dailylogger.entity.LogType;
import com.dailylogger.entity.User;
import com.dailylogger.exception.ApiException;
import com.dailylogger.repository.DailyPlanRepository;
import com.dailylogger.repository.LogItemRepository;
import com.dailylogger.repository.LogTypeRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class LogTypeService {

    private final LogTypeRepository logTypeRepository;
    private final DailyPlanRepository dailyPlanRepository;
    private final LogItemRepository logItemRepository;
    private final CurrentUserService currentUserService;

    public LogTypeService(
            LogTypeRepository logTypeRepository,
            DailyPlanRepository dailyPlanRepository,
            LogItemRepository logItemRepository,
            CurrentUserService currentUserService
    ) {
        this.logTypeRepository = logTypeRepository;
        this.dailyPlanRepository = dailyPlanRepository;
        this.logItemRepository = logItemRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public List<LogTypeResponse> list() {
        Long uid = currentUserService.getCurrentUserId();
        return logTypeRepository.findByUserUidOrderByLogTypeIdAsc(uid).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public LogTypeResponse create(CreateLogTypeRequest request) {
        User user = currentUserService.getCurrentUser();
        LogType logType = new LogType(
                user,
                request.description().trim(),
                request.dataType(),
                Boolean.TRUE.equals(request.isDefault())
        );
        return toResponse(logTypeRepository.save(logType));
    }

    @Transactional
    public LogTypeResponse update(Long id, UpdateLogTypeRequest request) {
        Long uid = currentUserService.getCurrentUserId();
        LogType logType = logTypeRepository.findByLogTypeIdAndUserUid(id, uid)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Log type not found"));

        if (request.description() != null) {
            String trimmed = request.description().trim();
            if (trimmed.isEmpty()) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Description cannot be empty");
            }
            logType.setDescription(trimmed);
        }
        if (request.dataType() != null) {
            logType.setDataType(request.dataType());
        }
        if (request.isDefault() != null) {
            logType.setDefault(request.isDefault());
        }

        return toResponse(logTypeRepository.save(logType));
    }

    @Transactional
    public void delete(Long id) {
        Long uid = currentUserService.getCurrentUserId();
        LogType logType = logTypeRepository.findByLogTypeIdAndUserUid(id, uid)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Log type not found"));

        logItemRepository.deleteByLogTypeLogTypeId(logType.getLogTypeId());
        dailyPlanRepository.deleteByLogTypeLogTypeId(logType.getLogTypeId());
        logTypeRepository.delete(logType);
    }

    private LogTypeResponse toResponse(LogType lt) {
        return new LogTypeResponse(lt.getLogTypeId(), lt.getDescription(), lt.getDataType(), lt.isDefault());
    }
}
