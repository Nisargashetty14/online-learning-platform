(function () {
  const header = document.getElementById("site-header");
  const grid = document.getElementById("featured");
  OlpNav.mount(header, "home");

  function card(c) {
    const img = c.imageUrl
      ? `<img class="thumb" src="${c.imageUrl}" alt="" loading="lazy" />`
      : `<div class="thumb" role="img" aria-label=""></div>`;
    const badge = c.featured
      ? `<span class="badge badge-featured">Featured</span>`
      : "";
    return `
      <article class="course-card">
        ${img}
        <div class="body">
          <h3>${escapeHtml(c.title)}</h3>
          <p>${escapeHtml(c.description || "")}</p>
          <div class="meta">
            ${badge}
            <span>${c.durationHours}h</span>
            <span>${c.lessonCount} lessons</span>
          </div>
          <p style="margin-top:0.85rem;margin-bottom:0">
            <a class="btn btn-secondary" href="/course-detail.html?id=${c.id}">View course</a>
          </p>
        </div>
      </article>
    `;
  }

  function escapeHtml(s) {
    const d = document.createElement("div");
    d.textContent = s;
    return d.innerHTML;
  }

  OlpApi.featuredCourses()
    .then((list) => {
      grid.classList.remove("loading");
      if (!list.length) {
        grid.innerHTML = '<p class="empty-state">No featured courses yet.</p>';
        return;
      }
      grid.innerHTML = list.map(card).join("");
    })
    .catch((e) => {
      grid.classList.remove("loading");
      grid.innerHTML =
        '<p class="error-banner">Could not load courses. Is the server running?</p>';
      console.error(e);
    });
})();
