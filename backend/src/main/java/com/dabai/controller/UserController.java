package com.dabai.controller;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.dabai.common.Result;
import com.dabai.entity.User;
import com.dabai.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
public class UserController {

    @Autowired
    private UserService userService;

    @GetMapping
    public Result<Page<User>> getUsers(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer pageSize,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String riskLevel,
            @RequestParam(required = false) Boolean isMember) {

        Page<User> pageParam = new Page<>(page, pageSize);
        QueryWrapper<User> queryWrapper = new QueryWrapper<>();

        if (keyword != null && !keyword.isEmpty()) {
            queryWrapper.and(wrapper -> wrapper
                    .like("phone", keyword)
                    .or()
                    .like("name", keyword)
            );
        }

        if (status != null && !status.isEmpty()) {
            queryWrapper.eq("status", Integer.parseInt(status));
        }

        if (riskLevel != null && !riskLevel.isEmpty()) {
            queryWrapper.eq("risk_level", riskLevel);
        }

        if (isMember != null) {
            queryWrapper.eq("is_member", isMember ? 1 : 0);
        }

        queryWrapper.orderByDesc("created_at");
        Page<User> pageResult = userService.page(pageParam, queryWrapper);

        return Result.success(pageResult);
    }

    @GetMapping("/{id}")
    public Result<User> getUserById(@PathVariable Long id) {
        User user = userService.getById(id);
        if (user == null) {
            return Result.error("用户不存在");
        }
        return Result.success(user);
    }

    @PutMapping("/{id}/status")
    public Result<Void> updateUserStatus(
            @PathVariable Long id,
            @RequestBody Map<String, Integer> body) {

        User user = userService.getById(id);
        if (user == null) {
            return Result.error("用户不存在");
        }

        Integer status = body.get("status");
        if (status == null || (status != 0 && status != 1 && status != 2)) {
            return Result.error("状态值无效");
        }

        user.setStatus(status);
        boolean success = userService.updateById(user);
        if (success) {
            log.info("更新用户状态: userId={}, status={}", id, status);
            return Result.success();
        } else {
            return Result.error("更新失败");
        }
    }

    @DeleteMapping("/{id}")
    public Result<Void> deleteUser(@PathVariable Long id) {
        User user = userService.getById(id);
        if (user == null) {
            return Result.error("用户不存在");
        }

        boolean success = userService.removeById(id);
        if (success) {
            log.info("删除用户: userId={}", id);
            return Result.success();
        } else {
            return Result.error("删除失败");
        }
    }

}
