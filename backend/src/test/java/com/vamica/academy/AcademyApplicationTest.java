package com.vamica.academy;

import com.vamica.academy.user.User;
import com.vamica.academy.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.DefaultApplicationArguments;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class AcademyApplicationTest {
    @Test
    void createsAndSavesConfiguredAdminWhenEmailDoesNotExist() throws Exception {
        UserRepository users = mock(UserRepository.class);
        BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
        String password = "a-unique-admin-password";
        when(users.findByEmail("admin@example.com")).thenReturn(Optional.empty());
        when(users.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        ApplicationRunner runner = new AcademyApplication().createInitialAdmin(
                users, passwordEncoder, " Admin@Example.com ", password);
        runner.run(new DefaultApplicationArguments(new String[0]));

        var savedUser = org.mockito.ArgumentCaptor.forClass(User.class);
        verify(users).save(savedUser.capture());
        assertEquals("admin@example.com", savedUser.getValue().getEmail());
        assertEquals("ADMIN", savedUser.getValue().getRole());
        assertTrue(passwordEncoder.matches(password, savedUser.getValue().getPasswordHash()));
    }
}
