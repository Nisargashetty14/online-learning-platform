(function () {
  const header = document.getElementById("site-header");
  const dashboard = document.getElementById("dashboard");
  OlpNav.mount(header, "my");

  function escapeHtml(s) {
    const d = document.createElement("div");
    d.textContent = s ?? "";
    return d.innerHTML;
  }

  async function load() {
    const ids = OlpStore.getEnrolledIds();
    if (!ids.length) {
      dashboard.classList.remove("loading");
      dashboard.innerHTML =
        '<p class="empty-state">You have not enrolled yet. <a href="/courses.html">Browse courses</a>.</p>';
      return;
    }

    try {
      const details = await Promise.all(ids.map((id) => OlpApi.getCourse(id)));
      dashboard.classList.remove("loading");
      dashboard.innerHTML = details
        .map((c) => {
          const total = c.lessons.length;
          const pct = OlpStore.completionPercent(c.id, total);
          const cert =
            pct >= 100
              ? `<a class="btn btn-primary" href="/certificate.html?courseId=${c.id}" style="margin-top:0.5rem">Certificate</a>`
              : "";
          const img = c.imageUrl
            ? `<img class="thumb" src="${c.imageUrl}" alt="" loading="lazy" />`
            : `<div class="thumb"></div>`;
          return `
            <article class="course-card">
              ${img}
              <div class="body">
                <h3>${escapeHtml(c.title)}</h3>
                <p>${escapeHtml(c.description || "")}</p>
                <div class="progress-wrap">
                  <div class="meta" style="margin-bottom:0.35rem">Progress: <strong>${pct}%</strong></div>
                  <div class="progress-bar"><div style="width:${pct}%"></div></div>
                </div>
                <p style="margin-top:0.85rem;margin-bottom:0;display:flex;flex-wrap:wrap;gap:0.5rem">
                  <a class="btn btn-secondary" href="/course-detail.html?id=${c.id}">Continue</a>
                </p>
                ${cert}
              </div>
            </article>
          `;
        })
        .join("");
    } catch (e) {
      dashboard.classList.remove("loading");
      dashboard.innerHTML =
        '<p class="error-banner">Could not load your courses.</p>';
      console.error(e);
    }
  }

  load();
})();
