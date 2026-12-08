package com.vamica.academy.admin;

import com.vamica.academy.auth.AuthService;
import com.vamica.academy.password.PasswordResetRequest;
import com.vamica.academy.password.PasswordResetRequestRepository;
import org.springframework.http.HttpStatus;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private final PasswordResetRequestRepository requests;
    private final AuthService authService;
    private final long resetExpirationMinutes;

    public AdminController(
            PasswordResetRequestRepository requests,
            AuthService authService,
            @Value("${app.reset.expiration-minutes:30}") long resetExpirationMinutes) {
        this.requests = requests;
        this.authService = authService;
        this.resetExpirationMinutes = resetExpirationMinutes;
    }

    @GetMapping("/password-reset-requests")
    public List<ResetRequestView> requests() {
        return requests.findTop50ByOrderByCreatedAtDesc().stream()
                .map(request -> new ResetRequestView(request.getId(), request.getEmail(), request.getPhone(),
                        request.getCreatedAt(), request.getStatus()))
                .toList();
    }

    @PostMapping("/password-reset-requests/{id}/link")
    public ResetLinkResponse createResetLink(@PathVariable String id) {
        PasswordResetRequest request = requests.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Reset request not found."));
        if (request.getStatus().equals("COMPLETED")) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This request has already been completed.");
        }
        return new ResetLinkResponse(authService.createResetLink(request),
                Instant.now().plusSeconds(resetExpirationMinutes * 60));
    }

    public record ResetRequestView(String id, String email, String phone, Instant createdAt, String status) {}
    public record ResetLinkResponse(String resetUrl, Instant expiresAt) {}
}
