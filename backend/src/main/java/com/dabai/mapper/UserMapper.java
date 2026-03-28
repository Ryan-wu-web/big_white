package com.dabai.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.dabai.entity.User;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;

@Mapper
public interface UserMapper extends BaseMapper<User> {

    @Select("SELECT * FROM users WHERE phone = #{phone} AND is_deleted = 0")
    User selectByPhone(String phone);

}
