(function () {
  const header = document.getElementById("site-header");
  const list = document.getElementById("list");
  const search = document.getElementById("search");
  const featuredOnly = document.getElementById("featuredOnly");
  OlpNav.mount(header, "courses");

  function escapeHtml(s) {
    const d = document.createElement("div");
    d.textContent = s;
    return d.innerHTML;
  }

  function card(c) {
    const img = c.imageUrl
      ? `<img class="thumb" src="${c.imageUrl}" alt="" loading="lazy" />`
      : `<div class="thumb"></div>`;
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
            <a class="btn btn-secondary" href="/course-detail.html?id=${c.id}">Details</a>
          </p>
        </div>
      </article>
    `;
  }

  let t = null;
  function load() {
    list.classList.add("loading");
    const params = {};
    const q = search.value.trim();
    if (q) params.search = q;
    if (featuredOnly.checked) params.featured = true;
    OlpApi.listCourses(params)
      .then((courses) => {
        list.classList.remove("loading");
        if (!courses.length) {
          list.innerHTML =
            '<p class="empty-state">No courses match your filters.</p>';
          return;
        }
        list.innerHTML = courses.map(card).join("");
      })
      .catch((e) => {
        list.classList.remove("loading");
        list.innerHTML =
          '<p class="error-banner">Failed to load catalog.</p>';
        console.error(e);
      });
  }

  search.addEventListener("input", () => {
    clearTimeout(t);
    t = setTimeout(load, 280);
  });
  featuredOnly.addEventListener("change", load);
  load();
})();
