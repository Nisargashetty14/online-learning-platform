package com.learning.dto;

import java.util.List;

public record CourseDetailDto(
        Long id,
        String title,
        String description,
        double durationHours,
        boolean featured,
        String imageUrl,
        List<LessonDto> lessons
) {}
