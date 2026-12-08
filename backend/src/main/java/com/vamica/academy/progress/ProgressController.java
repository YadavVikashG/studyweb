package com.vamica.academy.progress;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Set;

@RestController
@RequestMapping("/api/progress")
public class ProgressController {
    private static final Set<String> LESSON_IDS = Set.of(
            "java-basics", "java-control-flow", "java-methods", "java-arrays",
            "java-oop", "java-exceptions", "java-collections", "java-review",
            "html-css", "css-foundations", "responsive-tailwind", "javascript",
            "javascript-data", "dom-events", "async-fetch", "react-basics",
            "react-components", "react-hooks", "react-router-forms", "react-api", "frontend-project",
            "sql-basics", "sql-crud", "sql-joins", "sql-aggregation", "postgres-indexes", "database-design",
            "java-advanced", "maven-spring", "spring-boot", "spring-rest", "spring-layers",
            "spring-jpa", "spring-crud", "spring-security", "validation-errors", "backend-project",
            "complexity", "dsa-array-string", "search-sort", "linked-lists", "stacks-queues",
            "hashmap-recursion", "trees-graphs", "testing-git-solid",
            "project-planning", "employee-management", "employee-ui", "employee-api", "persistence",
            "auth-roles", "inventory-project", "manufacturing-project", "testing-deploy",
            "resume-portfolio", "java-spring-interview", "frontend-sql-interview",
            "dsa-assessment", "hr-communication", "final-mock");
    private final ProgressRepository progressRepository;

    public ProgressController(ProgressRepository progressRepository) {
        this.progressRepository = progressRepository;
    }

    @GetMapping
    public ProgressView getProgress(Authentication authentication) {
        Progress progress = progressRepository.findByUserId(authentication.getName())
                .orElseGet(() -> new Progress(authentication.getName()));
        return view(progress);
    }

    @PostMapping("/{lessonId}/complete")
    public ProgressView completeLesson(@PathVariable String lessonId, Authentication authentication) {
        if (!LESSON_IDS.contains(lessonId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown lesson.");
        }
        Progress progress = progressRepository.findByUserId(authentication.getName())
                .orElseGet(() -> new Progress(authentication.getName()));
        LocalDate today = LocalDate.now();
        if (!progress.getCompletedLessons().contains(lessonId)) {
            LocalDate previous = progress.getLastStudyDate();
            int streak = previous == null ? 1
                    : previous.equals(today) ? progress.getStreak()
                    : previous.equals(today.minusDays(1)) ? progress.getStreak() + 1 : 1;
            progress.getCompletedLessons().add(lessonId);
            progress.setStreak(streak);
            progress.setLastStudyDate(today);
            progress.setUpdatedAt(Instant.now());
        }
        return view(progressRepository.save(progress));
    }

    private static ProgressView view(Progress progress) {
        return new ProgressView(progress.getCompletedLessons(), progress.getStreak(), progress.getUpdatedAt());
    }

    public record ProgressView(Set<String> completedLessons, int streak, Instant updatedAt) {}
}
