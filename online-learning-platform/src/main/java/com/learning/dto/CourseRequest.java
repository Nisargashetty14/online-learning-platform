package com.learning.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;

public record CourseRequest(
        @NotBlank String title,
        String description,
        @PositiveOrZero double durationHours,
        boolean featured,
        String imageUrl
) {}
