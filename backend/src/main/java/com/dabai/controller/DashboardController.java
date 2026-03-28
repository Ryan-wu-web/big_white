package com.dabai.controller;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.dabai.common.Result;
import com.dabai.entity.User;
import com.dabai.entity.Warning;
import com.dabai.mapper.UserMapper;
import com.dabai.mapper.WarningMapper;
import com.dabai.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    @Autowired
    private UserService userService;

    @Autowired
    private WarningMapper warningMapper;

    @GetMapping("/stats")
    public Result<Map<String, Object>> getStats() {
        Map<String, Object> stats = new HashMap<>();

        LocalDateTime todayStart = LocalDate.now().atStartOfDay();
        LocalDateTime yesterdayStart = todayStart.minusDays(1);

        QueryWrapper<User> todayQuery = new QueryWrapper<>();
        todayQuery.ge("created_at", todayStart);
        Long todayActive = userService.count(todayQuery);

        QueryWrapper<User> yesterdayQuery = new QueryWrapper<>();
        yesterdayQuery.ge("created_at", yesterdayStart);
        yesterdayQuery.lt("created_at", todayStart);
        Long yesterdayActive = userService.count(yesterdayQuery);

        Double todayActiveTrend = yesterdayActive == 0 ? 0.0 : 
                ((double)(todayActive - yesterdayActive) / yesterdayActive) * 100;

        QueryWrapper<User> memberQuery = new QueryWrapper<>();
        memberQuery.eq("is_member", 1);
        Long totalUsers = userService.count();
        Long totalMembers = userService.count(memberQuery);
        Double memberConversionRate = totalUsers == 0 ? 0.0 : 
                ((double)totalMembers / totalUsers) * 100;

        Long pendingWarnings = warningMapper.selectPendingCount();

        stats.put("todayActive", todayActive);
        stats.put("todayActiveTrend", Math.round(todayActiveTrend * 10.0) / 10.0);
        stats.put("totalUsers", totalUsers);
        stats.put("totalMembers", totalMembers);
        stats.put("memberConversionRate", Math.round(memberConversionRate * 10.0) / 10.0);
        stats.put("pendingWarnings", pendingWarnings);

        return Result.success(stats);
    }

    @GetMapping("/user-growth")
    public Result<List<Map<String, Object>>> getUserGrowth(@RequestParam(defaultValue = "7") Integer days) {
        List<Map<String, Object>> growth = new java.util.ArrayList<>();
        LocalDate endDate = LocalDate.now();

        for (int i = days - 1; i >= 0; i--) {
            LocalDate date = endDate.minusDays(i);
            LocalDateTime startOfDay = date.atStartOfDay();
            LocalDateTime endOfDay = date.plusDays(1).atStartOfDay();

            QueryWrapper<User> query = new QueryWrapper<>();
            query.ge("created_at", startOfDay);
            query.lt("created_at", endOfDay);
            Long count = userService.count(query);

            Map<String, Object> item = new HashMap<>();
            item.put("date", date.toString());
            item.put("value", count);
            growth.add(item);
        }

        return Result.success(growth);
    }

}
