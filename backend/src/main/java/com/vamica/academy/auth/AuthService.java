package com.vamica.academy.auth;

import com.vamica.academy.auth.AuthDtos.AuthResponse;
import com.vamica.academy.auth.AuthDtos.ForgotPasswordRequest;
import com.vamica.academy.auth.AuthDtos.LoginRequest;
import com.vamica.academy.auth.AuthDtos.RegisterRequest;
import com.vamica.academy.auth.AuthDtos.ResetPasswordRequest;
import com.vamica.academy.auth.AuthDtos.MessageResponse;
import com.vamica.academy.password.PasswordResetRequest;
import com.vamica.academy.password.PasswordResetRequestRepository;
import com.vamica.academy.password.PasswordResetToken;
import com.vamica.academy.password.PasswordResetTokenRepository;
import com.vamica.academy.user.User;
import com.vamica.academy.user.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.FindAndModifyOptions;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.Locale;
import java.util.Objects;

@Service
public class AuthService {
    private final UserRepository users;
    private final PasswordResetRequestRepository requests;
    private final PasswordResetTokenRepository tokens;
    private final MongoTemplate mongoTemplate;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final long resetExpirationMinutes;
    private final String frontendUrl;
    private final SecureRandom secureRandom = new SecureRandom();

    public AuthService(
            UserRepository users,
            PasswordResetRequestRepository requests,
            PasswordResetTokenRepository tokens,
            MongoTemplate mongoTemplate,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            @Value("${app.reset.expiration-minutes:30}") long resetExpirationMinutes,
            @Value("${app.frontend-url}") String frontendUrl) {
        this.users = users;
        this.requests = requests;
        this.tokens = tokens;
        this.mongoTemplate = mongoTemplate;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.resetExpirationMinutes = resetExpirationMinutes;
        this.frontendUrl = frontendUrl;
    }

    public AuthResponse register(RegisterRequest input) {
        String email = normalizeEmail(input.email());
        if (users.findByEmail(email).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }
        User user = users.save(new User(email, normalizePhone(input.phone()),
                passwordEncoder.encode(input.password()), "USER", Instant.now()));
        return authResponse(user);
    }

    public AuthResponse login(LoginRequest input) {
        User user = users.findByEmail(normalizeEmail(input.email()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Email or password is incorrect."));
        if (!passwordEncoder.matches(input.password(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Email or password is incorrect.");
        }
        return authResponse(user);
    }

    public MessageResponse requestPasswordReset(ForgotPasswordRequest input) {
        String contact = input.contact().trim();
        users.findByEmail(normalizeEmail(contact)).or(() -> users.findFirstByPhone(contact)).ifPresent(user ->
                requests.save(new PasswordResetRequest(user.getId(), user.getEmail(), user.getPhone(), Instant.now(), "PENDING")));
        return new MessageResponse("If an account matches those details, the admin has been notified.");
    }

    public String createResetLink(PasswordResetRequest request) {
        byte[] randomToken = new byte[32];
        secureRandom.nextBytes(randomToken);
        String rawToken = Base64.getUrlEncoder().withoutPadding().encodeToString(randomToken);
        var requestIds = requests.findByUserId(request.getUserId()).stream()
                .map(PasswordResetRequest::getId)
                .filter(Objects::nonNull)
                .toList();
        if (!requestIds.isEmpty()) {
            mongoTemplate.updateMulti(
                    Query.query(Criteria.where("requestId").in(requestIds).and("used").is(false)),
                    new Update().set("used", true),
                    PasswordResetToken.class);
        }
        tokens.save(new PasswordResetToken(sha256(rawToken), request.getId(),
                Instant.now().plusSeconds(resetExpirationMinutes * 60), false));
        request.setStatus("LINK_GENERATED");
        requests.save(request);
        return frontendUrl + "/reset-password?token=" + rawToken;
    }

    public MessageResponse resetPassword(ResetPasswordRequest input) {
        String hash = sha256(input.token());
        PasswordResetToken resetToken = mongoTemplate.findAndModify(
                        Query.query(Criteria.where("tokenHash").is(hash)
                                .and("used").is(false)
                                .and("expiresAt").gt(Instant.now())),
                        new Update().set("used", true),
                        FindAndModifyOptions.options().returnNew(true),
                        PasswordResetToken.class);
        if (resetToken == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This reset link is invalid or expired.");
        }
        PasswordResetRequest request = requests.findById(resetToken.getRequestId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "This reset link is invalid or expired."));
        User user = users.findById(request.getUserId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "This reset link is invalid or expired."));
        user.setPasswordHash(passwordEncoder.encode(input.password()));
        users.save(user);
        request.setStatus("COMPLETED");
        requests.save(request);
        return new MessageResponse("Password updated. You can now sign in.");
    }

    private AuthResponse authResponse(User user) {
        return new AuthResponse(jwtService.issue(user), user.getEmail(), user.getRole());
    }

    private static String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private static String normalizePhone(String phone) {
        return phone == null || phone.isBlank() ? null : phone.trim();
    }

    private static String sha256(String value) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8));
            return Base64.getUrlEncoder().withoutPadding().encodeToString(digest);
        } catch (java.security.NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 is unavailable.", exception);
        }
    }
}
