const root = document.documentElement;
const themeToggle = document.getElementById("theme-toggle");
console.log("Theme button:", themeToggle);
const backToTop = document.getElementById("back-to-top");
const form = document.getElementById("contact-form");
const nameInput = document.getElementById("contact-name");
const emailInput = document.getElementById("contact-email");
const messageInput = document.getElementById("contact-message");
const successMessage = document.getElementById("contact-success");


function applyTheme(theme) {
  if (theme === "dark") {
    root.setAttribute("data-theme", "dark");
  } else {
    root.removeAttribute("data-theme");
  }

  themeToggle.textContent = theme === "dark" ? "Mode clair" : "Mode sombre";
  themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
}

function getSavedTheme() {
  try {
    const savedTheme = localStorage.getItem("cv-theme");
    if (savedTheme === "dark" || savedTheme === "light") return savedTheme;
  } catch (error) {
    
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

themeToggle.addEventListener("click", () => {
  const nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(nextTheme);
  try {
    localStorage.setItem("cv-theme", nextTheme);
  } catch (error) {
    
  }
});

applyTheme(getSavedTheme());

// 2. Bouton retour en haut
window.addEventListener("scroll", () => {
  backToTop.hidden = window.scrollY < 300;
});

backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});


function setFieldError(input, message) {
  const errorElement = document.getElementById(input.id + "-error");
  errorElement.textContent = message;
  errorElement.hidden = message === "";
  input.classList.toggle("is-invalid", message !== "");
  input.setAttribute("aria-invalid", String(message !== ""));
}

function validateName() {
  const message = nameInput.value.trim().length < 2
    ? "Saisissez votre nom (2 caractères minimum)." : "";
  setFieldError(nameInput, message);
  return message === "";
}

function validateEmail() {
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const message = pattern.test(emailInput.value.trim())
    ? "" : "Saisissez une adresse e-mail valide.";
  setFieldError(emailInput, message);
  return message === "";
}

function validateMessage() {
  const message = messageInput.value.trim().length < 10
    ? "Le message doit contenir au moins 10 caractères." : "";
  setFieldError(messageInput, message);
  return message === "";
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  successMessage.hidden = true;

  const isValid = [validateName(), validateEmail(), validateMessage()].every(Boolean);
  if (!isValid) return;

 
  successMessage.textContent = "Merci " + nameInput.value.trim()
    + ", vos informations ont été validées. Le message n'a pas été envoyé.";
  successMessage.hidden = false;
  form.reset();

  [nameInput, emailInput, messageInput].forEach((input) => {
    input.classList.remove("is-invalid");
    input.setAttribute("aria-invalid", "false");
  });
});

nameInput.addEventListener("input", () => {
  if (nameInput.classList.contains("is-invalid")) validateName();
});
emailInput.addEventListener("input", () => {
  if (emailInput.classList.contains("is-invalid")) validateEmail();
});
messageInput.addEventListener("input", () => {
  if (messageInput.classList.contains("is-invalid")) validateMessage();
});
