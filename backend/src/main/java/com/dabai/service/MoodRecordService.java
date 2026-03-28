package com.dabai.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.dabai.entity.MoodRecord;

import java.util.List;
import java.util.Map;

public interface MoodRecordService extends IService<MoodRecord> {

    List<Map<String, Object>> getEmotionDistribution(Long userId);

    List<Map<String, Object>> getFatigueTrend(Long userId, int days);

}
