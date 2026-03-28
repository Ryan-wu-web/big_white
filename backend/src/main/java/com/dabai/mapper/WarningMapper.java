package com.dabai.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.dabai.entity.Warning;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;

import java.util.List;
import java.util.Map;

@Mapper
public interface WarningMapper extends BaseMapper<Warning> {

    @Select("SELECT level, COUNT(*) as count FROM warnings " +
            "WHERE is_deleted = 0 GROUP BY level")
    List<Map<String, Object>> selectLevelDistribution();

    @Select("SELECT status, COUNT(*) as count FROM warnings " +
            "WHERE is_deleted = 0 GROUP BY status")
    List<Map<String, Object>> selectStatusDistribution();

    @Select("SELECT COUNT(*) FROM warnings " +
            "WHERE is_deleted = 0 AND status = 0")
    Long selectPendingCount();

}
