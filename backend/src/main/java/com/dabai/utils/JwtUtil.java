package com.dabai.utils;

import com.auth0.jwt.JWT;
import com.auth0.jwt.algorithms.Algorithm;
import com.auth0.jwt.exceptions.JWTVerificationException;
import com.auth0.jwt.interfaces.DecodedJWT;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.Date;

@Slf4j
@Component
public class JwtUtil {

    @Value("${jwt.secret}")
    private String secret;

    @Value("${jwt.expiration}")
    private Long expiration;

    private static final String ADMIN_ID_CLAIM = "adminId";
    private static final String USER_ID_CLAIM = "userId";
    private static final String USERNAME_CLAIM = "username";
    private static final String ROLE_CLAIM = "role";

    public String generateAdminToken(Long adminId, String username, String role) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + expiration);

        return JWT.create()
                .withClaim(ADMIN_ID_CLAIM, adminId)
                .withClaim(USERNAME_CLAIM, username)
                .withClaim(ROLE_CLAIM, role)
                .withIssuedAt(now)
                .withExpiresAt(expiryDate)
                .sign(Algorithm.HMAC256(secret));
    }

    public String generateUserToken(Long userId, String phone, String role) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + expiration);

        return JWT.create()
                .withClaim(USER_ID_CLAIM, userId)
                .withClaim(USERNAME_CLAIM, phone)
                .withClaim(ROLE_CLAIM, role)
                .withIssuedAt(now)
                .withExpiresAt(expiryDate)
                .sign(Algorithm.HMAC256(secret));
    }

    public DecodedJWT verifyToken(String token) {
        try {
            return JWT.require(Algorithm.HMAC256(secret))
                    .build()
                    .verify(token);
        } catch (JWTVerificationException e) {
            log.error("JWT验证失败: {}", e.getMessage());
            throw new RuntimeException("Token无效或已过期");
        }
    }

    public Long getAdminId(String token) {
        return verifyToken(token).getClaim(ADMIN_ID_CLAIM).asLong();
    }

    public Long getUserId(String token) {
        return verifyToken(token).getClaim(USER_ID_CLAIM).asLong();
    }

    public String getUsername(String token) {
        return verifyToken(token).getClaim(USERNAME_CLAIM).asString();
    }

    public String getRole(String token) {
        return verifyToken(token).getClaim(ROLE_CLAIM).asString();
    }

    public boolean isAdmin(String token) {
        String role = getRole(token);
        return "admin".equals(role);
    }

    public boolean isUser(String token) {
        String role = getRole(token);
        return "user".equals(role);
    }

}
