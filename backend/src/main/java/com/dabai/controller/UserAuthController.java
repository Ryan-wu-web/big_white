package com.dabai.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.dabai.common.Result;
import com.dabai.entity.User;
import com.dabai.service.UserService;
import com.dabai.utils.JwtUtil;
import com.dabai.utils.PasswordGenerator;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/user")
@RequiredArgsConstructor
public class UserAuthController {

    @Autowired
    private UserService userService;

    @Autowired
    private JwtUtil jwtUtil;

    @PostMapping("/register")
    public Result<Map<String, Object>> register(@Validated @RequestBody Map<String, String> request) {
        String phone = request.get("phone");
        String password = request.get("password");
        String name = request.get("name");

        if (phone == null || phone.isEmpty()) {
            return Result.error("手机号不能为空");
        }

        if (password == null || password.isEmpty()) {
            return Result.error("密码不能为空");
        }

        if (name == null || name.isEmpty()) {
            name = "用户" + phone.substring(phone.length() - 4);
        }

        User existUser = userService.getByPhone(phone);
        if (existUser != null) {
            return Result.error("该手机号已注册");
        }

        User user = new User();
        user.setPhone(phone);
        user.setPassword(PasswordGenerator.hashPassword(password));
        user.setName(name);
        user.setStatus(1);
        user.setIsMember(0);
        user.setConsecutiveDays(0);
        user.setTotalMoodRecords(0);
        user.setTotalChatSessions(0);
        user.setRiskLevel("low");

        userService.save(user);

        log.info("用户注册成功: {}", phone);
        return Result.success((Map<String, Object>) null);
    }

    @PostMapping("/login")
    public Result<Map<String, Object>> login(@Validated @RequestBody Map<String, String> request, HttpServletRequest httpRequest) {
        String phone = request.get("phone");
        String password = request.get("password");

        if (phone == null || phone.isEmpty()) {
            return Result.error("手机号不能为空");
        }

        if (password == null || password.isEmpty()) {
            return Result.error("密码不能为空");
        }

        User user = userService.getByPhone(phone);
        if (user == null) {
            return Result.error("用户不存在");
        }

        if (user.getStatus() == 0) {
            return Result.error("账号已被禁用");
        }

        if (!PasswordGenerator.checkPassword(password, user.getPassword())) {
            return Result.error("密码错误");
        }

        String clientIp = getClientIp(httpRequest);
        userService.updateLoginInfo(user.getId(), clientIp);

        String token = jwtUtil.generateUserToken(user.getId(), user.getPhone(), "user");

        Map<String, Object> userData = new HashMap<>();
        userData.put("id", user.getId());
        userData.put("phone", user.getPhone());
        userData.put("name", user.getName() != null ? user.getName() : "用户");
        userData.put("avatar", user.getAvatar() != null ? user.getAvatar() : "");
        userData.put("isMember", user.getIsMember());
        userData.put("memberType", user.getMemberType() != null ? user.getMemberType() : "");
        userData.put("consecutiveDays", user.getConsecutiveDays());
        userData.put("totalMoodRecords", user.getTotalMoodRecords());
        userData.put("totalChatSessions", user.getTotalChatSessions());
        userData.put("riskLevel", user.getRiskLevel() != null ? user.getRiskLevel() : "low");

        Map<String, Object> data = new HashMap<>();
        data.put("token", token);
        data.put("user", userData);

        log.info("用户登录成功: {}", phone);
        return Result.success(data);
    }

    @GetMapping("/profile")
    public Result<User> getProfile(HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        if (userId == null) {
            return Result.error("未登录");
        }

        User user = userService.getById(userId);
        user.setPassword(null);
        return Result.success(user);
    }

    @PutMapping("/profile")
    public Result<String> updateProfile(@RequestBody User updateUser, HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        if (userId == null) {
            return Result.error("未登录");
        }

        updateUser.setId(userId);
        updateUser.setPhone(null);
        updateUser.setPassword(null);
        updateUser.setStatus(null);
        updateUser.setIsMember(null);

        userService.updateById(updateUser);
        return Result.success("更新成功");
    }

    private String getClientIp(HttpServletRequest request) {
        String ip = request.getHeader("X-Forwarded-For");
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("Proxy-Client-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("WL-Proxy-C-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("HTTP_CLIENT_IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("HTTP_X_FORWARDED_FOR");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getRemoteAddr();
        }
        return ip;
    }
}
