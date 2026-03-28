package com.dabai.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.dabai.entity.MoodRecord;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;
import java.util.Map;

@Mapper
public interface MoodRecordMapper extends BaseMapper<MoodRecord> {

    @Select("SELECT emotion, COUNT(*) as count FROM mood_records " +
            "WHERE user_id = #{userId} AND is_deleted = 0 " +
            "GROUP BY emotion ORDER BY count DESC")
    List<Map<String, Object>> selectEmotionDistribution(Long userId);

    @Select("SELECT DATE(record_time) as date, AVG(fatigue_level) as avg_fatigue " +
            "FROM mood_records " +
            "WHERE user_id = #{userId} AND is_deleted = 0 " +
            "AND record_time >= DATE_SUB(NOW(), INTERVAL #{days} DAY) " +
            "GROUP BY DATE(record_time) ORDER BY date")
    List<Map<String, Object>> selectFatigueTrend(@Param("userId") Long userId, @Param("days") int days);

}
