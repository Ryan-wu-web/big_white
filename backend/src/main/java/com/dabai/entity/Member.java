package com.dabai.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("members")
public class Member extends BaseEntity {

    private static final long serialVersionUID = 1L;

    private Long userId;

    private String memberType;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime startTime;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime expiryTime;

    private Integer status;

    private Integer autoRenew;

    private String paymentMethod;

    private BigDecimal paymentAmount;

    private String orderNo;

}
