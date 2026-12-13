
/* ==========================================
   TAPFOLIO — FEATURE ENGINE
   Local-first workspace module
========================================== */

(() => {
  "use strict";

  const STORAGE_KEY = "tapfolio_feature_workspace_v1";
<div id="tapDASHBOARDMount"></div>
  const emptyData = {
    passport: [],
    awards: [],
    projects: [],
    goals: [],
    contacts: [],
    settings: {
      name: "",
      timezone: "Asia/Kuala_Lumpur",
      accent: "#a78bfa"
    }
  };

  function loadData() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return {
        ...emptyData,
        ...(saved || {}),
        settings: {
          ...emptyData.settings,
          ...(saved?.settings || {})
        }
      };
    } catch {
      return structuredClone(emptyData);
    }
  }

  let data = loadData();

  function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    renderAll();
  }

  function id() {
    return crypto.randomUUID
      ? crypto.randomUUID()
      : Date.now().toString(36) + Math.random().toString(36).slice(2);
  }

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);
  }

  function getValue(elementId) {
    return document.getElementById(elementId)?.value.trim() || "";
  }

  function setText(elementId, value) {
    const element = document.getElementById(elementId);
    if (element) element.textContent = value;
  }

  function renderList(elementId, items, renderer, emptyMessage) {
    const element = document.getElementById(elementId);
    if (!element) return;

    element.innerHTML = items.length
      ? items.map(renderer).join("")
      : `<div class="empty">${escapeHTML(emptyMessage)}</div>`;
  }

  function card(item, title, subtitle, detail, category, collection) {
    return `
      <div class="list-item">
        <div class="row">
          <strong>${escapeHTML(title)}</strong>
          <button class="pill" data-delete="${collection}" data-id="${escapeHTML(item.id)}">Remove</button>
        </div>
        ${category ? `<span class="tag">${escapeHTML(category)}</span>` : ""}
        <p>${escapeHTML(subtitle || "")}</p>
        ${detail ? `<p class="small">${escapeHTML(detail)}</p>` : ""}
      </div>`;
  }

  function renderAll() {
    renderList("passportList", data.passport, item =>
      card(item, item.title, item.place, item.description, item.date, "passport"),
      "Your timeline starts here.");

    renderList("awardList", data.awards, item =>
      card(item, item.title, item.details, item.year, item.category, "awards"),
      "Your achievements will appear here.");

    renderList("projectList", data.projects, item =>
      card(item, item.name, item.description, item.status, "PROJECT", "projects"),
      "Your projects will appear here.");

    renderList("goalList", data.goals, item =>
      `<div class="list-item">
        <div class="row">
          <strong>${escapeHTML(item.name)}</strong>
          <button class="pill" data-delete="goals" data-id="${escapeHTML(item.id)}">Remove</button>
        </div>
        <p class="small">Target: ${escapeHTML(item.date || "Not set")}</p>
        <button class="pill" data-complete="${escapeHTML(item.id)}">${item.completed ? "Completed ✓" : "Mark completed"}</button>
      </div>`,
      "Your next milestone starts here.");

    renderList("contactList", data.contacts, item =>
      card(item, item.name, item.org, item.notes, "CONNECTION", "contacts"),
      "Your network starts here.");

    const counts = {
      Awards: data.awards.length,
      Projects: data.projects.length,
      Goals: data.goals.length,
      Contacts: data.contacts.length
    };

    const ids = {
      Awards: ["statAwards", "analyticsAwards"],
      Projects: ["statProjects", "analyticsProjects"],
      Goals: ["statGoals", "analyticsGoals"],
      Contacts: ["statContacts", "analyticsContacts"]
    };

    Object.entries(counts).forEach(([name, count]) => {
      ids[name].forEach(elementId => setText(elementId, count));
    });

    const recent = document.getElementById("recentActivity");
    if (recent) {
      const all = [
        ...data.awards.map(x => ({name:x.title,type:"Achievement"})),
        ...data.projects.map(x => ({name:x.name,type:"Project"})),
        ...data.passport.map(x => ({name:x.title,type:"Passport"}))
      ].slice(-5).reverse();

      recent.innerHTML = all.length
        ? all.map(x => `<div class="list-item"><strong>${escapeHTML(x.name)}</strong><p class="small">${escapeHTML(x.type)}</p></div>`).join("")
        : "Your workspace activity will appear here.";
    }

    const nameField = document.getElementById("settingName");
    const zoneField = document.getElementById("settingTimezone");
    const accentField = document.getElementById("settingAccent");

    if (nameField && document.activeElement !== nameField) {
      nameField.value = data.settings.name;
    }
    if (zoneField) zoneField.value = data.settings.timezone;
    if (accentField) accentField.value = data.settings.accent;

    document.documentElement.style.setProperty("--purple", data.settings.accent);
  }

  function addItem(collection, item) {
    data[collection].push({ id: id(), ...item });
    saveData();
  }

  function navigate(page) {
    document.querySelectorAll(".page").forEach(section => {
      section.classList.toggle("active", section.id === `page-${page}`);
    });

    document.querySelectorAll("[data-page]").forEach(button => {
      button.classList.toggle("active", button.dataset.page === page);
    });

    const names = {
      overview:"Overview",
      passport:"Personal Passport",
      vault:"Achievement Vault",
      projects:"Project Studio",
      goals:"Goals & Milestones",
      network:"Networking Hub",
      ai:"AI Workspace",
      analytics:"Insights",
      settings:"Settings"
    };

    setText("pageTitle", names[page] || "TAPFOLIO");
    setText("pageSubtitle", "Your identity, projects and progress in one place.");
    history.replaceState(null, "", `#${page}`);
  }

  document.addEventListener("click", event => {
    const pageButton = event.target.closest("[data-page]");
    if (pageButton) navigate(pageButton.dataset.page);

    const goButton = event.target.closest("[data-go]");
    if (goButton) navigate(goButton.dataset.go);

    const deleteButton = event.target.closest("[data-delete]");
    if (deleteButton) {
      const collection = deleteButton.dataset.delete;
      const itemId = deleteButton.dataset.id;
      if (Array.isArray(data[collection])) {
        data[collection] = data[collection].filter(item => item.id !== itemId);
        saveData();
      }
    }

    const completeButton = event.target.closest("[data-complete]");
    if (completeButton) {
      const goal = data.goals.find(item => item.id === completeButton.dataset.complete);
      if (goal) {
        goal.completed = !goal.completed;
        saveData();
      }
    }
  });

  document.getElementById("addPassport")?.addEventListener("click", () => {
    const title = getValue("passportTitle");
    if (!title) return alert("Enter an experience title first.");

    addItem("passport", {
      title,
      place:getValue("passportPlace"),
      date:getValue("passportDate"),
      description:getValue("passportDescription")
    });

    ["passportTitle","passportPlace","passportDate","passportDescription"].forEach(id => {
      document.getElementById(id).value = "";
    });
  });

  document.getElementById("addAward")?.addEventListener("click", () => {
    const title = getValue("awardTitle");
    if (!title) return alert("Enter an achievement title first.");

    addItem("awards", {
      title,
      category:getValue("awardCategory"),
      year:getValue("awardYear"),
      details:getValue("awardDetails")
    });

    ["awardTitle","awardYear","awardDetails"].forEach(id => {
      document.getElementById(id).value = "";
    });
  });

  document.getElementById("addProject")?.addEventListener("click", () => {
    const name = getValue("projectName");
    if (!name) return alert("Enter a project name first.");

    addItem("projects", {
      name,
      description:getValue("projectDescription"),
      status:getValue("projectStatus")
    });

    ["projectName","projectDescription"].forEach(id => {
      document.getElementById(id).value = "";
    });
  });

  document.getElementById("addGoal")?.addEventListener("click", () => {
    const name = getValue("goalName");
    if (!name) return alert("Enter a goal first.");

    addItem("goals", {
      name,
      date:getValue("goalDate"),
      completed:false
    });

    ["goalName","goalDate"].forEach(id => {
      document.getElementById(id).value = "";
    });
  });

  document.getElementById("addContact")?.addEventListener("click", () => {
    const name = getValue("contactName");
    if (!name) return alert("Enter a contact name first.");

    addItem("contacts", {
      name,
      org:getValue("contactOrg"),
      info:getValue("contactInfo"),
      notes:getValue("contactNotes")
    });

    ["contactName","contactOrg","contactInfo","contactNotes"].forEach(id => {
      document.getElementById(id).value = "";
    });
  });

  document.getElementById("saveSettings")?.addEventListener("click", () => {
    data.settings = {
      name:getValue("settingName"),
      timezone:getValue("settingTimezone") || "Asia/Kuala_Lumpur",
      accent:getValue("settingAccent") || "#a78bfa"
    };

    localStorage.setItem("tapfolio_timezone", data.settings.timezone);
    saveData();
    alert("Preferences saved.");
  });

  document.getElementById("generateDraft")?.addEventListener("click", () => {
    const type = getValue("aiType");
    const input = getValue("aiInput");
    const output = document.getElementById("aiOutput");

    if (!input) return alert("Enter some notes first.");

    const prompts = {
      bio:`Create a natural, professional personal bio using these notes:\n${input}`,
      achievement:`Turn these notes into a clear achievement description. Do not invent facts:\n${input}`,
      project:`Write a concise project summary using only these details:\n${input}`,
      introduction:`Create a friendly, professional networking introduction using these notes:\n${input}`
    };

    output.textContent =
      "Writing prompt prepared:\n\n" + prompts[type] +
      "\n\nThis is a local draft prompt. Connect a secure AI backend to generate a finished response.";
  });

  document.getElementById("exportData")?.addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type:"application/json"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "tapfolio-workspace-backup.json";
    link.click();
    URL.revokeObjectURL(url);
  });

  function updateClock() {
    const timezone = data.settings.timezone ||
      localStorage.getItem("tapfolio_timezone") ||
      "Asia/Kuala_Lumpur";

    try {
      setText("statusTime", new Intl.DateTimeFormat("en-MY", {
        timeZone:timezone,
        hour:"2-digit",
        minute:"2-digit",
        hour12:false
      }).format(new Date()));

      setText("dateLabel", new Intl.DateTimeFormat("en-MY", {
        timeZone:timezone,
        weekday:"long",
        day:"numeric",
        month:"short"
      }).format(new Date()));
    } catch {
      setText("statusTime", new Date().toLocaleTimeString());
    }
  }

  renderAll();
  updateClock();
  setInterval(updateClock, 1000);

  const initialPage = location.hash.replace("#", "");
  const validPages = [
    "overview","passport","vault","projects","goals",
    "network","ai","analytics","settings"
  ];

  navigate(validPages.includes(initialPage) ? initialPage : "overview");

  window.TAPFOLIO_FEATURES = {
    refresh:renderAll,
    navigate,
    exportData:() => ({...data})
  };

})();
