package com.dailylogger.controller;

import com.dailylogger.dto.PlannerDtos.AddPlannerItemRequest;
import com.dailylogger.dto.PlannerDtos.PlannerItemResponse;
import com.dailylogger.service.PlannerService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/planner")
public class PlannerController {

    private final PlannerService plannerService;

    public PlannerController(PlannerService plannerService) {
        this.plannerService = plannerService;
    }

    @GetMapping
    public List<PlannerItemResponse> getPlan(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) String tz
    ) {
        return plannerService.getPlanForDate(date, tz);
    }

    @PostMapping
    public ResponseEntity<PlannerItemResponse> addItem(
            @Valid @RequestBody AddPlannerItemRequest request,
            @RequestParam(required = false) String tz
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(plannerService.addItem(request, tz));
    }

    @DeleteMapping("/{planId}")
    public ResponseEntity<Void> removeItem(@PathVariable Long planId) {
        plannerService.removeItem(planId);
        return ResponseEntity.noContent().build();
    }
}
