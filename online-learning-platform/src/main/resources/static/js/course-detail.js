(function () {
  const header = document.getElementById("site-header");
  const loading = document.getElementById("loading");
  const content = document.getElementById("content");
  OlpNav.mount(header, "courses");

  const params = new URLSearchParams(location.search);
  const id = params.get("id");
  if (!id) {
    loading.textContent = "Missing course id.";
    return;
  }

  function escapeHtml(s) {
    const d = document.createElement("div");
    d.textContent = s ?? "";
    return d.innerHTML;
  }

  function isYoutube(url) {
    return /youtube\.com|youtu\.be/.test(url || "");
  }

  function youtubeEmbed(url) {
    try {
      const u = new URL(url);
      let vid = "";
      if (u.hostname.includes("youtu.be")) {
        vid = u.pathname.slice(1);
      } else {
        vid = u.searchParams.get("v") || "";
      }
      if (!vid) return "";
      return `https://www.youtube.com/embed/${vid}`;
    } catch {
      return "";
    }
  }

  function videoMarkup(url) {
    if (!url) {
      return '<p style="color:var(--muted);margin:0">No video for this lesson.</p>';
    }
    if (isYoutube(url)) {
      const src = youtubeEmbed(url);
      if (!src) return "";
      return `<div class="video-box"><iframe src="${src}" title="Lesson video" allowfullscreen loading="lazy"></iframe></div>`;
    }
    return `<div class="video-box"><video controls playsinline src="${escapeHtml(url)}">Your browser does not support video.</video></div>`;
  }

  let course = null;

  function updateProgressUi() {
    const total = course.lessons.length;
    const pct = OlpStore.completionPercent(course.id, total);
    const pctEl = document.getElementById("progress-pct");
    const bar = document.getElementById("progress-fill");
    const cert = document.getElementById("cert-wrap");
    if (pctEl) pctEl.textContent = String(pct);
    if (bar) bar.style.width = pct + "%";
    if (cert) {
      const enrolled = OlpStore.isEnrolled(course.id);
      cert.hidden = !(pct >= 100 && enrolled);
    }
  }

  function bindLessonChecks() {
    const list = document.getElementById("lesson-list");
    if (!list) return;
    list.querySelectorAll('input[type="checkbox"][data-lesson]').forEach((cb) => {
      cb.addEventListener("change", () => {
        const lid = Number(cb.getAttribute("data-lesson"));
        OlpStore.setLessonComplete(course.id, lid, cb.checked);
        const total = course.lessons.length;
        const pct = OlpStore.completionPercent(course.id, total);
        updateProgressUi();
        if (pct >= 100 && OlpStore.isEnrolled(course.id)) {
          OlpNav.showToast("Course complete — claim your certificate!");
        }
      });
    });
  }

  function render() {
    const enrolled = OlpStore.isEnrolled(course.id);
    const total = course.lessons.length;
    const pct = OlpStore.completionPercent(course.id, total);
    const completed = new Set(OlpStore.getProgress(course.id).completedLessonIds);

    const img = course.imageUrl
      ? `<img src="${course.imageUrl}" alt="" />`
      : `<div style="aspect-ratio:16/9;background:var(--surface2);border-radius:var(--radius)"></div>`;

    const showCert = pct >= 100 && enrolled;

    content.innerHTML = `
      <div class="detail-hero">
        <div>${img}</div>
        <div>
          <h1 style="margin:0 0 0.5rem;font-size:clamp(1.4rem,3vw,1.85rem)">${escapeHtml(course.title)}</h1>
          ${course.featured ? '<span class="badge badge-featured">Featured</span> ' : ""}
          <p class="meta" style="margin:0.75rem 0">${course.durationHours} hours · ${total} lessons</p>
          <p style="color:var(--muted)">${escapeHtml(course.description || "")}</p>
          <div class="progress-wrap">
            <div class="meta" style="margin-bottom:0.35rem">Your progress: <strong id="progress-pct">${pct}</strong>%</div>
            <div class="progress-bar"><div id="progress-fill" style="width:${pct}%"></div></div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:0.75rem;margin-top:1rem">
            <button type="button" class="btn btn-primary" id="enroll-btn" ${enrolled ? "disabled" : ""}>
              ${enrolled ? "Enrolled" : "Enroll in this course"}
            </button>
            ${enrolled ? `<button type="button" class="btn btn-ghost" id="unenroll-btn">Leave course</button>` : ""}
          </div>
          <div id="cert-wrap" style="margin-top:1rem" ${showCert ? "" : "hidden"}>
            <a class="btn btn-primary" href="/certificate.html?courseId=${course.id}">View certificate</a>
          </div>
        </div>
      </div>
      <h2 class="section-title" style="margin-top:0">Lessons</h2>
      <p style="color:var(--muted);font-size:0.9rem;margin-top:-0.5rem">
        Check off lessons as you go. Progress is saved in your browser (localStorage).
      </p>
      <ul class="lesson-list" id="lesson-list"></ul>
    `;

    const list = document.getElementById("lesson-list");
    course.lessons
      .slice()
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .forEach((lesson) => {
        const li = document.createElement("li");
        li.className = "lesson-item";
        const done = completed.has(lesson.id);
        li.innerHTML = `
          <label>
            <input type="checkbox" data-lesson="${lesson.id}" ${done ? "checked" : ""} ${enrolled ? "" : "disabled"} />
            <span>${escapeHtml(lesson.title)}</span>
          </label>
          <div>
            <p style="margin:0;color:var(--muted);font-size:0.9rem">${escapeHtml(lesson.summary || "")}</p>
            <div class="lesson-video">${videoMarkup(lesson.videoUrl)}</div>
          </div>
          <span class="meta">${lesson.durationMinutes} min</span>
        `;
        list.appendChild(li);
      });

    const enrollBtn = document.getElementById("enroll-btn");
    if (enrollBtn && !enrolled) {
      enrollBtn.addEventListener("click", () => {
        OlpStore.enroll(course.id);
        OlpNav.showToast("Enrolled! You can now track lessons.");
        render();
      });
    }

    const unenrollBtn = document.getElementById("unenroll-btn");
    if (unenrollBtn) {
      unenrollBtn.addEventListener("click", () => {
        if (confirm("Remove this course and your progress for it on this device?")) {
          OlpStore.unenroll(course.id);
          OlpNav.showToast("Removed from My Courses.");
          render();
        }
      });
    }

    bindLessonChecks();
    document.title = course.title + " — LearnHub";
  }

  OlpApi.getCourse(id)
    .then((c) => {
      course = c;
      loading.hidden = true;
      content.hidden = false;
      render();
    })
    .catch((e) => {
      loading.textContent = e.message || "Could not load course.";
      console.error(e);
    });
})();
