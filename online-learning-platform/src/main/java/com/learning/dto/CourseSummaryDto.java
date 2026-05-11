package com.learning.dto;

public record CourseSummaryDto(
        Long id,
        String title,
        String description,
        double durationHours,
        boolean featured,
        String imageUrl,
        int lessonCount
) {}
