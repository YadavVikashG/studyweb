package com.vamica.academy;

import com.vamica.academy.user.User;
import com.vamica.academy.user.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Instant;
import java.util.Locale;

@SpringBootApplication
public class AcademyApplication {
    public static void main(String[] args) {
        SpringApplication.run(AcademyApplication.class, args);
    }

    @Bean
    ApplicationRunner createInitialAdmin(
            UserRepository users,
            PasswordEncoder passwordEncoder,
            @Value("${app.admin.email:}") String adminEmail,
            @Value("${app.admin.password:}") String adminPassword) {
        return args -> {
            if (adminEmail.isBlank() && adminPassword.isBlank()) return;
            if (adminEmail.isBlank() || adminPassword.length() < 12) {
                throw new IllegalStateException("Set ADMIN_EMAIL and an ADMIN_PASSWORD of at least 12 characters.");
            }
            String normalizedEmail = adminEmail.trim().toLowerCase(Locale.ROOT);
            var existingAdmin = users.findByEmail(normalizedEmail);
            if (existingAdmin.isEmpty()) {
                users.save(new User(normalizedEmail, null, passwordEncoder.encode(adminPassword), "ADMIN", Instant.now()));
                return;
            }
            User configuredAdmin = existingAdmin.get();
            if (!configuredAdmin.getRole().equals("ADMIN")) {
                configuredAdmin.setRole("ADMIN");
                configuredAdmin.setPasswordHash(passwordEncoder.encode(adminPassword));
                users.save(configuredAdmin);
            }
        };
    }
}
