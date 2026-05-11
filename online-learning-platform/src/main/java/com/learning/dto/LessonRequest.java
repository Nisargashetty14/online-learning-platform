package com.learning.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;

public record LessonRequest(
        @NotBlank String title,
        String summary,
        @PositiveOrZero int sortOrder,
        String videoUrl,
        @PositiveOrZero int durationMinutes
) {}
