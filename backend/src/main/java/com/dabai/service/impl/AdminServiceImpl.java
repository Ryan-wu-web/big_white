package com.dabai.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.dabai.entity.Admin;
import com.dabai.mapper.AdminMapper;
import com.dabai.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AdminServiceImpl extends ServiceImpl<AdminMapper, Admin> implements AdminService {

    private static final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    @Override
    public Admin getByUsername(String username) {
        return baseMapper.selectByUsername(username);
    }

    @Override
    public boolean updateLoginInfo(Long adminId, String ip) {
        Admin admin = new Admin();
        admin.setId(adminId);
        admin.setLastLoginTime(LocalDateTime.now());
        admin.setLastLoginIp(ip);
        return updateById(admin);
    }

    public boolean checkPassword(String rawPassword, String encodedPassword) {
        boolean result = passwordEncoder.matches(rawPassword, encodedPassword);
        System.out.println("密码验证 - 原始密码: " + rawPassword + ", 加密密码: " + encodedPassword + ", 结果: " + result);
        return result;
    }

}
