(function () {
  const header = document.getElementById("site-header");
  OlpNav.mount(header, "admin");

  const courseListEl = document.getElementById("course-list");
  const editorTitle = document.getElementById("editor-title");
  const editId = document.getElementById("edit-id");
  const title = document.getElementById("title");
  const description = document.getElementById("description");
  const durationHours = document.getElementById("durationHours");
  const imageUrl = document.getElementById("imageUrl");
  const featured = document.getElementById("featured");
  const deleteCourseBtn = document.getElementById("delete-course");
  const lessonEditor = document.getElementById("lesson-editor");
  const lessonListAdmin = document.getElementById("lesson-list-admin");
  const lessonTitle = document.getElementById("lesson-title");
  const lessonSummary = document.getElementById("lesson-summary");
  const lessonOrder = document.getElementById("lesson-order");
  const lessonVideo = document.getElementById("lesson-video");
  const lessonMinutes = document.getElementById("lesson-minutes");
  const lessonEditId = document.getElementById("lesson-edit-id");

  let currentDetail = null;

  function escapeHtml(s) {
    const d = document.createElement("div");
    d.textContent = s ?? "";
    return d.innerHTML;
  }

  function coursePayload() {
    return {
      title: title.value.trim(),
      description: description.value.trim(),
      durationHours: Number(durationHours.value) || 0,
      featured: featured.checked,
      imageUrl: imageUrl.value.trim() || null,
    };
  }

  function lessonPayload() {
    return {
      title: lessonTitle.value.trim(),
      summary: lessonSummary.value.trim(),
      sortOrder: Number(lessonOrder.value) || 0,
      videoUrl: lessonVideo.value.trim() || null,
      durationMinutes: Number(lessonMinutes.value) || 0,
    };
  }

  function clearCourseForm() {
    editId.value = "";
    editorTitle.textContent = "New course";
    title.value = "";
    description.value = "";
    durationHours.value = "1";
    imageUrl.value = "";
    featured.checked = false;
    deleteCourseBtn.hidden = true;
    lessonEditor.style.display = "none";
    lessonListAdmin.innerHTML = "";
    currentDetail = null;
    clearLessonForm();
  }

  function clearLessonForm() {
    lessonEditId.value = "";
    lessonTitle.value = "";
    lessonSummary.value = "";
    lessonOrder.value = "0";
    lessonVideo.value = "";
    lessonMinutes.value = "10";
  }

  function fillCourseForm(c) {
    editId.value = String(c.id);
    editorTitle.textContent = "Edit course";
    title.value = c.title;
    description.value = c.description || "";
    durationHours.value = String(c.durationHours);
    imageUrl.value = c.imageUrl || "";
    featured.checked = !!c.featured;
    deleteCourseBtn.hidden = false;
    lessonEditor.style.display = "block";
  }

  function renderLessonList() {
    lessonListAdmin.innerHTML = "";
    if (!currentDetail || !currentDetail.lessons) return;
    const sorted = currentDetail.lessons
      .slice()
      .sort((a, b) => a.sortOrder - b.sortOrder);
    sorted.forEach((l) => {
      const li = document.createElement("li");
      li.className = "admin-course-row";
      li.style.flexDirection = "column";
      li.style.alignItems = "stretch";
      li.innerHTML = `
        <div>
          <strong>${escapeHtml(l.title)}</strong>
          <span class="meta" style="display:block;margin-top:0.25rem">${l.durationMinutes} min · order ${l.sortOrder}</span>
        </div>
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap">
          <button type="button" class="btn btn-secondary btn-sm-edit" data-id="${l.id}">Edit</button>
          <button type="button" class="btn btn-danger btn-sm-del" data-id="${l.id}">Delete</button>
        </div>
      `;
      li.querySelector(".btn-sm-edit").addEventListener("click", () => {
        lessonEditId.value = String(l.id);
        lessonTitle.value = l.title;
        lessonSummary.value = l.summary || "";
        lessonOrder.value = String(l.sortOrder);
        lessonVideo.value = l.videoUrl || "";
        lessonMinutes.value = String(l.durationMinutes);
      });
      li.querySelector(".btn-sm-del").addEventListener("click", () => {
        if (!confirm("Delete this lesson?")) return;
        OlpApi.deleteLesson(currentDetail.id, l.id)
          .then((d) => {
            currentDetail = d;
            renderLessonList();
            OlpNav.showToast("Lesson deleted");
          })
          .catch((e) => OlpNav.showToast(e.message));
      });
      lessonListAdmin.appendChild(li);
    });
  }

  function loadCourseDetail(id) {
    OlpApi.getCourse(id)
      .then((d) => {
        currentDetail = d;
        fillCourseForm(d);
        renderLessonList();
      })
      .catch((e) => OlpNav.showToast(e.message));
  }

  function refreshCourseList() {
    OlpApi.listCourses({})
      .then((list) => {
        courseListEl.innerHTML = list
          .map(
            (c) => `
          <div class="admin-course-row">
            <div>
              <strong>${escapeHtml(c.title)}</strong>
              <span class="meta" style="display:block;margin-top:0.2rem">${c.lessonCount} lessons · ${c.durationHours}h</span>
            </div>
            <button type="button" class="btn btn-secondary" data-open="${c.id}">Open</button>
          </div>
        `
          )
          .join("");
        courseListEl.querySelectorAll("[data-open]").forEach((btn) => {
          btn.addEventListener("click", () => {
            loadCourseDetail(btn.getAttribute("data-open"));
          });
        });
      })
      .catch((e) => {
        courseListEl.innerHTML =
          '<p class="error-banner">Could not load courses.</p>';
        console.error(e);
      });
  }

  document.getElementById("new-course").addEventListener("click", () => {
    clearCourseForm();
    editorTitle.textContent = "New course";
  });

  document.getElementById("save-course").addEventListener("click", () => {
    const payload = coursePayload();
    if (!payload.title) {
      OlpNav.showToast("Title required");
      return;
    }
    const id = editId.value;
    const p = id
      ? OlpApi.updateCourse(id, payload)
      : OlpApi.createCourse(payload);
    p.then((d) => {
      currentDetail = d;
      editId.value = String(d.id);
      editorTitle.textContent = "Edit course";
      deleteCourseBtn.hidden = false;
      lessonEditor.style.display = "block";
      renderLessonList();
      refreshCourseList();
      OlpNav.showToast(id ? "Course updated" : "Course created");
    }).catch((e) => OlpNav.showToast(e.message));
  });

  deleteCourseBtn.addEventListener("click", () => {
    const id = editId.value;
    if (!id || !confirm("Delete this course and all lessons?")) return;
    OlpApi.deleteCourse(id)
      .then(() => {
        clearCourseForm();
        refreshCourseList();
        OlpNav.showToast("Course deleted");
      })
      .catch((e) => OlpNav.showToast(e.message));
  });

  document.getElementById("save-lesson").addEventListener("click", () => {
    const cid = editId.value;
    if (!cid) {
      OlpNav.showToast("Save the course first");
      return;
    }
    const lp = lessonPayload();
    if (!lp.title) {
      OlpNav.showToast("Lesson title required");
      return;
    }
    const lid = lessonEditId.value;
    const req = lid
      ? OlpApi.updateLesson(cid, lid, lp)
      : OlpApi.addLesson(cid, lp);
    req
      .then((d) => {
        currentDetail = d;
        clearLessonForm();
        renderLessonList();
        OlpNav.showToast(lid ? "Lesson updated" : "Lesson added");
      })
      .catch((e) => OlpNav.showToast(e.message));
  });

  document.getElementById("cancel-lesson").addEventListener("click", clearLessonForm);

  clearCourseForm();
  refreshCourseList();
})();
