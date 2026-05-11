(function () {
  const header = document.getElementById("site-header");
  const box = document.getElementById("box");
  OlpNav.mount(header, "my");

  const params = new URLSearchParams(location.search);
  const courseId = params.get("courseId");
  if (!courseId) {
    box.innerHTML =
      '<p class="error-banner">Missing courseId. Open this page from a completed course.</p>';
    return;
  }

  function escapeHtml(s) {
    const d = document.createElement("div");
    d.textContent = s ?? "";
    return d.innerHTML;
  }

  OlpApi.getCourse(courseId)
    .then((course) => {
      const user = OlpStore.getUser();
      const total = course.lessons.length;
      const pct = OlpStore.completionPercent(course.id, total);
      if (!OlpStore.isEnrolled(course.id) || pct < 100) {
        box.innerHTML = `
          <div class="panel" style="max-width:420px;margin:0 auto">
            <p>Complete all lessons in <strong>${escapeHtml(course.title)}</strong> while enrolled to unlock your certificate.</p>
            <a class="btn btn-primary" href="/course-detail.html?id=${course.id}">Go to course</a>
          </div>
        `;
        return;
      }

      const name =
        (user && (user.displayName || user.username)) || "Learner";
      const when = new Date().toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      });

      box.innerHTML = `
        <div class="certificate">
          <p style="margin:0;font-size:0.9rem;letter-spacing:0.2em;text-transform:uppercase;color:#64748b">Certificate of completion</p>
          <h1>LearnHub</h1>
          <p style="margin:0.5rem 0 0;color:#64748b">This certifies that</p>
          <p class="name">${escapeHtml(name)}</p>
          <p style="margin:0;color:#64748b">has successfully completed</p>
          <p class="course-name"><strong>${escapeHtml(course.title)}</strong></p>
          <p style="color:#64748b;font-size:0.95rem">${total} lessons · ${course.durationHours} hours estimated</p>
          <p class="date">Issued on ${escapeHtml(when)}</p>
        </div>
      `;
      document.title = "Certificate — " + course.title;
    })
    .catch((e) => {
      box.innerHTML =
        '<p class="error-banner">' + escapeHtml(e.message) + "</p>";
    });

  document.getElementById("print").addEventListener("click", () => {
    window.print();
  });
})();
