package com.dabai.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.dabai.common.Result;
import com.dabai.entity.MoodRecord;
import com.dabai.service.MoodRecordService;
import com.dabai.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Slf4j
@RestController
@RequestMapping("/user/mood")
@RequiredArgsConstructor
public class MoodController {

    @Autowired
    private MoodRecordService moodRecordService;

    @Autowired
    private UserService userService;

    @PostMapping("/record")
    public Result<String> recordMood(@RequestBody MoodRecord moodRecord, HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        if (userId == null) {
            return Result.error("未登录");
        }

        moodRecord.setUserId(userId);
        if (moodRecord.getRecordTime() == null) {
            moodRecord.setRecordTime(LocalDateTime.now());
        }
        if (moodRecord.getConfidence() == null) {
            moodRecord.setConfidence(BigDecimal.valueOf(0.85));
        }
        if (moodRecord.getIsAutoDetected() == null) {
            moodRecord.setIsAutoDetected(0);
        }

        moodRecordService.save(moodRecord);
        userService.incrementMoodRecordCount(userId);

        log.info("用户 {} 记录情绪: {}", userId, moodRecord.getEmotion());
        return Result.success("记录成功");
    }

    @GetMapping("/history")
    public Result<Page<MoodRecord>> getMoodHistory(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer pageSize,
            HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        if (userId == null) {
            return Result.error("未登录");
        }

        Page<MoodRecord> pageParam = new Page<>(page, pageSize);
        LambdaQueryWrapper<MoodRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(MoodRecord::getUserId, userId);
        wrapper.orderByDesc(MoodRecord::getRecordTime);

        Page<MoodRecord> result = moodRecordService.page(pageParam, wrapper);
        return Result.success(result);
    }

    @GetMapping("/stats")
    public Result<Map<String, Object>> getMoodStats(HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        if (userId == null) {
            return Result.error("未登录");
        }

        LambdaQueryWrapper<MoodRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(MoodRecord::getUserId, userId);
        List<MoodRecord> records = moodRecordService.list(wrapper);

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalRecords", records.size());

        Map<String, Integer> emotionCount = new HashMap<>();
        for (MoodRecord record : records) {
            String emotion = record.getEmotion();
            emotionCount.put(emotion, emotionCount.getOrDefault(emotion, 0) + 1);
        }
        stats.put("emotionDistribution", emotionCount);

        int totalFatigue = 0;
        for (MoodRecord record : records) {
            if (record.getFatigueLevel() != null) {
                totalFatigue += record.getFatigueLevel();
            }
        }
        stats.put("avgFatigue", records.size() > 0 ? totalFatigue / records.size() : 0);

        return Result.success(stats);
    }

    @GetMapping("/today")
    public Result<MoodRecord> getTodayMood(HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        if (userId == null) {
            return Result.error("未登录");
        }

        LocalDate today = LocalDate.now();
        LocalDateTime startOfDay = today.atStartOfDay();
        LocalDateTime endOfDay = today.atTime(23, 59, 59);

        LambdaQueryWrapper<MoodRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(MoodRecord::getUserId, userId);
        wrapper.ge(MoodRecord::getRecordTime, startOfDay);
        wrapper.le(MoodRecord::getRecordTime, endOfDay);
        wrapper.orderByDesc(MoodRecord::getRecordTime);
        wrapper.last("LIMIT 1");

        MoodRecord record = moodRecordService.getOne(wrapper);
        return Result.success(record);
    }
}
