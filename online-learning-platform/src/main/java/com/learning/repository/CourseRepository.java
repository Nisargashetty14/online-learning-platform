package com.learning.repository;

import com.learning.entity.Course;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CourseRepository extends JpaRepository<Course, Long> {

    List<Course> findByFeaturedTrue();

    @Query("SELECT c FROM Course c WHERE LOWER(c.title) LIKE :pattern " +
           "OR LOWER(c.description) LIKE :pattern")
    List<Course> searchPattern(@Param("pattern") String pattern);
}
