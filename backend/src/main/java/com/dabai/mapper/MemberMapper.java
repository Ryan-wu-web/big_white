package com.dabai.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.dabai.entity.Member;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;

import java.util.List;
import java.util.Map;

@Mapper
public interface MemberMapper extends BaseMapper<Member> {

    @Select("SELECT member_type, COUNT(*) as count FROM members " +
            "WHERE is_deleted = 0 GROUP BY member_type")
    List<Map<String, Object>> selectTypeDistribution();

    @Select("SELECT status, COUNT(*) as count FROM members " +
            "WHERE is_deleted = 0 GROUP BY status")
    List<Map<String, Object>> selectStatusDistribution();

    @Select("SELECT * FROM members " +
            "WHERE user_id = #{userId} AND is_deleted = 0 " +
            "ORDER BY expiry_time DESC LIMIT 1")
    Member selectLatestByUserId(Long userId);

}
