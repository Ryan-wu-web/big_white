package com.dabai.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.dabai.entity.HealthData;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;
import java.util.Map;

@Mapper
public interface HealthDataMapper extends BaseMapper<HealthData> {

    @Select("SELECT * FROM health_data " +
            "WHERE user_id = #{userId} AND is_deleted = 0 " +
            "ORDER BY record_date DESC LIMIT 1")
    HealthData selectLatestByUserId(Long userId);

    @Select("SELECT AVG(sleep_hours) as avg_sleep, AVG(steps) as avg_steps, " +
            "AVG(water_ml) as avg_water, AVG(mindfulness_minutes) as avg_mindfulness " +
            "FROM health_data WHERE is_deleted = 0")
    Map<String, Object> selectAverageStats();

    @Select("SELECT user_id, ${type} as value FROM health_data " +
            "WHERE is_deleted = 0 AND record_date >= DATE_SUB(NOW(), INTERVAL 7 DAY) " +
            "GROUP BY user_id ORDER BY value DESC LIMIT 10")
    List<Map<String, Object>> selectRanking(@Param("type") String type);

}
