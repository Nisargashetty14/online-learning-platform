(function (global) {
  function esc(s) {
    const d = document.createElement("div");
    d.textContent = s;
    return d.innerHTML;
  }

  global.OlpNav = {
    mount(container, active) {
      if (!container) return;
      const user = global.OlpStore.getUser();
      const name = user
        ? esc(user.displayName || user.username)
        : "";
      container.innerHTML = `
        <div class="header-inner">
          <a class="logo" href="/">Learn<span>Hub</span></a>
          <nav class="nav" aria-label="Main">
            <a href="/" class="${active === "home" ? "active" : ""}">Home</a>
            <a href="/courses.html" class="${active === "courses" ? "active" : ""}">Courses</a>
            <a href="/my-courses.html" class="${active === "my" ? "active" : ""}">My Courses</a>
            <a href="/admin.html" class="${active === "admin" ? "active" : ""}">Admin</a>
            <a href="/login.html" class="${active === "login" ? "active" : ""}">${user ? "Account" : "Login"}</a>
          </nav>
          ${user ? `<span class="user-pill">${name}</span>` : ""}
        </div>
      `;
    },
    showToast(message) {
      const el = document.createElement("div");
      el.className = "toast";
      el.textContent = message;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 3200);
    },
  };
})(typeof window !== "undefined" ? window : globalThis);
