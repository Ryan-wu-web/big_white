-- ============================================
-- 大白APP 数据库初始化脚本
-- 数据库: dabai_db
-- 字符集: utf8mb4 (支持emoji)
-- ============================================

-- 创建数据库
CREATE DATABASE IF NOT EXISTS dabai_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE dabai_db;

-- ============================================
-- 1. 用户表 (users)
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    id BIGINT NOT NULL AUTO_INCREMENT COMMENT '用户ID',
    phone VARCHAR(20) NOT NULL COMMENT '手机号',
    name VARCHAR(50) DEFAULT NULL COMMENT '用户昵称',
    avatar VARCHAR(500) DEFAULT NULL COMMENT '头像URL',
    password VARCHAR(100) DEFAULT NULL COMMENT '密码（加密存储）',
    status TINYINT DEFAULT 1 COMMENT '状态: 0-禁用, 1-正常, 2-已注销',
    is_member TINYINT DEFAULT 0 COMMENT '是否会员: 0-否, 1-是',
    member_type VARCHAR(20) DEFAULT NULL COMMENT '会员类型: basic/premium/vip',
    member_start_time DATETIME DEFAULT NULL COMMENT '会员开始时间',
    member_expiry_time DATETIME DEFAULT NULL COMMENT '会员过期时间',
    last_login_time DATETIME DEFAULT NULL COMMENT '最后登录时间',
    last_login_ip VARCHAR(50) DEFAULT NULL COMMENT '最后登录IP',
    consecutive_days INT DEFAULT 0 COMMENT '连续使用天数',
    total_mood_records INT DEFAULT 0 COMMENT '情绪记录总数',
    total_chat_sessions INT DEFAULT 0 COMMENT '树洞聊天次数',
    risk_level VARCHAR(20) DEFAULT 'low' COMMENT '风险等级: low/medium/high',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    is_deleted TINYINT DEFAULT 0 COMMENT '是否删除: 0-否, 1-是',
    PRIMARY KEY (id),
    UNIQUE KEY uk_phone (phone),
    KEY idx_status (status),
    KEY idx_risk_level (risk_level),
    KEY idx_is_member (is_member),
    KEY idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';

