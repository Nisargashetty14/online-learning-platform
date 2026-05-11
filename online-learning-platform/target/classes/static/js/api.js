(function (global) {
  const base = "";

  async function request(path, options = {}) {
    const res = await fetch(base + path, {
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      ...options,
    });
    if (res.status === 204) return null;
    const text = await res.text();
    let data = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }
    }
    if (!res.ok) {
      const msg =
        data && typeof data === "object" && data.error
          ? data.error
          : `Request failed (${res.status})`;
      throw new Error(msg);
    }
    return data;
  }

  global.OlpApi = {
    featuredCourses() {
      return request("/api/courses/featured");
    },
    listCourses(params = {}) {
      const q = new URLSearchParams();
      if (params.search) q.set("search", params.search);
      if (params.featured) q.set("featured", "true");
      const suffix = q.toString() ? "?" + q.toString() : "";
      return request("/api/courses" + suffix);
    },
    getCourse(id) {
      return request("/api/courses/" + encodeURIComponent(id));
    },
    mockLogin(username, displayName) {
      return request("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ username, displayName }),
      });
    },
    createCourse(body) {
      return request("/api/admin/courses", {
        method: "POST",
        body: JSON.stringify(body),
      });
    },
    updateCourse(id, body) {
      return request("/api/admin/courses/" + encodeURIComponent(id), {
        method: "PUT",
        body: JSON.stringify(body),
      });
    },
    deleteCourse(id) {
      return request("/api/admin/courses/" + encodeURIComponent(id), {
        method: "DELETE",
      });
    },
    addLesson(courseId, body) {
      return request(
        "/api/admin/courses/" + encodeURIComponent(courseId) + "/lessons",
        {
          method: "POST",
          body: JSON.stringify(body),
        }
      );
    },
    updateLesson(courseId, lessonId, body) {
      return request(
        "/api/admin/courses/" +
          encodeURIComponent(courseId) +
          "/lessons/" +
          encodeURIComponent(lessonId),
        {
          method: "PUT",
          body: JSON.stringify(body),
        }
      );
    },
    deleteLesson(courseId, lessonId) {
      return request(
        "/api/admin/courses/" +
          encodeURIComponent(courseId) +
          "/lessons/" +
          encodeURIComponent(lessonId),
        {
          method: "DELETE",
        }
      );
    },
  };
})(typeof window !== "undefined" ? window : globalThis);
