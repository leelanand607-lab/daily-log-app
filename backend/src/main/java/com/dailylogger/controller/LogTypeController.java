package com.dailylogger.controller;

import com.dailylogger.dto.LogTypeDtos.CreateLogTypeRequest;
import com.dailylogger.dto.LogTypeDtos.LogTypeResponse;
import com.dailylogger.dto.LogTypeDtos.UpdateLogTypeRequest;
import com.dailylogger.service.LogTypeService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/log-types")
public class LogTypeController {

    private final LogTypeService logTypeService;

    public LogTypeController(LogTypeService logTypeService) {
        this.logTypeService = logTypeService;
    }

    @GetMapping
    public List<LogTypeResponse> list() {
        return logTypeService.list();
    }

    @PostMapping
    public ResponseEntity<LogTypeResponse> create(@Valid @RequestBody CreateLogTypeRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(logTypeService.create(request));
    }

    @PatchMapping("/{id}")
    public LogTypeResponse update(@PathVariable Long id, @Valid @RequestBody UpdateLogTypeRequest request) {
        return logTypeService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        logTypeService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
