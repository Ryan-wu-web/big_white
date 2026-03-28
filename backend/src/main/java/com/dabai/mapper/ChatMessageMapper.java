package com.dabai.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.dabai.entity.ChatMessage;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface ChatMessageMapper extends BaseMapper<ChatMessage> {

    @Select("SELECT * FROM chat_messages " +
            "WHERE session_id = #{sessionId} AND is_deleted = 0 " +
            "ORDER BY send_time ASC")
    List<ChatMessage> selectBySessionId(Long sessionId);

}
