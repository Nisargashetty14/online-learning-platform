package com.learning.service;

import com.learning.dto.CourseDetailDto;
import com.learning.dto.CourseRequest;
import com.learning.dto.CourseSummaryDto;
import com.learning.dto.LessonDto;
import com.learning.dto.LessonRequest;
import com.learning.entity.Course;
import com.learning.entity.Lesson;
import com.learning.repository.CourseRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;

@Service
public class CourseService {

    private final CourseRepository courseRepository;

    public CourseService(CourseRepository courseRepository) {
        this.courseRepository = courseRepository;
    }

    @Transactional(readOnly = true)
    public List<CourseSummaryDto> listAll(String search, Boolean featuredOnly) {
        List<Course> courses;
        if (search != null && !search.isBlank()) {
            String pattern = "%" + search.trim().toLowerCase() + "%";
            courses = courseRepository.searchPattern(pattern);
        } else {
            courses = courseRepository.findAll();
        }
        if (Boolean.TRUE.equals(featuredOnly)) {
            courses = courses.stream().filter(Course::isFeatured).toList();
        }
        return courses.stream()
                .sorted(Comparator.comparing(Course::getTitle, String.CASE_INSENSITIVE_ORDER))
                .map(this::toSummary)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<CourseSummaryDto> listFeatured() {
        return courseRepository.findByFeaturedTrue().stream()
                .sorted(Comparator.comparing(Course::getTitle, String.CASE_INSENSITIVE_ORDER))
                .map(this::toSummary)
                .toList();
    }

    @Transactional(readOnly = true)
    public CourseDetailDto getById(Long id) {
        Course c = courseRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Course not found: " + id));
        return toDetail(c);
    }

    @Transactional
    public CourseDetailDto create(CourseRequest req) {
        Course c = new Course();
        apply(c, req);
        c = courseRepository.save(c);
        return toDetail(courseRepository.findById(c.getId()).orElseThrow());
    }

    @Transactional
    public CourseDetailDto update(Long id, CourseRequest req) {
        Course c = courseRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Course not found: " + id));
        apply(c, req);
        courseRepository.save(c);
        return toDetail(courseRepository.findById(id).orElseThrow());
    }

    @Transactional
    public void delete(Long id) {
        if (!courseRepository.existsById(id)) {
            throw new NotFoundException("Course not found: " + id);
        }
        courseRepository.deleteById(id);
    }

    @Transactional
    public CourseDetailDto addLesson(Long courseId, LessonRequest req) {
        Course c = courseRepository.findById(courseId)
                .orElseThrow(() -> new NotFoundException("Course not found: " + courseId));
        Lesson l = new Lesson();
        l.setTitle(req.title());
        l.setSummary(req.summary());
        l.setSortOrder(req.sortOrder());
        l.setVideoUrl(req.videoUrl());
        l.setDurationMinutes(req.durationMinutes());
        c.addLesson(l);
        courseRepository.save(c);
        return toDetail(courseRepository.findById(courseId).orElseThrow());
    }

    @Transactional
    public CourseDetailDto updateLesson(Long courseId, Long lessonId, LessonRequest req) {
        Course c = courseRepository.findById(courseId)
                .orElseThrow(() -> new NotFoundException("Course not found: " + courseId));
        Lesson l = c.getLessons().stream()
                .filter(x -> x.getId().equals(lessonId))
                .findFirst()
                .orElseThrow(() -> new NotFoundException("Lesson not found: " + lessonId));
        l.setTitle(req.title());
        l.setSummary(req.summary());
        l.setSortOrder(req.sortOrder());
        l.setVideoUrl(req.videoUrl());
        l.setDurationMinutes(req.durationMinutes());
        courseRepository.save(c);
        return toDetail(courseRepository.findById(courseId).orElseThrow());
    }

    @Transactional
    public CourseDetailDto deleteLesson(Long courseId, Long lessonId) {
        Course c = courseRepository.findById(courseId)
                .orElseThrow(() -> new NotFoundException("Course not found: " + courseId));
        boolean removed = c.getLessons().removeIf(l -> l.getId().equals(lessonId));
        if (!removed) {
            throw new NotFoundException("Lesson not found: " + lessonId);
        }
        courseRepository.save(c);
        return toDetail(courseRepository.findById(courseId).orElseThrow());
    }

    private void apply(Course c, CourseRequest req) {
        c.setTitle(req.title());
        c.setDescription(req.description());
        c.setDurationHours(req.durationHours());
        c.setFeatured(req.featured());
        c.setImageUrl(req.imageUrl());
    }

    private CourseSummaryDto toSummary(Course c) {
        return new CourseSummaryDto(
                c.getId(),
                c.getTitle(),
                c.getDescription(),
                c.getDurationHours(),
                c.isFeatured(),
                c.getImageUrl(),
                c.getLessons().size()
        );
    }

    private CourseDetailDto toDetail(Course c) {
        List<LessonDto> lessons = c.getLessons().stream()
                .sorted(Comparator.comparingInt(Lesson::getSortOrder))
                .map(l -> new LessonDto(
                        l.getId(),
                        l.getTitle(),
                        l.getSummary(),
                        l.getSortOrder(),
                        l.getVideoUrl(),
                        l.getDurationMinutes()
                ))
                .toList();
        return new CourseDetailDto(
                c.getId(),
                c.getTitle(),
                c.getDescription(),
                c.getDurationHours(),
                c.isFeatured(),
                c.getImageUrl(),
                lessons
        );
    }
}
