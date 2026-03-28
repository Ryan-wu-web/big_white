package com.dabai.config;

import com.dabai.common.Result;
import com.dabai.utils.JwtUtil;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

@Slf4j
@Component
public class JwtInterceptor implements HandlerInterceptor {

    @Autowired
    private JwtUtil jwtUtil;

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        String requestURI = request.getRequestURI();
        log.debug("拦截器处理请求: {}", requestURI);
        
        // 放行认证相关接口
        if (requestURI.contains("/auth/") || 
            requestURI.equals("/api/user/register") || 
            requestURI.equals("/api/user/login")) {
            return true;
        }
        
        String token = request.getHeader("Authorization");

        if (token == null || !token.startsWith("Bearer ")) {
            response.setStatus(401);
            response.setContentType("application/json;charset=UTF-8");
            Result<?> result = Result.error(401, "未登录或Token无效");
            response.getWriter().write(new ObjectMapper().writeValueAsString(result));
            return false;
        }

        token = token.substring(7);

        try {
            jwtUtil.verifyToken(token);
            String role = jwtUtil.getRole(token);
            
            if ("admin".equals(role) || "super_admin".equals(role)) {
                Long adminId = jwtUtil.getAdminId(token);
                request.setAttribute("adminId", adminId);
                request.setAttribute("userId", null);
            } else if ("user".equals(role)) {
                Long userId = jwtUtil.getUserId(token);
                request.setAttribute("userId", userId);
                request.setAttribute("adminId", null);
            } else {
                response.setStatus(401);
                response.setContentType("application/json;charset=UTF-8");
                Result<?> result = Result.error(401, "无效的角色");
                response.getWriter().write(new ObjectMapper().writeValueAsString(result));
                return false;
            }
            
            request.setAttribute("username", jwtUtil.getUsername(token));
            request.setAttribute("role", role);
            return true;
        } catch (Exception e) {
            log.error("Token验证失败: {}", e.getMessage());
            response.setStatus(401);
            response.setContentType("application/json;charset=UTF-8");
            Result<?> result = Result.error(401, "Token无效或已过期");
            response.getWriter().write(new ObjectMapper().writeValueAsString(result));
            return false;
        }
    }

}
