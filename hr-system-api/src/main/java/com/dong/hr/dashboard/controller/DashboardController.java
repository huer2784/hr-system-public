package com.dong.hr.dashboard.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import com.dong.hr.dashboard.dto.DashboardDTO;
import com.dong.hr.dashboard.service.DashboardService;

import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@RestController
public class DashboardController {
    private final DashboardService dashboardService;

    @GetMapping("/api/dashboard")
    public DashboardDTO getDashboard() {
        return dashboardService.getDashboard();
    }
}
