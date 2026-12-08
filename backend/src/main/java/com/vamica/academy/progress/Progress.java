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
    private Set<Integer> practicedEnglishSentences = new LinkedHashSet<>();
    private Set<Integer> practicedEnglishScenarios = new LinkedHashSet<>();
    private Set<Integer> practicedEnglishPatterns = new LinkedHashSet<>();
    private Set<Integer> completedEnglishChallengeDays = new LinkedHashSet<>();
    private boolean englishSpeakingTestCompleted;
    private int streak;
    private LocalDate lastStudyDate;
    private Instant updatedAt;

    public Progress() {}
    public Progress(String userId) { this.userId = userId; }
    public String getUserId() { return userId; }
    public Set<String> getCompletedLessons() { return completedLessons; }
    public Set<Integer> getPracticedEnglishSentences() {
        if (practicedEnglishSentences == null) practicedEnglishSentences = new LinkedHashSet<>();
        return practicedEnglishSentences;
    }
    public Set<Integer> getPracticedEnglishScenarios() {
        if (practicedEnglishScenarios == null) practicedEnglishScenarios = new LinkedHashSet<>();
        return practicedEnglishScenarios;
    }
    public Set<Integer> getPracticedEnglishPatterns() {
        if (practicedEnglishPatterns == null) practicedEnglishPatterns = new LinkedHashSet<>();
        return practicedEnglishPatterns;
    }
    public Set<Integer> getCompletedEnglishChallengeDays() {
        if (completedEnglishChallengeDays == null) completedEnglishChallengeDays = new LinkedHashSet<>();
        return completedEnglishChallengeDays;
    }
    public boolean isEnglishSpeakingTestCompleted() { return englishSpeakingTestCompleted; }
    public int getStreak() { return streak; }
    public LocalDate getLastStudyDate() { return lastStudyDate; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setLastStudyDate(LocalDate lastStudyDate) { this.lastStudyDate = lastStudyDate; }
    public void setStreak(int streak) { this.streak = streak; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
    public void setPracticedEnglishSentences(Set<Integer> practicedEnglishSentences) {
        this.practicedEnglishSentences = new LinkedHashSet<>(practicedEnglishSentences);
    }
    public void setPracticedEnglishScenarios(Set<Integer> practicedEnglishScenarios) {
        this.practicedEnglishScenarios = new LinkedHashSet<>(practicedEnglishScenarios);
    }
    public void setPracticedEnglishPatterns(Set<Integer> practicedEnglishPatterns) {
        this.practicedEnglishPatterns = new LinkedHashSet<>(practicedEnglishPatterns);
    }
    public void setCompletedEnglishChallengeDays(Set<Integer> completedEnglishChallengeDays) {
        this.completedEnglishChallengeDays = new LinkedHashSet<>(completedEnglishChallengeDays);
    }
    public void setEnglishSpeakingTestCompleted(boolean englishSpeakingTestCompleted) {
        this.englishSpeakingTestCompleted = englishSpeakingTestCompleted;
    }
}
