package com.vamica.academy.progress;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.time.LocalDate;
import java.util.LinkedHashSet;
import java.util.Set;

@Document("progress")
public class Progress {
    @Id
    private String id;
    @Indexed(unique = true)
    private String userId;
    private Set<String> completedLessons = new LinkedHashSet<>();
    private int streak;
    private LocalDate lastStudyDate;
    private Instant updatedAt;

    public Progress() {}
    public Progress(String userId) { this.userId = userId; }
    public String getUserId() { return userId; }
    public Set<String> getCompletedLessons() { return completedLessons; }
    public int getStreak() { return streak; }
    public LocalDate getLastStudyDate() { return lastStudyDate; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setLastStudyDate(LocalDate lastStudyDate) { this.lastStudyDate = lastStudyDate; }
    public void setStreak(int streak) { this.streak = streak; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
