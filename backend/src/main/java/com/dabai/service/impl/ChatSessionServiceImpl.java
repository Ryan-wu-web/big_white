package com.dabai.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.dabai.entity.ChatSession;
import com.dabai.mapper.ChatSessionMapper;
import com.dabai.service.ChatSessionService;
import org.springframework.stereotype.Service;

@Service
public class ChatSessionServiceImpl extends ServiceImpl<ChatSessionMapper, ChatSession> implements ChatSessionService {
}
