package com.learning.config;

import com.learning.entity.Course;
import com.learning.entity.Lesson;
import com.learning.repository.CourseRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Seeds demo courses on first run when the database is empty.
 */
@Configuration
public class SampleCourseDataLoader {

    /** Public sample MP4 (Big Buck Bunny clip) for lesson video demos */
    public static final String SAMPLE_VIDEO =
            "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";

    @Bean
    CommandLineRunner loadCourses(CourseRepository courseRepository) {
        return args -> {
            if (courseRepository.count() > 0) {
                return;
            }

            Course javaBasics = new Course();
            javaBasics.setTitle("Java Foundations");
            javaBasics.setDescription(
                    "Variables, control flow, OOP basics, and collections — a gentle path into Java.");
            javaBasics.setDurationHours(12);
            javaBasics.setFeatured(true);
            javaBasics.setImageUrl(
                    "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&q=80");
            addLesson(javaBasics, "Hello Java", "JDK, IDE, and your first program", 0, 25);
            addLesson(javaBasics, "Types and Operators", "Primitives, strings, and expressions", 1, 35);
            addLesson(javaBasics, "Classes and Objects", "Modeling data with fields and methods", 2, 45);

            Course springWeb = new Course();
            springWeb.setTitle("Spring Web Essentials");
            springWeb.setDescription(
                    "Build REST APIs and web layers with Spring MVC and validation.");
            springWeb.setDurationHours(18);
            springWeb.setFeatured(true);
            springWeb.setImageUrl(
                    "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&q=80");
            addLesson(springWeb, "Spring Boot setup", "Projects, beans, and auto-configuration", 0, 30);
            addLesson(springWeb, "Controllers & JSON", "Mapping requests and returning DTOs", 1, 40);
            addLesson(springWeb, "Persistence overview", "JPA entities and repositories", 2, 50);

            Course uiUx = new Course();
            uiUx.setTitle("UI/UX for Developers");
            uiUx.setDescription(
                    "Layout, typography, accessibility, and responsive patterns you can ship.");
            uiUx.setDurationHours(8);
            uiUx.setFeatured(false);
            uiUx.setImageUrl(
                    "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&q=80");
            addLesson(uiUx, "Visual hierarchy", "Spacing, contrast, and scanning patterns", 0, 20);
            addLesson(uiUx, "Responsive layout", "Flexbox, grids, and breakpoints", 1, 35);

            courseRepository.save(javaBasics);
            courseRepository.save(springWeb);
            courseRepository.save(uiUx);
        };
    }

    private static void addLesson(Course course, String title, String summary, int order, int minutes) {
        Lesson l = new Lesson();
        l.setTitle(title);
        l.setSummary(summary);
        l.setSortOrder(order);
        l.setDurationMinutes(minutes);
        l.setVideoUrl(SAMPLE_VIDEO);
        course.addLesson(l);
    }
}
