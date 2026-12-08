package com.vamica.academy.password;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document("password_reset_requests")
public class PasswordResetRequest {
    @Id
    private String id;
    @Indexed
    private String userId;
    private String email;
    private String phone;
    @Indexed
    private Instant createdAt;
    private String status;

    public PasswordResetRequest() {}

    public PasswordResetRequest(String userId, String email, String phone, Instant createdAt, String status) {
        this.userId = userId;
        this.email = email;
        this.phone = phone;
        this.createdAt = createdAt;
        this.status = status;
    }

    public String getId() { return id; }
    public String getUserId() { return userId; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public Instant getCreatedAt() { return createdAt; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
