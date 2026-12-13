
(() => {
  "use strict";

  const KEY = "tapfolio_productivity_suite_v1";

  const defaults = {
    focus: "",
    goals: [],
    notes: [],
    achievements: [],
    activity: []
  };

  let data;

  try {
    data = {
      ...defaults,
      ...JSON.parse(localStorage.getItem(KEY) || "{}")
    };
  } catch {
    data = { ...defaults };
  }

  const $ = id => document.getElementById(id);

  function save() {
    localStorage.setItem(KEY, JSON.stringify(data));
    render();
  }

  function recordActivity(message) {
    data.activity.unshift({
      message,
      date: new Date().toISOString()
    });

    data.activity = data.activity.slice(0, 15);
  }

  function createItem(container, text, remove, checkbox = null) {
    const row = document.createElement("div");
    row.className = "suite-item";

    if (checkbox) {
      row.classList.toggle("done", checkbox.checked);
      row.appendChild(checkbox);
    }

    const label = document.createElement("span");
    label.textContent = text;

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.textContent = "Remove";
    removeButton.addEventListener("click", remove);

    row.append(label, removeButton);
    container.appendChild(row);
  }

  function render() {
    $("dailyFocus").value = data.focus;

    $("goalCount").textContent =
      `${data.goals.length} goals`;

    $("achievementCount").textContent =
      data.achievements.length;

    const completed = data.goals.filter(g => g.done).length;
    const percent = data.goals.length
      ? Math.round(completed / data.goals.length * 100)
      : 0;

    $("goalProgress").style.width = `${percent}%`;
    $("goalPercent").textContent =
      `${percent}% completed · Keep going.`;

    $("goalList").replaceChildren();
    $("noteList").replaceChildren();
    $("achievementList").replaceChildren();
    $("activityList").replaceChildren();

    data.goals.forEach((goal, index) => {
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = goal.done;

      checkbox.addEventListener("change", () => {
        data.goals[index].done = checkbox.checked;
        recordActivity(
          checkbox.checked
            ? `Completed goal: ${goal.text}`
            : `Reopened goal: ${goal.text}`
        );
        save();
      });

      createItem(
        $("goalList"),
        goal.text,
        () => {
          data.goals.splice(index, 1);
          recordActivity("Removed a goal");
          save();
        },
        checkbox
      );
    });

    data.notes.forEach((note, index) => {
      createItem($("noteList"), note, () => {
        data.notes.splice(index, 1);
        recordActivity("Removed a saved idea");
        save();
      });
    });

    data.achievements.forEach((achievement, index) => {
      createItem($("achievementList"), achievement, () => {
        data.achievements.splice(index, 1);
        recordActivity("Removed an achievement");
        save();
      });
    });

    data.activity.forEach(item => {
      const row = document.createElement("div");
      row.className = "suite-item";

      const label = document.createElement("span");
      label.textContent = item.message;

      const date = document.createElement("small");
      date.textContent = new Date(item.date).toLocaleDateString();

      row.append(label, date);
      $("activityList").appendChild(row);
    });

    $("suiteDate").textContent =
      new Date().toLocaleDateString(undefined, {
        weekday: "short",
        day: "numeric",
        month: "short"
      });
  }

  $("saveFocus").addEventListener("click", () => {
    data.focus = $("dailyFocus").value.trim();
    recordActivity("Updated daily focus");
    save();
  });

  $("addGoal").addEventListener("click", () => {
    const input = $("goalInput");
    const text = input.value.trim();
    if (!text) return;

    data.goals.push({ text, done: false });
    recordActivity(`Created goal: ${text}`);
    input.value = "";
    save();
  });

  $("addNote").addEventListener("click", () => {
    const input = $("noteInput");
    const text = input.value.trim();
    if (!text) return;

    data.notes.unshift(text);
    recordActivity("Saved a new idea");
    input.value = "";
    save();
  });

  $("addAchievement").addEventListener("click", () => {
    const input = $("achievementInput");
    const text = input.value.trim();
    if (!text) return;

    data.achievements.unshift(text);
    recordActivity(`Recorded achievement: ${text}`);
    input.value = "";
    save();
  });

  ["goalInput", "noteInput", "achievementInput"].forEach(id => {
    $(id).addEventListener("keydown", event => {
      if (event.key === "Enter") {
        event.preventDefault();
        $(id === "goalInput" ? "addGoal" :
          id === "noteInput" ? "addNote" :
          "addAchievement").click();
      }
    });
  });

  render();

  window.TAPFOLIO_SUITE = {
    exportData() {
      const blob = new Blob(
        [JSON.stringify(data, null, 2)],
        { type: "application/json" }
      );

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "tapfolio-personal-data.json";
      link.click();
      URL.revokeObjectURL(url);
    },

    getData() {
      return JSON.parse(JSON.stringify(data));
    }
  };

  console.log("TAPFOLIO Productivity Suite loaded.");
})();
