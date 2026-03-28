package com.dabai.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.dabai.entity.ChatSession;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;

import java.util.List;
import java.util.Map;

@Mapper
public interface ChatSessionMapper extends BaseMapper<ChatSession> {

    @Select("SELECT risk_level, COUNT(*) as count FROM chat_sessions " +
            "WHERE is_deleted = 0 GROUP BY risk_level")
    List<Map<String, Object>> selectRiskDistribution();

    @Select("SELECT keywords FROM chat_sessions " +
            "WHERE is_deleted = 0 AND keywords IS NOT NULL")
    List<String> selectAllKeywords();

}
