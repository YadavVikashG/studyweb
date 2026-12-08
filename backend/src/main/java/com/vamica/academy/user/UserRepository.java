package com.vamica.academy.user;

import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends MongoRepository<User, String> {
    Optional<User> findByEmail(String email);
    Optional<User> findFirstByPhone(String phone);
    List<User> findByRoleOrderByEmailAsc(String role);
}
