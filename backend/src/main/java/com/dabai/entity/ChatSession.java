package com.dabai.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("chat_sessions")
public class ChatSession extends BaseEntity {

    private static final long serialVersionUID = 1L;

    private Long userId;

    private String sessionCode;

    private String emotionBefore;

    private String emotionAfter;

    private String riskLevel;

    private Integer messageCount;

    private Integer durationSeconds;

    private String keywords;

    private String summary;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime startTime;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime endTime;

}
