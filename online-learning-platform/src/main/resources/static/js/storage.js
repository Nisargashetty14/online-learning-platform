(function (global) {
  const K_USER = "olp_user";
  const K_ENROLL = "olp_enrollments";
  const K_PROGRESS = "olp_progress";

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  function writeJson(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  global.OlpStore = {
    getUser() {
      return readJson(K_USER, null);
    },
    setUser(user) {
      if (!user) localStorage.removeItem(K_USER);
      else writeJson(K_USER, user);
    },
    logout() {
      localStorage.removeItem(K_USER);
    },

    getEnrolledIds() {
      const list = readJson(K_ENROLL, []);
      return Array.isArray(list) ? list.map(Number) : [];
    },
    isEnrolled(courseId) {
      return this.getEnrolledIds().includes(Number(courseId));
    },
    enroll(courseId) {
      const id = Number(courseId);
      const ids = new Set(this.getEnrolledIds());
      ids.add(id);
      writeJson(K_ENROLL, [...ids]);
    },
    unenroll(courseId) {
      const id = Number(courseId);
      writeJson(
        K_ENROLL,
        this.getEnrolledIds().filter((x) => x !== id)
      );
      const prog = readJson(K_PROGRESS, {});
      delete prog[String(id)];
      writeJson(K_PROGRESS, prog);
    },

    getProgress(courseId) {
      const prog = readJson(K_PROGRESS, {});
      const key = String(courseId);
      const entry = prog[key] || { completedLessonIds: [] };
      return {
        completedLessonIds: (entry.completedLessonIds || []).map(Number),
      };
    },
    setLessonComplete(courseId, lessonId, done) {
      const id = Number(courseId);
      const lid = Number(lessonId);
      const prog = readJson(K_PROGRESS, {});
      const key = String(id);
      const cur = prog[key] || { completedLessonIds: [] };
      const set = new Set((cur.completedLessonIds || []).map(Number));
      if (done) set.add(lid);
      else set.delete(lid);
      prog[key] = { completedLessonIds: [...set] };
      writeJson(K_PROGRESS, prog);
    },
    completionPercent(courseId, totalLessons) {
      if (!totalLessons) return 0;
      const n = this.getProgress(courseId).completedLessonIds.length;
      return Math.min(100, Math.round((n / totalLessons) * 100));
    },
  };
})(typeof window !== "undefined" ? window : globalThis);