-- ============================================
-- 2. 情绪记录表 (mood_records)
-- ============================================
CREATE TABLE IF NOT EXISTS mood_records (
    id BIGINT NOT NULL AUTO_INCREMENT COMMENT '记录ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    emotion VARCHAR(50) NOT NULL COMMENT '情绪类型: 开心/平静/疲惫/焦虑/愤怒/悲伤/惊讶等',
    emotion_emoji VARCHAR(10) DEFAULT NULL COMMENT '情绪emoji',
    fatigue_level INT DEFAULT 0 COMMENT '疲劳度: 0-100',
    confidence DECIMAL(5,2) DEFAULT 0.00 COMMENT '置信度: 0.00-1.00',
    suggestion TEXT DEFAULT NULL COMMENT 'AI建议',
    diary TEXT DEFAULT NULL COMMENT '日记内容',
    tags JSON DEFAULT NULL COMMENT '标签数组',
    triggers JSON DEFAULT NULL COMMENT '触发因素数组',
    is_auto_detected TINYINT DEFAULT 0 COMMENT '是否自动检测: 0-手动, 1-自动',
    record_time DATETIME NOT NULL COMMENT '记录时间',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    is_deleted TINYINT DEFAULT 0 COMMENT '是否删除: 0-否, 1-是',
    PRIMARY KEY (id),
    KEY idx_user_id (user_id),
    KEY idx_emotion (emotion),
    KEY idx_record_time (record_time),
    KEY idx_is_auto_detected (is_auto_detected),
    KEY idx_user_record_time (user_id, record_time),
    CONSTRAINT fk_mood_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='情绪记录表';

-- ============================================
-- 3. 健康数据表 (health_data)
-- ============================================
CREATE TABLE IF NOT EXISTS health_data (
    id BIGINT NOT NULL AUTO_INCREMENT COMMENT '记录ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    record_date DATE NOT NULL COMMENT '记录日期',
    sleep_hours DECIMAL(4,1) DEFAULT 0.0 COMMENT '睡眠时长(小时)',
    steps INT DEFAULT 0 COMMENT '步数',
    water_ml INT DEFAULT 0 COMMENT '饮水量(毫升)',
    mindfulness_minutes INT DEFAULT 0 COMMENT '正念时间(分钟)',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    is_deleted TINYINT DEFAULT 0 COMMENT '是否删除: 0-否, 1-是',
    PRIMARY KEY (id),
    UNIQUE KEY uk_user_date (user_id, record_date),
    KEY idx_user_id (user_id),
    KEY idx_record_date (record_date),
    CONSTRAINT fk_health_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='健康数据表';

-- ============================================
-- 4. 树洞会话表 (chat_sessions)
-- ============================================
CREATE TABLE IF NOT EXISTS chat_sessions (
    id BIGINT NOT NULL AUTO_INCREMENT COMMENT '会话ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    session_code VARCHAR(50) DEFAULT NULL COMMENT '会话编号',
    emotion_before VARCHAR(50) DEFAULT NULL COMMENT '会话前情绪',
    emotion_after VARCHAR(50) DEFAULT NULL COMMENT '会话后情绪',
    risk_level VARCHAR(20) DEFAULT 'low' COMMENT '风险等级: low/medium/high',
    message_count INT DEFAULT 0 COMMENT '消息数量',
    duration_seconds INT DEFAULT 0 COMMENT '会话时长(秒)',
    keywords JSON DEFAULT NULL COMMENT '关键词数组',
    summary TEXT DEFAULT NULL COMMENT '会话摘要',
    start_time DATETIME NOT NULL COMMENT '开始时间',
    end_time DATETIME DEFAULT NULL COMMENT '结束时间',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    is_deleted TINYINT DEFAULT 0 COMMENT '是否删除: 0-否, 1-是',
    PRIMARY KEY (id),
    KEY idx_user_id (user_id),
    KEY idx_risk_level (risk_level),
    KEY idx_start_time (start_time),
    KEY idx_user_start_time (user_id, start_time),
    CONSTRAINT fk_session_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='树洞会话表';

-- ============================================
-- 5. 聊天消息表 (chat_messages)
-- ============================================
CREATE TABLE IF NOT EXISTS chat_messages (
    id BIGINT NOT NULL AUTO_INCREMENT COMMENT '消息ID',
    session_id BIGINT NOT NULL COMMENT '会话ID',
    type VARCHAR(10) NOT NULL COMMENT '消息类型: user-用户, ai-AI',
    content TEXT NOT NULL COMMENT '消息内容',
    emotion VARCHAR(50) DEFAULT NULL COMMENT '情绪分析结果',
    sentiment_score DECIMAL(5,2) DEFAULT NULL COMMENT '情感分数: -1.00 到 1.00',
    send_time DATETIME NOT NULL COMMENT '发送时间',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    is_deleted TINYINT DEFAULT 0 COMMENT '是否删除: 0-否, 1-是',
    PRIMARY KEY (id),
    KEY idx_session_id (session_id),
    KEY idx_type (type),
    KEY idx_send_time (send_time),
    CONSTRAINT fk_message_session FOREIGN KEY (session_id) REFERENCES chat_sessions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='聊天消息表';

-- ============================================
-- 6. 预警表 (warnings)
-- ============================================
CREATE TABLE IF NOT EXISTS warnings (
    id BIGINT NOT NULL AUTO_INCREMENT COMMENT '预警ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    type VARCHAR(50) NOT NULL COMMENT '预警类型: high_risk/medium_risk/sensitive_content/system',
    level VARCHAR(20) NOT NULL COMMENT '预警级别: high/medium/low',
    trigger_condition TEXT NOT NULL COMMENT '触发条件描述',
    current_state TEXT DEFAULT NULL COMMENT '当前状态',
    related_record_type VARCHAR(50) DEFAULT NULL COMMENT '关联记录类型: mood/chat',
    related_record_id BIGINT DEFAULT NULL COMMENT '关联记录ID',
    status TINYINT DEFAULT 0 COMMENT '处理状态: 0-待处理, 1-已处理, 2-已忽略',
    handler_id BIGINT DEFAULT NULL COMMENT '处理人ID',
    handle_note TEXT DEFAULT NULL COMMENT '处理备注',
    handle_time DATETIME DEFAULT NULL COMMENT '处理时间',
    create_time DATETIME NOT NULL COMMENT '创建时间',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    is_deleted TINYINT DEFAULT 0 COMMENT '是否删除: 0-否, 1-是',
    PRIMARY KEY (id),
    KEY idx_user_id (user_id),
    KEY idx_type (type),
    KEY idx_level (level),
    KEY idx_status (status),
    KEY idx_create_time (create_time),
    KEY idx_handler_id (handler_id),
    CONSTRAINT fk_warning_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='预警表';

-- ============================================
-- 7. 会员表 (members)
-- ============================================
CREATE TABLE IF NOT EXISTS members (
    id BIGINT NOT NULL AUTO_INCREMENT COMMENT '会员ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    member_type VARCHAR(20) NOT NULL COMMENT '会员类型: basic/premium/vip',
    start_time DATETIME NOT NULL COMMENT '开始时间',
    expiry_time DATETIME NOT NULL COMMENT '过期时间',
    status TINYINT DEFAULT 1 COMMENT '状态: 0-已取消, 1-有效, 2-已过期',
    auto_renew TINYINT DEFAULT 0 COMMENT '是否自动续费: 0-否, 1-是',
    payment_method VARCHAR(50) DEFAULT NULL COMMENT '支付方式',
    payment_amount DECIMAL(10,2) DEFAULT 0.00 COMMENT '支付金额',
    order_no VARCHAR(100) DEFAULT NULL COMMENT '订单号',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    is_deleted TINYINT DEFAULT 0 COMMENT '是否删除: 0-否, 1-是',
    PRIMARY KEY (id),
    UNIQUE KEY uk_user_id (user_id),
    KEY idx_member_type (member_type),
    KEY idx_status (status),
    KEY idx_expiry_time (expiry_time),
    CONSTRAINT fk_member_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员表';

-- ============================================
-- 8. 管理员表 (admins)
-- ============================================
CREATE TABLE IF NOT EXISTS admins (
    id BIGINT NOT NULL AUTO_INCREMENT COMMENT '管理员ID',
    username VARCHAR(50) NOT NULL COMMENT '登录用户名',
    password VARCHAR(100) NOT NULL COMMENT '密码（加密存储）',
    name VARCHAR(50) NOT NULL COMMENT '显示名称',
    role VARCHAR(20) NOT NULL COMMENT '角色: super_admin/admin/viewer',
    avatar VARCHAR(500) DEFAULT NULL COMMENT '头像URL',
    phone VARCHAR(20) DEFAULT NULL COMMENT '手机号',
    email VARCHAR(100) DEFAULT NULL COMMENT '邮箱',
    status TINYINT DEFAULT 1 COMMENT '状态: 0-禁用, 1-正常',
    last_login_time DATETIME DEFAULT NULL COMMENT '最后登录时间',
    last_login_ip VARCHAR(50) DEFAULT NULL COMMENT '最后登录IP',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    is_deleted TINYINT DEFAULT 0 COMMENT '是否删除: 0-否, 1-是',
    PRIMARY KEY (id),
    UNIQUE KEY uk_username (username),
    KEY idx_role (role),
    KEY idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='管理员表';

-- ============================================
-- 9. 操作日志表 (operation_logs)
-- ============================================
CREATE TABLE IF NOT EXISTS operation_logs (
    id BIGINT NOT NULL AUTO_INCREMENT COMMENT '日志ID',
    admin_id BIGINT DEFAULT NULL COMMENT '管理员ID',
    admin_name VARCHAR(50) DEFAULT NULL COMMENT '管理员名称',
    action VARCHAR(100) NOT NULL COMMENT '操作类型',
    target VARCHAR(200) NOT NULL COMMENT '操作对象',
    detail TEXT DEFAULT NULL COMMENT '操作详情',
    ip VARCHAR(50) DEFAULT NULL COMMENT 'IP地址',
    user_agent VARCHAR(500) DEFAULT NULL COMMENT '用户代理',
    operation_time DATETIME NOT NULL COMMENT '操作时间',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    is_deleted TINYINT DEFAULT 0 COMMENT '是否删除: 0-否, 1-是',
    PRIMARY KEY (id),
    KEY idx_admin_id (admin_id),
    KEY idx_action (action),
    KEY idx_operation_time (operation_time),
    KEY idx_target (target)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='操作日志表';

-- ============================================
-- 插入默认管理员数据
-- ============================================
INSERT INTO admins (username, password, name, role, status) VALUES
('admin', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EO', '系统管理员', 'super_admin', 1),
('viewer', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EO', '查看员', 'viewer', 1);

-- 注意: 密码是 BCrypt 加密的 'admin123'
