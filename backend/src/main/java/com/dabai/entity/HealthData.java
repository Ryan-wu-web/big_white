package com.dabai.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("health_data")
public class HealthData extends BaseEntity {

    private static final long serialVersionUID = 1L;

    private Long userId;

    private LocalDate recordDate;

    private BigDecimal sleepHours;

    private Integer steps;

    private Integer waterMl;

    private Integer mindfulnessMinutes;

}
