package com.vamica.academy.password;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document("password_reset_tokens")
public class PasswordResetToken {
    @Id
    private String id;
    @Indexed(unique = true)
    private String tokenHash;
    private String requestId;
    @Indexed(expireAfter = "0s")
    private Instant expiresAt;
    private boolean used;

    public PasswordResetToken() {}

    public PasswordResetToken(String tokenHash, String requestId, Instant expiresAt, boolean used) {
        this.tokenHash = tokenHash;
        this.requestId = requestId;
        this.expiresAt = expiresAt;
        this.used = used;
    }

    public String getRequestId() { return requestId; }
    public boolean isUsed() { return used; }
    public void setUsed(boolean used) { this.used = used; }
}
