package com.dabai.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.dabai.entity.User;
import com.dabai.mapper.UserMapper;
import com.dabai.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class UserServiceImpl extends ServiceImpl<UserMapper, User> implements UserService {

    @Override
    public User getByPhone(String phone) {
        return baseMapper.selectByPhone(phone);
    }

    @Override
    public boolean updateLoginInfo(Long userId, String ip) {
        User user = new User();
        user.setId(userId);
        user.setLastLoginTime(LocalDateTime.now());
        user.setLastLoginIp(ip);
        return updateById(user);
    }

    @Override
    public boolean incrementMoodRecordCount(Long userId) {
        User user = getById(userId);
        if (user != null) {
            user.setTotalMoodRecords(user.getTotalMoodRecords() + 1);
            return updateById(user);
        }
        return false;
    }

    @Override
    public boolean incrementChatSessionCount(Long userId) {
        User user = getById(userId);
        if (user != null) {
            user.setTotalChatSessions(user.getTotalChatSessions() + 1);
            return updateById(user);
        }
        return false;
    }

}
