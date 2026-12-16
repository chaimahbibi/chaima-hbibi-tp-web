

const STORAGE_KEY = "todo-list-tasks";

const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const errorMessage = document.getElementById("form-error");
const list = document.getElementById("task-list");
const emptyMessage = document.getElementById("empty-message");
const remainingCount = document.getElementById("remaining-count");
const remainingLabel = document.getElementById("remaining-label");
const filterButtons = document.querySelectorAll(".filter");
const clearDoneButton = document.getElementById("clear-done");

let tasks = loadTasks();
let currentFilter = "all";
let editingId = null;
function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error("Impossible de sauvegarder les tâches :", error);
  }
}

function addTask(text) {
  tasks.push({ id: Date.now(), text: text, done: false });
  saveTasks();
  render();
}

function toggleTask(id) {
  const task = tasks.find((t) => t.id === id);
  if (task) {
    task.done = !task.done;
    saveTasks();
    render();
  }
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks();
  render();
}

function updateTask(id, newText) {
  const task = tasks.find((t) => t.id === id);
  if (task && newText.trim() !== "") {
    task.text = newText.trim();
    saveTasks();
  }
  editingId = null;
  render();
}

function getVisibleTasks() {
  if (currentFilter === "active") return tasks.filter((t) => !t.done);
  if (currentFilter === "done") return tasks.filter((t) => t.done);
  return tasks;
}

function createTaskElement(task) {
  const item = document.createElement("li");
  item.className = "task" + (task.done ? " is-done" : "");
  item.dataset.id = task.id;

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "task__check";
  checkbox.checked = task.done;
  checkbox.setAttribute("aria-label", "Marquer comme terminée : " + task.text);
  item.appendChild(checkbox);

  if (task.id === editingId) {
    const editInput = document.createElement("input");
    editInput.type = "text";
    editInput.className = "task__edit-input";
    editInput.value = task.text;
    editInput.maxLength = 120;
    editInput.setAttribute("aria-label", "Modifier la tâche");
    item.appendChild(editInput);
  } else {
    const text = document.createElement("span");
    text.className = "task__text";
    text.textContent = task.text; // textContent : pas d'injection HTML
    item.appendChild(text);

    const actions = document.createElement("div");
    actions.className = "task__actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "icon-btn";
    editBtn.dataset.action = "edit";
    editBtn.textContent = "Modifier";

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "icon-btn icon-btn--danger";
    deleteBtn.dataset.action = "delete";
    deleteBtn.textContent = "Supprimer";

    actions.append(editBtn, deleteBtn);
    item.appendChild(actions);
  }
  return item;
}

function render() {
  list.innerHTML = "";
  const visible = getVisibleTasks();
  visible.forEach((task) => list.appendChild(createTaskElement(task)));

  // Compteur des tâches restantes
  const remaining = tasks.filter((t) => !t.done).length;
  remainingCount.textContent = remaining;
  remainingLabel.textContent =
    remaining > 1 ? "tâches restantes" : "tâche restante";

  
  if (visible.length === 0) {
    const messages = {
      all: "Aucune tâche pour le moment. Ajoutez-en une ci-dessus.",
      active: "Aucune tâche active.",
      done: "Aucune tâche terminée.",
    };
    emptyMessage.textContent = messages[currentFilter];
    emptyMessage.hidden = false;
  } else {
    emptyMessage.hidden = true;
  }

  clearDoneButton.hidden = !tasks.some((t) => t.done);

  const editField = list.querySelector(".task__edit-input");
  if (editField) {
    editField.focus();
    editField.select();
  }
}

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.hidden = false;
  input.classList.add("is-invalid");
}

function clearError() {
  errorMessage.hidden = true;
  input.classList.remove("is-invalid");
}

form.addEventListener("submit", (event) => {
  event.preventDefault(); // couvre le bouton ET la touche Entrée
  const text = input.value.trim();
  if (text === "") {
    showError("Saisissez une tâche avant de l'ajouter.");
    input.focus();
    return;
  }
  clearError();
  addTask(text);
  input.value = "";
  input.focus();
});

input.addEventListener("input", clearError);

// Délégation d'événements sur la liste
list.addEventListener("click", (event) => {
  const item = event.target.closest(".task");
  if (!item) return;
  const id = Number(item.dataset.id);

  if (event.target.matches(".task__check")) {
    toggleTask(id);
  } else if (event.target.dataset.action === "delete") {
    deleteTask(id);
  } else if (event.target.dataset.action === "edit") {
    editingId = id;
    render();
  }
});

list.addEventListener("keydown", (event) => {
  if (!event.target.matches(".task__edit-input")) return;
  const id = Number(event.target.closest(".task").dataset.id);
  if (event.key === "Enter") {
    updateTask(id, event.target.value);
  } else if (event.key === "Escape") {
    editingId = null;
    render();
  }
});

list.addEventListener("focusout", (event) => {
  if (event.target.matches(".task__edit-input") && editingId !== null) {
    updateTask(
      Number(event.target.closest(".task").dataset.id),
      event.target.value
    );
  }
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    filterButtons.forEach((b) => {
      const active = b === button;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-pressed", active);
    });
    render();
  });
});

clearDoneButton.addEventListener("click", () => {
  tasks = tasks.filter((t) => !t.done);
  saveTasks();
  render();
});

render();
