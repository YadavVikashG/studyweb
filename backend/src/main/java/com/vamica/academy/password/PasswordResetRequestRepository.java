package com.vamica.academy.password;

import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface PasswordResetRequestRepository extends MongoRepository<PasswordResetRequest, String> {
    List<PasswordResetRequest> findTop50ByOrderByCreatedAtDesc();
    List<PasswordResetRequest> findByUserId(String userId);
}
