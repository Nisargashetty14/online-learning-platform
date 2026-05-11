package com.learning.web;

import com.learning.dto.CourseDetailDto;
import com.learning.dto.CourseRequest;
import com.learning.dto.CourseSummaryDto;
import com.learning.dto.LessonRequest;
import com.learning.service.CourseService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class CourseApiController {

    private final CourseService courseService;

    public CourseApiController(CourseService courseService) {
        this.courseService = courseService;
    }

    @GetMapping("/courses")
    public List<CourseSummaryDto> listCourses(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Boolean featured
    ) {
        return courseService.listAll(search, featured);
    }

    @GetMapping("/courses/featured")
    public List<CourseSummaryDto> featured() {
        return courseService.listFeatured();
    }

    @GetMapping("/courses/{id}")
    public CourseDetailDto getCourse(@PathVariable Long id) {
        return courseService.getById(id);
    }

    /** Mock authentication: accepts any non-blank username; no server session. */
    @PostMapping("/auth/login")
    public Map<String, Object> mockLogin(@RequestBody Map<String, String> body) {
        String username = body.getOrDefault("username", "").trim();
        String displayName = body.getOrDefault("displayName", username).trim();
        if (username.isEmpty()) {
            throw new IllegalArgumentException("username required");
        }
        return Map.of(
                "ok", true,
                "username", username,
                "displayName", displayName.isEmpty() ? username : displayName
        );
    }

    @PostMapping("/admin/courses")
    @ResponseStatus(HttpStatus.CREATED)
    public CourseDetailDto createCourse(@Valid @RequestBody CourseRequest req) {
        return courseService.create(req);
    }

    @PutMapping("/admin/courses/{id}")
    public CourseDetailDto updateCourse(@PathVariable Long id, @Valid @RequestBody CourseRequest req) {
        return courseService.update(id, req);
    }

    @DeleteMapping("/admin/courses/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteCourse(@PathVariable Long id) {
        courseService.delete(id);
    }

    @PostMapping("/admin/courses/{courseId}/lessons")
    @ResponseStatus(HttpStatus.CREATED)
    public CourseDetailDto addLesson(
            @PathVariable Long courseId,
            @Valid @RequestBody LessonRequest req
    ) {
        return courseService.addLesson(courseId, req);
    }

    @PutMapping("/admin/courses/{courseId}/lessons/{lessonId}")
    public CourseDetailDto updateLesson(
            @PathVariable Long courseId,
            @PathVariable Long lessonId,
            @Valid @RequestBody LessonRequest req
    ) {
        return courseService.updateLesson(courseId, lessonId, req);
    }

    @DeleteMapping("/admin/courses/{courseId}/lessons/{lessonId}")
    public CourseDetailDto deleteLesson(
            @PathVariable Long courseId,
            @PathVariable Long lessonId
    ) {
        return courseService.deleteLesson(courseId, lessonId);
    }
}
