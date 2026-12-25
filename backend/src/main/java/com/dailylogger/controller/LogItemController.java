package com.dailylogger.controller;

import com.dailylogger.dto.LogItemDtos.CreateLogItemRequest;
import com.dailylogger.dto.LogItemDtos.LogItemResponse;
import com.dailylogger.dto.LogItemDtos.UpdateLogItemRequest;
import com.dailylogger.service.LogItemService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/logs")
public class LogItemController {

    private final LogItemService logItemService;

    public LogItemController(LogItemService logItemService) {
        this.logItemService = logItemService;
    }

    @GetMapping
    public List<LogItemResponse> list(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) String tz,
            @RequestParam(defaultValue = "50") int limit
    ) {
        return logItemService.list(date, tz, limit);
    }

    @PostMapping
    public ResponseEntity<LogItemResponse> create(
            @Valid @RequestBody CreateLogItemRequest request,
            @RequestParam(required = false) String tz
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(logItemService.create(request, tz));
    }

    @PutMapping("/{logId}")
    public LogItemResponse update(
            @PathVariable Long logId,
            @Valid @RequestBody UpdateLogItemRequest request
    ) {
        return logItemService.update(logId, request);
    }

    @DeleteMapping("/{logId}")
    public ResponseEntity<Void> delete(@PathVariable Long logId) {
        logItemService.delete(logId);
        return ResponseEntity.noContent().build();
    }
}
