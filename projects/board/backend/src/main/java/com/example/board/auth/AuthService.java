package com.example.board.auth;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Locale;

import com.example.board.auth.AuthController.AuthResponse;
import com.example.board.auth.AuthController.LoginRequest;
import com.example.board.auth.AuthController.RegisterRequest;
import com.example.board.auth.AuthController.UserResponse;
import com.example.board.common.ApiException;
import com.example.board.user.User;
import com.example.board.user.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
    /** BCrypt 只支援 72 bytes 以內的密碼。 */
    private static final int MAX_PASSWORD_BYTES = 72;

    private final UserRepository users;
    private final PasswordEncoder passwords;
    private final JwtEncoder jwtEncoder;
    private final Duration ttl;

    AuthService(UserRepository users, PasswordEncoder passwords, JwtEncoder jwtEncoder,
            @Value("${app.jwt.ttl}") Duration ttl) {
        this.users = users;
        this.passwords = passwords;
        this.jwtEncoder = jwtEncoder;
        this.ttl = ttl;
    }

    public AuthResponse register(RegisterRequest request) {
        if (request.password().getBytes(StandardCharsets.UTF_8).length > MAX_PASSWORD_BYTES) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "密碼過長");
        }
        String email = normalize(request.email());
        if (users.existsByEmail(email)) {
            throw emailTaken();
        }
        try {
            return respond(users.save(
                    new User(request.name().strip(), email, passwords.encode(request.password()))));
        } catch (DataIntegrityViolationException e) {
            // 兩個請求同時註冊同一個 email 時，由資料庫的 unique 限制擋下
            throw emailTaken();
        }
    }

    public AuthResponse login(LoginRequest request) {
        return users.findByEmail(normalize(request.email()))
                .filter(user -> passwords.matches(request.password(), user.getPasswordHash()))
                .map(this::respond)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "email 或密碼錯誤"));
    }

    public User currentUser(Jwt jwt) {
        return users.findById(userId(jwt))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "請重新登入"));
    }

    public static Long userId(Jwt jwt) {
        return Long.valueOf(jwt.getSubject());
    }

    private AuthResponse respond(User user) {
        Instant now = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .subject(user.getId().toString())
                .issuedAt(now)
                .expiresAt(now.plus(ttl))
                .build();
        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
        String token = jwtEncoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
        return new AuthResponse(token, UserResponse.from(user));
    }

    private static String normalize(String email) {
        return email.strip().toLowerCase(Locale.ROOT);
    }

    private static ApiException emailTaken() {
        return new ApiException(HttpStatus.CONFLICT, "email 已存在");
    }
}
