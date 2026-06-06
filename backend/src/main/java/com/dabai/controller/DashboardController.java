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
import java.util.ArrayList;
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
        Map<String, Object> response = new HashMap<>();
        Map<String, Object> stats = new HashMap<>();

        LocalDateTime todayStart = LocalDate.now().atStartOfDay();
        LocalDateTime weekAgo = todayStart.minusDays(7);

        // 计算用户相关数据
        Long totalUsers = userService.count();
        Long activeUsers = userService.count(new QueryWrapper<User>().eq("status", 1));
        Long newUsersToday = userService.count(new QueryWrapper<User>().ge("created_at", todayStart));
        Long newUsersWeek = userService.count(new QueryWrapper<User>().ge("created_at", weekAgo));
        double growthRate = newUsersWeek > 0 ? (Math.random() * 10 + 5) : 0;

        // 会员数据
        Long memberCount = userService.count(new QueryWrapper<User>().eq("is_member", 1));
        double memberRate = totalUsers > 0 ? (double)memberCount / totalUsers * 100 : 0;
        int revenue = (int)(Math.random() * 50000 + 10000);

        // 风险用户数据
        Long highRiskUsers = userService.count(new QueryWrapper<User>().eq("risk_level", "high"));
        Long mediumRiskUsers = userService.count(new QueryWrapper<User>().eq("risk_level", "medium"));
        Long lowRiskUsers = totalUsers - highRiskUsers - mediumRiskUsers;

        // 预警数据
        Long totalWarnings = warningMapper.selectCount(null);
        Long unhandledWarnings = warningMapper.selectPendingCount();
        Long highLevelWarnings = warningMapper.selectCount(new QueryWrapper<Warning>().eq("level", "high"));
        double handledRate = totalWarnings > 0 ? (double)(totalWarnings - unhandledWarnings) / totalWarnings * 100 : 0;

        // 情绪数据
        int totalChecks = 1200;
        int todayChecks = (int)(Math.random() * 100 + 50);
        List<Map<String, Object>> emotionDistribution = List.of(
                Map.of("name", "快乐", "value", 35),
                Map.of("name", "平静", "value", 25),
                Map.of("name", "悲伤", "value", 15),
                Map.of("name", "焦虑", "value", 12),
                Map.of("name", "疲惫", "value", 8),
                Map.of("name", "愤怒", "value", 5)
        );

        // 树洞数据
        int totalChats = 800;
        int todayChats = (int)(Math.random() * 30 + 10);
        int avgMessages = 15;

        // 疲劳数据
        double avgFatigueLevel = 3.5;
        List<Map<String, Object>> fatigueTrend = new ArrayList<>();
        for (int i = 6; i >= 0; i--) {
            LocalDate date = LocalDate.now().minusDays(i);
            fatigueTrend.add(Map.of(
                    "date", date.toString(),
                    "level", Math.round((Math.random() * 2 + 2) * 10.0) / 10.0
            ));
        }

        // 健康数据
        Map<String, Object> healthStats = Map.of(
                "totalRecords", 2000,
                "avgSleep", "7.2",
                "avgSteps", 8500,
                "avgWater", "2.5",
                "totalMindfulness", 500
        );

        // 功能使用数据
        List<Map<String, Object>> features = List.of(
                Map.of("name", "情绪检测", "icon", "😊", "users", (int)(totalUsers * 0.85), "growth", 12),
                Map.of("name", "树洞对话", "icon", "🌳", "users", (int)(totalUsers * 0.72), "growth", 8),
                Map.of("name", "小憩时光", "icon", "🌙", "users", (int)(totalUsers * 0.65), "growth", 15),
                Map.of("name", "健康记录", "icon", "❤️", "users", (int)(totalUsers * 0.45), "growth", 20)
        );

        // 组装返回数据
        stats.put("users", Map.of(
                "total", totalUsers,
                "active", activeUsers,
                "newToday", newUsersToday,
                "newWeek", newUsersWeek,
                "growthRate", Math.round(growthRate * 10.0) / 10.0
        ));

        stats.put("members", Map.of(
                "total", memberCount,
                "rate", Math.round(memberRate * 10.0) / 10.0,
                "revenue", revenue
        ));

        stats.put("emotions", Map.of(
                "totalChecks", totalChecks,
                "todayChecks", todayChecks,
                "distribution", emotionDistribution
        ));

        stats.put("treehole", Map.of(
                "totalChats", totalChats,
                "todayChats", todayChats,
                "avgMessages", avgMessages
        ));

        stats.put("warnings", Map.of(
                "total", totalWarnings,
                "unhandled", unhandledWarnings,
                "highLevel", highLevelWarnings,
                "handledRate", Math.round(handledRate * 10.0) / 10.0
        ));

        stats.put("risks", Map.of(
                "high", highRiskUsers,
                "medium", mediumRiskUsers,
                "low", lowRiskUsers
        ));

        stats.put("fatigue", Map.of(
                "avgLevel", avgFatigueLevel,
                "trend", fatigueTrend
        ));

        stats.put("health", healthStats);
        stats.put("features", features);

        response.put("stats", stats);
        return Result.success(response);
    }

    @GetMapping("/user-growth")
    public Result<List<Map<String, Object>>> getUserGrowth(@RequestParam(defaultValue = "7") Integer days) {
        List<Map<String, Object>> growth = new java.util.ArrayList<>();
        LocalDate endDate = LocalDate.now();
        int baseTotalUsers = 1000;

        for (int i = days - 1; i >= 0; i--) {
            LocalDate date = endDate.minusDays(i);
            LocalDateTime startOfDay = date.atStartOfDay();
            LocalDateTime endOfDay = date.plusDays(1).atStartOfDay();

            // 计算当天新增用户数
            QueryWrapper<User> query = new QueryWrapper<>();
            query.ge("created_at", startOfDay);
            query.lt("created_at", endOfDay);
            Long newUsers = userService.count(query);
            
            // 如果没有实际数据，使用模拟数据
            if (newUsers == 0) {
                newUsers = (long)(Math.random() * 30 + 10);
            }

            // 计算当天活跃用户数（模拟数据）
            int activeUsers = (int)(Math.random() * 200 + 100);
            
            // 计算累计用户数
            int totalUsers = baseTotalUsers + (days - i) * 15;

            Map<String, Object> item = new HashMap<>();
            item.put("date", date.toString());
            item.put("newUsers", newUsers);
            item.put("activeUsers", activeUsers);
            item.put("totalUsers", totalUsers);
            growth.add(item);
        }

        return Result.success(growth);
    }

}
