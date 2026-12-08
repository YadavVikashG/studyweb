package com.vamica.academy.auth;

import com.vamica.academy.auth.AuthDtos.ForgotPasswordRequest;
import com.vamica.academy.auth.AuthDtos.MessageResponse;
import com.vamica.academy.auth.AuthDtos.ResetPasswordRequest;
import com.vamica.academy.password.PasswordResetRequest;
import com.vamica.academy.password.PasswordResetRequestRepository;
import com.vamica.academy.password.PasswordResetToken;
import com.vamica.academy.password.PasswordResetTokenRepository;
import com.vamica.academy.user.User;
import com.vamica.academy.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.data.mongodb.core.FindAndModifyOptions;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.time.Instant;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

class AuthServiceTest {
    private UserRepository users;
    private PasswordResetRequestRepository requests;
    private PasswordResetTokenRepository tokens;
    private MongoTemplate mongoTemplate;
    private BCryptPasswordEncoder passwordEncoder;
    private AuthService authService;

    @BeforeEach
    void setUp() {
        users = mock(UserRepository.class);
        requests = mock(PasswordResetRequestRepository.class);
        tokens = mock(PasswordResetTokenRepository.class);
        mongoTemplate = mock(MongoTemplate.class);
        passwordEncoder = new BCryptPasswordEncoder();
        authService = new AuthService(users, requests, tokens, mongoTemplate, passwordEncoder,
                new JwtService("a-test-secret-that-is-at-least-32-bytes-long", 24), 30, "http://localhost:5173");
    }

    @Test
    void forgotPasswordUsesSameResponseWhenNoAccountMatches() {
        when(users.findByEmail("missing@example.com")).thenReturn(Optional.empty());
        when(users.findFirstByPhone("missing@example.com")).thenReturn(Optional.empty());

        MessageResponse response = authService.requestPasswordReset(new ForgotPasswordRequest("missing@example.com"));

        assertEquals("If an account matches those details, the admin has been notified.", response.message());
        verifyNoInteractions(requests);
    }

    @Test
    void resetPasswordConsumesTokenAtomicallyAndStoresOnlyPasswordHash() {
        PasswordResetToken token = new PasswordResetToken("stored-hash", "request-1", Instant.now().plusSeconds(1200), false);
        PasswordResetRequest resetRequest = new PasswordResetRequest(
                "user-1", "learner@example.com", null, Instant.now(), "LINK_GENERATED");
        User user = new User("learner@example.com", null, "old-hash", "USER", Instant.now());
        when(mongoTemplate.findAndModify(any(Query.class), any(Update.class), any(FindAndModifyOptions.class),
                eq(PasswordResetToken.class))).thenReturn(token);
        when(requests.findById("request-1")).thenReturn(Optional.of(resetRequest));
        when(users.findById("user-1")).thenReturn(Optional.of(user));
        when(users.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        MessageResponse response = authService.resetPassword(new ResetPasswordRequest("raw-token", "new-password"));

        assertEquals("Password updated. You can now sign in.", response.message());
        assertTrue(passwordEncoder.matches("new-password", user.getPasswordHash()));
        assertEquals("COMPLETED", resetRequest.getStatus());
        verify(mongoTemplate).findAndModify(any(Query.class), any(Update.class), any(FindAndModifyOptions.class),
                eq(PasswordResetToken.class));
    }

    @Test
    void createResetLinkInvalidatesEarlierLinksForTheSameUser() {
        PasswordResetRequest earlierRequest = new PasswordResetRequest(
                "user-1", "learner@example.com", null, Instant.now(), "LINK_GENERATED");
        PasswordResetRequest currentRequest = new PasswordResetRequest(
                "user-1", "learner@example.com", null, Instant.now(), "PENDING");
        org.springframework.test.util.ReflectionTestUtils.setField(earlierRequest, "id", "request-1");
        org.springframework.test.util.ReflectionTestUtils.setField(currentRequest, "id", "request-2");
        when(requests.findByUserId("user-1")).thenReturn(java.util.List.of(earlierRequest, currentRequest));

        String resetUrl = authService.createResetLink(currentRequest);

        assertTrue(resetUrl.startsWith("http://localhost:5173/reset-password?token="));
        assertEquals("LINK_GENERATED", currentRequest.getStatus());
        verify(mongoTemplate).updateMulti(any(Query.class), any(Update.class), eq(PasswordResetToken.class));
        verify(tokens).save(any(PasswordResetToken.class));
    }
}
