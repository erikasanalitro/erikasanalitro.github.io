/* Dashboard personale: attività salvate nel localStorage del browser. */
(function () {
  "use strict";

  var STORAGE_KEY = "portfolio-dashboard-tasks-v1";
  var form = document.getElementById("task-form");
  var titleInput = document.getElementById("task-title");
  var dateInput = document.getElementById("task-date");
  var priorityInput = document.getElementById("task-priority");
  var filterInput = document.getElementById("task-filter");
  var list = document.getElementById("task-list");

  if (!form || !list) return;

  var tasks = loadTasks();

  function loadTasks() {
    try {
      var saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch (error) {
      return [];
    }
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
      window.alert("Non è stato possibile salvare le attività in questo browser.");
    }
  }

  function makeId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function formatDate(value) {
    if (!value) return "Nessuna scadenza";
    var parts = value.split("-");
    return parts.length === 3 ? parts[2] + "/" + parts[1] + "/" + parts[0] : value;
  }

  function render() {
    var total = tasks.length;
    var completed = tasks.filter(function (task) { return task.done; }).length;
    var pending = total - completed;
    var percent = total ? Math.round((completed / total) * 100) : 0;

    document.getElementById("total-count").textContent = total;
    document.getElementById("pending-count").textContent = pending;
    document.getElementById("done-count").textContent = completed;
    document.getElementById("progress-label").textContent = percent + "%";
    document.getElementById("progress-bar").style.width = percent + "%";
    document.getElementById("year").textContent = new Date().getFullYear();

    var filter = filterInput.value;
    var visible = tasks.filter(function (task) {
      if (filter === "pending") return !task.done;
      if (filter === "done") return task.done;
      return true;
    }).sort(function (a, b) {
      if (a.done !== b.done) return a.done ? 1 : -1;
      if (!a.date) return 1;
      if (!b.date) return -1;
      return a.date.localeCompare(b.date);
    });

    list.textContent = "";
    if (!visible.length) {
      var empty = document.createElement("li");
      empty.className = "empty-state";
      empty.textContent = tasks.length ? "Non ci sono attività in questa categoria." : "Non hai ancora aggiunto attività. Inizia dalla prima!";
      list.appendChild(empty);
      return;
    }

    visible.forEach(function (task) {
      var item = document.createElement("li");
      item.className = "task-item" + (task.done ? " is-done" : "");

      var check = document.createElement("input");
      check.type = "checkbox";
      check.className = "task-check";
      check.checked = task.done;
      check.setAttribute("aria-label", "Segna come completata: " + task.title);
      check.addEventListener("change", function () {
        task.done = check.checked;
        saveTasks();
        render();
      });

      var main = document.createElement("div");
      main.className = "task-main";
      var name = document.createElement("span");
      name.className = "task-title";
      name.textContent = task.title;
      var meta = document.createElement("span");
      meta.className = "task-meta";
      meta.textContent = "Scadenza: " + formatDate(task.date);
      main.appendChild(name);
      main.appendChild(meta);

      var priority = document.createElement("span");
      priority.className = "priority " + task.priority.toLowerCase();
      priority.textContent = task.priority;
      var deadline = document.createElement("span");
deadline.className = "deadline-status";

if (task.done) {
    deadline.textContent = "Completata";
    deadline.classList.add("deadline-done");
} else if (task.date) {
    var today = new Date();
    today.setHours(0, 0, 0, 0);

    var dueDate = new Date(task.date + "T00:00:00");

    if (dueDate < today) {
        deadline.textContent = "In ritardo";
        deadline.classList.add("deadline-late");
    } else if (dueDate.getTime() === today.getTime()) {
        deadline.textContent = "Scade oggi";
        deadline.classList.add("deadline-today");
    } else {
        deadline.textContent = "In programma";
        deadline.classList.add("deadline-future");
    }
}

      var remove = document.createElement("button");
      remove.type = "button";
      remove.className = "delete-task";
      remove.textContent = "Elimina";
      remove.setAttribute("aria-label", "Elimina attività: " + task.title);
      remove.addEventListener("click", function () {
        tasks = tasks.filter(function (entry) { return entry.id !== task.id; });
        saveTasks();
        render();
      });

      item.appendChild(check);
      item.appendChild(main);
      item.appendChild(priority);
      if (task.date) {item.appendChild(deadline);}
      item.appendChild(remove);
      list.appendChild(item);});
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var title = titleInput.value.trim();
    if (!title) {
      titleInput.focus();
      return;
    }

    tasks.push({
      id: makeId(),
      title: title,
      date: dateInput.value,
      priority: priorityInput.value,
      done: false
    });

    saveTasks();
    form.reset();
    titleInput.focus();
    render();
  });

  filterInput.addEventListener("change", render);
  render();
}());
