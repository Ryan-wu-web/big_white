package com.dabai.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.dabai.common.Result;
import com.dabai.entity.ChatMessage;
import com.dabai.entity.ChatSession;
import com.dabai.service.ChatMessageService;
import com.dabai.service.ChatSessionService;
import com.dabai.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Slf4j
@RestController
@RequestMapping("/user/chat")
@RequiredArgsConstructor
public class ChatController {

    @Autowired
    private ChatSessionService chatSessionService;

    @Autowired
    private ChatMessageService chatMessageService;

    @Autowired
    private UserService userService;

    @PostMapping("/session")
    public Result<ChatSession> createSession(@RequestBody(required = false) ChatSession session, HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        if (userId == null) {
            return Result.error("未登录");
        }

        if (session == null) {
            session = new ChatSession();
        }

        session.setUserId(userId);
        session.setSessionCode(UUID.randomUUID().toString().substring(0, 8));
        session.setStartTime(LocalDateTime.now());
        session.setMessageCount(0);
        session.setDurationSeconds(0);

        chatSessionService.save(session);
        userService.incrementChatSessionCount(userId);

        log.info("用户 {} 创建聊天会话: {}", userId, session.getSessionCode());
        return Result.success(session);
    }

    @GetMapping("/sessions")
    public Result<Page<ChatSession>> getSessions(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer pageSize,
            HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        if (userId == null) {
            return Result.error("未登录");
        }

        Page<ChatSession> pageParam = new Page<>(page, pageSize);
        LambdaQueryWrapper<ChatSession> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ChatSession::getUserId, userId);
        wrapper.orderByDesc(ChatSession::getStartTime);

        Page<ChatSession> result = chatSessionService.page(pageParam, wrapper);
        return Result.success(result);
    }

    @GetMapping("/session/{sessionId}")
    public Result<ChatSession> getSession(@PathVariable Long sessionId, HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        if (userId == null) {
            return Result.error("未登录");
        }

        ChatSession session = chatSessionService.getById(sessionId);
        if (session == null || !session.getUserId().equals(userId)) {
            return Result.error("会话不存在");
        }

        return Result.success(session);
    }

    @PostMapping("/message")
    public Result<ChatMessage> sendMessage(@RequestBody ChatMessage message, HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        if (userId == null) {
            return Result.error("未登录");
        }

        if (message.getSessionId() == null) {
            return Result.error("会话ID不能为空");
        }

        ChatSession session = chatSessionService.getById(message.getSessionId());
        if (session == null || !session.getUserId().equals(userId)) {
            return Result.error("会话不存在");
        }

        message.setType("user");
        message.setSendTime(LocalDateTime.now());
        if (message.getSentimentScore() == null) {
            message.setSentimentScore(BigDecimal.valueOf(0.5));
        }

        chatMessageService.save(message);

        session.setMessageCount(session.getMessageCount() + 1);
        chatSessionService.updateById(session);

        log.info("用户 {} 在会话 {} 发送消息", userId, message.getSessionId());
        return Result.success(message);
    }

    @GetMapping("/messages/{sessionId}")
    public Result<List<ChatMessage>> getMessages(@PathVariable Long sessionId, HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        if (userId == null) {
            return Result.error("未登录");
        }

        ChatSession session = chatSessionService.getById(sessionId);
        if (session == null || !session.getUserId().equals(userId)) {
            return Result.error("会话不存在");
        }

        LambdaQueryWrapper<ChatMessage> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ChatMessage::getSessionId, sessionId);
        wrapper.orderByAsc(ChatMessage::getSendTime);

        List<ChatMessage> messages = chatMessageService.list(wrapper);
        return Result.success(messages);
    }

    @PutMapping("/session/{sessionId}/end")
    public Result<String> endSession(@PathVariable Long sessionId, HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        if (userId == null) {
            return Result.error("未登录");
        }

        ChatSession session = chatSessionService.getById(sessionId);
        if (session == null || !session.getUserId().equals(userId)) {
            return Result.error("会话不存在");
        }

        session.setEndTime(LocalDateTime.now());
        if (session.getStartTime() != null) {
            long duration = java.time.Duration.between(session.getStartTime(), session.getEndTime()).getSeconds();
            session.setDurationSeconds((int) duration);
        }

        chatSessionService.updateById(session);
        return Result.success("会话已结束");
    }
}
