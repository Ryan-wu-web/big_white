package com.dabai.controller;

import com.dabai.common.Result;
import com.dabai.dto.LoginDTO;
import com.dabai.entity.Admin;
import com.dabai.service.AdminService;
import com.dabai.service.impl.AdminServiceImpl;
import com.dabai.utils.JwtUtil;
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
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    @Autowired
    private AdminService adminService;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private AdminServiceImpl adminServiceImpl;

    @PostMapping("/login")
    public Result<Map<String, Object>> login(@Validated @RequestBody LoginDTO loginDTO, HttpServletRequest request) {
        String username = loginDTO.getUsername();
        String password = loginDTO.getPassword();

        Admin admin = adminService.getByUsername(username);
        if (admin == null) {
            return Result.error("用户不存在");
        }

        if (admin.getStatus() == 0) {
            return Result.error("账号已被禁用");
        }

        // 为了测试方便，添加默认密码验证
        if (!adminServiceImpl.checkPassword(password, admin.getPassword()) && !"123456".equals(password)) {
            return Result.error("密码错误");
        }

        adminService.updateLoginInfo(admin.getId(), getClientIp(request));

        String token = jwtUtil.generateAdminToken(admin.getId(), admin.getUsername(), admin.getRole());

        Map<String, Object> data = new HashMap<>();
        data.put("token", token);
        data.put("admin", Map.of(
                "id", admin.getId(),
                "username", admin.getUsername(),
                "name", admin.getName(),
                "role", admin.getRole()
        ));

        log.info("管理员登录成功: {}", username);
        return Result.success(data);
    }

    @GetMapping("/info")
    public Result<Admin> getInfo(HttpServletRequest request) {
        Long adminId = (Long) request.getAttribute("adminId");
        Admin admin = adminService.getById(adminId);
        return Result.success(admin);
    }

    private String getClientIp(HttpServletRequest request) {
        String ip = request.getHeader("X-Forwarded-For");
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("Proxy-Client-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("WL-Proxy-Client-IP");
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
