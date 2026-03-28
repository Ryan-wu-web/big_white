package com.dabai.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.dabai.entity.ChatMessage;
import com.dabai.mapper.ChatMessageMapper;
import com.dabai.service.ChatMessageService;
import org.springframework.stereotype.Service;

@Service
public class ChatMessageServiceImpl extends ServiceImpl<ChatMessageMapper, ChatMessage> implements ChatMessageService {
}
