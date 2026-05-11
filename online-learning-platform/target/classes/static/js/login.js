(function () {
  const header = document.getElementById("site-header");
  const username = document.getElementById("username");
  const displayName = document.getElementById("displayName");
  const status = document.getElementById("status");
  OlpNav.mount(header, "login");

  function refreshStatus() {
    const u = OlpStore.getUser();
    status.textContent = u
      ? `Signed in as ${u.displayName || u.username}.`
      : "Not signed in.";
    if (u) {
      username.value = u.username;
      displayName.value = u.displayName || "";
    }
  }

  function submit() {
    const u = username.value.trim();
    const d = displayName.value.trim();
    if (!u) {
      OlpNav.showToast("Username required");
      return;
    }
    OlpApi.mockLogin(u, d || u)
      .then((res) => {
        OlpStore.setUser({
          username: res.username,
          displayName: res.displayName,
        });
        OlpNav.showToast("Welcome!");
        OlpNav.mount(header, "login");
        refreshStatus();
      })
      .catch((e) => {
        OlpNav.showToast(e.message || "Login failed");
      });
  }

  document.getElementById("signin").addEventListener("click", submit);
  document.getElementById("signup").addEventListener("click", submit);
  document.getElementById("logout").addEventListener("click", () => {
    OlpStore.logout();
    OlpNav.mount(header, "login");
    refreshStatus();
    OlpNav.showToast("Signed out");
  });

  refreshStatus();
})();
