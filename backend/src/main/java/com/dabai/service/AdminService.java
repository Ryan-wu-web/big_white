package com.dabai.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.dabai.entity.Admin;

public interface AdminService extends IService<Admin> {

    Admin getByUsername(String username);

    boolean updateLoginInfo(Long adminId, String ip);

}
