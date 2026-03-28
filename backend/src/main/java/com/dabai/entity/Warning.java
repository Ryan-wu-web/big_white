package com.dabai.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("warnings")
public class Warning extends BaseEntity {

    private static final long serialVersionUID = 1L;

    private Long userId;

    private String type;

    private String level;

    private String triggerCondition;

    private String currentState;

    private String relatedRecordType;

    private Long relatedRecordId;

    private Integer status;

    private Long handlerId;

    private String handleNote;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime handleTime;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createTime;

}
