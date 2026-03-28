package com.dabai.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.dabai.entity.Admin;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;

@Mapper
public interface AdminMapper extends BaseMapper<Admin> {

    @Select("SELECT * FROM admins WHERE username = #{username} AND is_deleted = 0")
    Admin selectByUsername(String username);

}
