package com.dabai.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("chat_messages")
public class ChatMessage extends BaseEntity {

    private static final long serialVersionUID = 1L;

    private Long sessionId;

    private String type;

    private String content;

    private String emotion;

    private BigDecimal sentimentScore;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime sendTime;

}
