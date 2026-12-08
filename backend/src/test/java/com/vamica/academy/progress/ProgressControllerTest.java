package com.vamica.academy.progress;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class ProgressControllerTest {
    private ProgressRepository progressRepository;
    private ProgressController controller;
    private Authentication authentication;

    @BeforeEach
    void setUp() {
        progressRepository = mock(ProgressRepository.class);
        controller = new ProgressController(progressRepository);
        authentication = mock(Authentication.class);
        when(authentication.getName()).thenReturn("learner-1");
    }

    @Test
    void returnsEmptyEnglishProgressForANewLearner() {
        when(progressRepository.findByUserId("learner-1")).thenReturn(Optional.empty());

        ProgressController.EnglishProgressView result = controller.getEnglishProgress(authentication);

        assertTrue(result.practicedSentences().isEmpty());
        assertTrue(result.practicedScenarios().isEmpty());
        assertTrue(result.practicedPatterns().isEmpty());
        assertTrue(result.completedChallengeDays().isEmpty());
        assertFalse(result.speakingTestCompleted());
    }

    @Test
    void savesEnglishProgressForTheAuthenticatedLearner() {
        Progress existingProgress = new Progress("learner-1");
        existingProgress.getCompletedLessons().add("java-basics");
        when(progressRepository.findByUserId("learner-1")).thenReturn(Optional.of(existingProgress));
        when(progressRepository.save(any(Progress.class))).thenAnswer(invocation -> invocation.getArgument(0));
        ProgressController.EnglishProgressRequest request = new ProgressController.EnglishProgressRequest(
                Set.of(1, 20, 300), Set.of(2, 12), Set.of(4, 20), Set.of(1, 15), true);

        ProgressController.EnglishProgressView result = controller.updateEnglishProgress(request, authentication);

        assertEquals(Set.of(1, 20, 300), result.practicedSentences());
        assertEquals(Set.of(2, 12), result.practicedScenarios());
        assertEquals(Set.of(4, 20), result.practicedPatterns());
        assertEquals(Set.of(1, 15), result.completedChallengeDays());
        assertTrue(result.speakingTestCompleted());
        assertTrue(existingProgress.getCompletedLessons().contains("java-basics"));
        verify(progressRepository).findByUserId("learner-1");
        verify(progressRepository).save(any(Progress.class));
    }

    @Test
    void rejectsEnglishProgressIdsOutsideTheirValidRanges() {
        ProgressController.EnglishProgressRequest request = new ProgressController.EnglishProgressRequest(
                Set.of(301), Set.of(1), Set.of(1), Set.of(1), false);

        ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                () -> controller.updateEnglishProgress(request, authentication));

        assertEquals(HttpStatus.BAD_REQUEST, exception.getStatusCode());
    }
}
