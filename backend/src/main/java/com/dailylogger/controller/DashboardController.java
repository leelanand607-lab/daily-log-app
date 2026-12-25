package com.dailylogger.controller;

import com.dailylogger.dto.DashboardDtos.DashboardResponse;
import com.dailylogger.service.DashboardService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping
    public DashboardResponse getDashboard(
            @RequestParam(defaultValue = "7") int days,
            @RequestParam(required = false) String tz
    ) {
        return dashboardService.getDashboard(days, tz);
    }
}
