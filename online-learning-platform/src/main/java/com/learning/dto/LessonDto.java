package com.learning.dto;

public record LessonDto(
        Long id,
        String title,
        String summary,
        int sortOrder,
        String videoUrl,
        int durationMinutes
) {}
