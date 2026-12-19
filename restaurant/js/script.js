
const navToggle = document.getElementById("nav-toggle");
const mainNav = document.getElementById("main-nav");

function setMenu(open) {
  mainNav.classList.toggle("is-open", open);
  navToggle.setAttribute("aria-expanded", open);
  navToggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
}

navToggle.addEventListener("click", () => {
  setMenu(!mainNav.classList.contains("is-open"));
});

mainNav.addEventListener("click", (event) => {
  if (event.target.tagName === "A") setMenu(false);
});


document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenu(false);
});


const form = document.getElementById("reservation-form");
const nameInput = document.getElementById("name");
const dateInput = document.getElementById("date");
const peopleInput = document.getElementById("people");
const successMessage = document.getElementById("form-success");


function todayString() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return now.getFullYear() + "-" + month + "-" + day;
}
dateInput.min = todayString();

function setFieldError(input, message) {
  const error = document.getElementById(input.id + "-error");
  error.textContent = message;
  error.hidden = message === "";
  input.classList.toggle("is-invalid", message !== "");
  input.setAttribute("aria-invalid", message !== "");
}

function validateName() {
  const value = nameInput.value.trim();
  const message = value.length < 2 ? "Saisissez votre nom (2 caractères minimum)." : "";
  setFieldError(nameInput, message);
  return message === "";
}

function validateDate() {
  let message = "";
  if (dateInput.value === "") {
    message = "Choisissez une date.";
  } else if (dateInput.value < todayString()) {
    message = "La date ne peut pas être dans le passé.";
  }
  setFieldError(dateInput, message);
  return message === "";
}

function validatePeople() {
  const count = Number(peopleInput.value);
  let message = "";
  if (peopleInput.value.trim() === "" || !Number.isInteger(count) || count < 1 || count > 12) {
    message = "Indiquez un nombre de personnes entre 1 et 12.";
  }
  setFieldError(peopleInput, message);
  return message === "";
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  successMessage.hidden = true;

  // On exécute les trois validations pour afficher toutes les erreurs d'un coup
  const results = [validateName(), validateDate(), validatePeople()];
  if (results.includes(false)) return;

  const prettyDate = new Date(dateInput.value + "T00:00:00").toLocaleDateString("fr-FR", {
    day: "numeric", month: "long", year: "numeric",
  });
  const count = Number(peopleInput.value);
  successMessage.textContent =
    "Merci " + nameInput.value.trim() + " ! Table réservée pour " + count +
    (count > 1 ? " personnes" : " personne") + " le " + prettyDate + ".";
  successMessage.hidden = false;
  form.reset();
  peopleInput.value = 2;
});

nameInput.addEventListener("input", () => { if (nameInput.classList.contains("is-invalid")) validateName(); });
dateInput.addEventListener("input", () => { if (dateInput.classList.contains("is-invalid")) validateDate(); });
peopleInput.addEventListener("input", () => { if (peopleInput.classList.contains("is-invalid")) validatePeople(); });
