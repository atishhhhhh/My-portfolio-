
(() => {
  "use strict";

  if (window.TAPFOLIO_TASKFLOW) return;

  const STORAGE = "tapfolio_taskflow_v1";

  let tasks = [];

  try {
    tasks = JSON.parse(localStorage.getItem(STORAGE) || "[]");
    if (!Array.isArray(tasks)) tasks = [];
  } catch {
    tasks = [];
  }

  let activeFilter = "All";

  const $ = id => document.getElementById(id);

  function save() {
    localStorage.setItem(STORAGE, JSON.stringify(tasks));
    render();
  }

  function addTask() {
    const title = $("newTaskTitle").value.trim();

    if (!title) {
      alert("Give your task a name first.");
      return;
    }

    tasks.unshift({
      id: Date.now().toString() + Math.random().toString(16).slice(2),
      title,
      description: $("newTaskDescription").value.trim(),
      priority: $("newTaskPriority").value,
      dueDate: $("newTaskDate").value,
      completed: false,
      createdAt: new Date().toISOString()
    });

    $("newTaskTitle").value = "";
    $("newTaskDescription").value = "";
    $("newTaskDate").value = "";

    save();
  }

  function formatDate(value) {
    if (!value) return "No deadline";

    const date = new Date(value + "T00:00:00");

    return date.toLocaleDateString(undefined, {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  }

  function render() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const remaining = total - completed;
    const percent = total
      ? Math.round(completed / total * 100)
      : 0;

    $("totalTasks").textContent = total;
    $("completedTasks").textContent = completed;
    $("remainingTasks").textContent = remaining;
    $("taskCompletionLabel").textContent = percent + "% complete";
    $("taskProgressBar").style.width = percent + "%";

    let filtered = tasks;

    if (activeFilter === "Pending") {
      filtered = tasks.filter(t => !t.completed);
    } else if (activeFilter === "Completed") {
      filtered = tasks.filter(t => t.completed);
    } else if (activeFilter === "High") {
      filtered = tasks.filter(t =>
        t.priority === "High" && !t.completed
      );
    }

    const list = $("taskList");
    list.replaceChildren();

    $("taskEmpty").hidden = filtered.length !== 0;

    filtered.forEach(task => {
      const row = document.createElement("article");
      row.className = "task-item";

      if (task.completed) row.classList.add("completed");

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = task.completed;
      checkbox.setAttribute(
        "aria-label",
        "Mark " + task.title + " completed"
      );

      checkbox.addEventListener("change", () => {
        task.completed = checkbox.checked;
        save();
      });

      const content = document.createElement("div");
      content.className = "task-item-content";

      const title = document.createElement("h3");
      title.textContent = task.title;

      const description = document.createElement("p");
      description.textContent = task.description || "No description";

      const meta = document.createElement("div");
      meta.className = "task-meta";

      const priority = document.createElement("span");
      priority.className = "task-tag " + task.priority.toLowerCase();
      priority.textContent = task.priority + " priority";

      const deadline = document.createElement("span");
      deadline.className = "task-tag";
      deadline.textContent = formatDate(task.dueDate);

      meta.append(priority, deadline);
      content.append(title, description, meta);

      const remove = document.createElement("button");
      remove.className = "task-delete";
      remove.textContent = "Delete";
      remove.addEventListener("click", () => {
        if (!confirm("Delete this task?")) return;

        tasks = tasks.filter(t => t.id !== task.id);
        save();
      });

      row.append(checkbox, content, remove);
      list.appendChild(row);
    });

    const overdue = tasks.filter(task =>
      !task.completed &&
      task.dueDate &&
      task.dueDate < localDateString()
    ).length;

    const highPriority = tasks.filter(task =>
      !task.completed && task.priority === "High"
    ).length;

    $("taskInsights").innerHTML = "";

    [
      ["Completion rate", percent + "%"],
      ["Overdue tasks", overdue],
      ["High-priority pending", highPriority],
      ["Tasks still to do", remaining]
    ].forEach(([label, value]) => {
      const row = document.createElement("div");
      row.className = "task-insight-row";

      const name = document.createElement("span");
      name.textContent = label;

      const result = document.createElement("strong");
      result.textContent = value;

      row.append(name, result);
      $("taskInsights").appendChild(row);
    });
  }

  function localDateString() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  function updateClock() {
    $("taskClock").textContent =
      new Intl.DateTimeFormat(undefined, {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      }).format(new Date());

    $("taskToday").textContent =
      new Intl.DateTimeFormat(undefined, {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
      }).format(new Date());
  }

  $("createTask").addEventListener("click", addTask);

  $("newTaskTitle").addEventListener("keydown", event => {
    if (event.key === "Enter") addTask();
  });

  document.querySelectorAll("[data-filter]").forEach(button => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.filter;

      document.querySelectorAll("[data-filter]").forEach(item => {
        item.classList.toggle("selected", item === button);
      });

      render();
    });
  });

  updateClock();
  setInterval(updateClock, 1000);
  render();

  window.TAPFOLIO_TASKFLOW = {
    getTasks: () => JSON.parse(JSON.stringify(tasks)),
    refresh: render,
    exportTasks: () => {
      const blob = new Blob(
        [JSON.stringify(tasks, null, 2)],
        { type: "application/json" }
      );

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "tapfolio-tasks.json";
      link.click();
      URL.revokeObjectURL(url);
    }
  };

  console.log("TAPFOLIO TaskFlow loaded.");
})();
