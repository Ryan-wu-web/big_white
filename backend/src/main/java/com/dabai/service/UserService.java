package com.dabai.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.dabai.entity.User;

public interface UserService extends IService<User> {

    User getByPhone(String phone);

    boolean updateLoginInfo(Long userId, String ip);

    boolean incrementMoodRecordCount(Long userId);

    boolean incrementChatSessionCount(Long userId);

}
