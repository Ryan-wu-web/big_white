package com.dabai.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.dabai.entity.MoodRecord;
import com.dabai.mapper.MoodRecordMapper;
import com.dabai.service.MoodRecordService;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class MoodRecordServiceImpl extends ServiceImpl<MoodRecordMapper, MoodRecord> implements MoodRecordService {

    @Override
    public List<Map<String, Object>> getEmotionDistribution(Long userId) {
        LambdaQueryWrapper<MoodRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(MoodRecord::getUserId, userId);
        List<MoodRecord> records = list(wrapper);

        Map<String, Integer> countMap = new HashMap<>();
        for (MoodRecord record : records) {
            String emotion = record.getEmotion();
            countMap.put(emotion, countMap.getOrDefault(emotion, 0) + 1);
        }

        List<Map<String, Object>> result = new ArrayList<>();
        for (Map.Entry<String, Integer> entry : countMap.entrySet()) {
            Map<String, Object> item = new HashMap<>();
            item.put("name", entry.getKey());
            item.put("value", entry.getValue());
            result.add(item);
        }

        return result;
    }

    @Override
    public List<Map<String, Object>> getFatigueTrend(Long userId, int days) {
        LocalDateTime startTime = LocalDateTime.now().minusDays(days);
        LambdaQueryWrapper<MoodRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(MoodRecord::getUserId, userId);
        wrapper.ge(MoodRecord::getRecordTime, startTime);
        wrapper.orderByAsc(MoodRecord::getRecordTime);
        List<MoodRecord> records = list(wrapper);

        List<Map<String, Object>> result = new ArrayList<>();
        for (MoodRecord record : records) {
            Map<String, Object> item = new HashMap<>();
            item.put("date", record.getRecordTime().toLocalDate().toString());
            item.put("fatigue", record.getFatigueLevel());
            result.add(item);
        }

        return result;
    }
}
