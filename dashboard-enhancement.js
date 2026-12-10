
/* TAPFOLIO DASHBOARD ENHANCEMENT */

(() => {
  "use strict";

  if (window.TAPFOLIO_DASHBOARD_ENHANCEMENT) return;
  window.TAPFOLIO_DASHBOARD_ENHANCEMENT = true;

  const $ = id => document.getElementById(id);

  const getData = key => {
    try {
      const value = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(value) ? value : [];
    } catch {
      return [];
    }
  };

  function getTimezone() {
    return localStorage.getItem("tapfolio_timezone")
      || "Asia/Kuala_Lumpur";
  }

  function updateClock() {
    const now = new Date();

    try {
      $("tapClock").textContent =
        new Intl.DateTimeFormat("en-MY", {
          timeZone: getTimezone(),
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false
        }).format(now);

      $("tapDate").textContent =
        new Intl.DateTimeFormat("en-MY", {
          timeZone: getTimezone(),
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric"
        }).format(now);
    } catch (error) {
      console.error("Clock error:", error);
    }
  }

  function updateName() {
    const name =
      localStorage.getItem("tapfolio_display_name") ||
      localStorage.getItem("displayName") ||
      "Creator";

    $("tapUserName").textContent = name;
  }

  function updateStatistics() {
    const achievements = getData("tapfolio_achievements");
    const projects = getData("tapfolio_projects");
    const goals = getData("tapfolio_goals");
    const contacts = getData("tapfolio_contacts");

    $("tapAchievementCount").textContent = achievements.length;
    $("tapProjectCount").textContent = projects.length;

    $("tapGoalCount").textContent =
      goals.filter(goal =>
        goal.completed === true ||
        goal.done === true
      ).length;

    $("tapContactCount").textContent = contacts.length;

    renderRecentProjects(projects);
  }

  function renderRecentProjects(projects) {
    const container = $("tapRecentProjects");
    if (!container) return;

    if (!projects.length) {
      container.innerHTML = `
        <div class="tap-project">
          <div class="tap-project-icon">✦</div>
          <div class="tap-project-info">
            <strong>No projects yet</strong>
            <small>Your next idea starts here.</small>
          </div>
        </div>
      `;
      return;
    }

    container.replaceChildren();

    projects.slice(-4).reverse().forEach(project => {
      const item = document.createElement("div");
      item.className = "tap-project";

      const icon = document.createElement("div");
      icon.className = "tap-project-icon";
      icon.textContent = "⌘";

      const info = document.createElement("div");
      info.className = "tap-project-info";

      const title = document.createElement("strong");
      title.textContent = project.title || project.name || "Untitled project";

      const description = document.createElement("small");
      description.textContent = project.description || "Personal project";

      info.append(title, description);
      item.append(icon, info);
      container.append(item);
    });
  }

  function showSection(section) {
    if (window.TAPFOLIO_FEATURES?.navigate) {
      window.TAPFOLIO_FEATURES.navigate(section);
      return;
    }

    const tab = document.querySelector(
      `[data-tab="${section}"], [data-page="${section}"]`
    );

    if (tab) {
      tab.click();
    } else {
      console.info("TAPFOLIO section not connected:", section);
    }
  }

  document.addEventListener("click", event => {
    const action = event.target.closest("[data-tap-action]");

    if (action) {
      const routes = {
        project: "projects",
        achievement: "vault",
        goal: "goals",
        ai: "ai"
      };

      showSection(routes[action.dataset.tapAction]);
    }
  });

  $("tapThemeButton")?.addEventListener("click", () => {
    if (window.TAPFOLIO_LIQUID_OS) {
      const current = window.TAPFOLIO_LIQUID_OS.getSettings();

      document.getElementById("osAppearance")?.click();
    } else {
      document.body.classList.toggle("os-light");
    }
  });

  $("tapProfileButton")?.addEventListener("click", () => {
    showSection("passport");
  });

  function refresh() {
    updateName();
    updateStatistics();
    updateClock();
  }

  refresh();
  setInterval(updateClock, 1000);

  window.addEventListener("storage", refresh);

  window.TAPFOLIO_DASHBOARD = {
    refresh,
    updateClock,
    updateStatistics
  };

  console.log("TAPFOLIO dashboard enhancement loaded.");
})();
