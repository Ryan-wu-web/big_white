package com.dabai.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mood_records")
public class MoodRecord extends BaseEntity {

    private static final long serialVersionUID = 1L;

    private Long userId;

    private String emotion;

    private String emotionEmoji;

    private Integer fatigueLevel;

    private BigDecimal confidence;

    private String suggestion;

    private String diary;

    private String tags;

    private String triggers;

    private Integer isAutoDetected;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime recordTime;

}
