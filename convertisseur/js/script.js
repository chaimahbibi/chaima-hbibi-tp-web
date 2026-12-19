


function unit(label, symbol, factor) {
  return { label: label, symbol: symbol, factor: factor };
}

const CATEGORIES = {
  longueur: {
    label: "Longueur",
    units: {
      m: unit("Mètre (m)", "m", 1),
      km: unit("Kilomètre (km)", "km", 1000),
      cm: unit("Centimètre (cm)", "cm", 0.01),
      mm: unit("Millimètre (mm)", "mm", 0.001),
      mi: unit("Mile (mi)", "mi", 1609.344),
      ft: unit("Pied (ft)", "ft", 0.3048),
    },
  },
  masse: {
    label: "Masse",
    units: {
      kg: unit("Kilogramme (kg)", "kg", 1),
      g: unit("Gramme (g)", "g", 0.001),
      t: unit("Tonne (t)", "t", 1000),
      lb: unit("Livre (lb)", "lb", 0.45359237),
      oz: unit("Once (oz)", "oz", 0.028349523125),
    },
  },
  temperature: {
    label: "Température",
    units: {
      c: { label: "Celsius (°C)", symbol: "°C" },
      f: { label: "Fahrenheit (°F)", symbol: "°F" },
      k: { label: "Kelvin (K)", symbol: "K" },
    },
  },
  devises: {
    label: "Devises",
    
    units: {
      TND: unit("Dinar tunisien (TND)", "TND", 1),
      EUR: unit("Euro (EUR)", "EUR", 3.4),
      USD: unit("Dollar américain (USD)", "USD", 3.0),
    },
  },
};


const categorySelect = document.getElementById("category");
const valueInput = document.getElementById("value");
const fromSelect = document.getElementById("from-unit");
const toSelect = document.getElementById("to-unit");
const swapButton = document.getElementById("swap");
const errorMessage = document.getElementById("error");
const resultOutput = document.getElementById("result");
const rateNote = document.getElementById("rate-note");

let touched = false; 


function fillSelect(select, entries) {
  select.innerHTML = "";
  entries.forEach(([key, label]) => {
    const option = document.createElement("option");
    option.value = key;
    option.textContent = label;
    select.appendChild(option);
  });
}

function loadCategory() {
  const category = CATEGORIES[categorySelect.value];
  const entries = Object.entries(category.units).map(([key, u]) => [key, u.label]);
  fillSelect(fromSelect, entries);
  fillSelect(toSelect, entries);
  fromSelect.value = entries[0][0];
  toSelect.value = entries[1][0];
  rateNote.hidden = categorySelect.value !== "devises";
  update();
}


function parseValue(raw) {
  const text = raw.trim().replace(/\s/g, "").replace(",", ".");
  if (text === "") return { error: "Saisissez une valeur à convertir." };
  if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(text)) return { error: "La valeur doit être un nombre (ex. 12,5)." };
  return { value: Number(text) };
}

function toCelsius(value, from) {
  if (from === "f") return ((value - 32) * 5) / 9;
  if (from === "k") return value - 273.15;
  return value;
}

function fromCelsius(value, to) {
  if (to === "f") return (value * 9) / 5 + 32;
  if (to === "k") return value + 273.15;
  return value;
}

function convert(value, categoryKey, from, to) {
  const category = CATEGORIES[categoryKey];
  if (categoryKey === "temperature") {
    const celsius = toCelsius(value, from);
    if (celsius < -273.15) return { error: "Cette température est inférieure au zéro absolu." };
    return { value: fromCelsius(celsius, to) };
  }
  return { value: (value * category.units[from].factor) / category.units[to].factor };
}

// Nombre arrondi (6 décimales max) et lisible (séparateurs français)
function format(number) {
  return number.toLocaleString("fr-FR", { maximumFractionDigits: 6 });
}


function showError(message) {
  errorMessage.textContent = message;
  errorMessage.hidden = false;
  valueInput.classList.add("is-invalid");
  valueInput.setAttribute("aria-invalid", "true");
  resultOutput.textContent = "—";
}

function clearError() {
  errorMessage.hidden = true;
  valueInput.classList.remove("is-invalid");
  valueInput.setAttribute("aria-invalid", "false");
}

function update() {
  const parsed = parseValue(valueInput.value);
  if (parsed.error) {
    if (touched) showError(parsed.error);
    else resultOutput.textContent = "—";
    return;
  }

  const categoryKey = categorySelect.value;
  const result = convert(parsed.value, categoryKey, fromSelect.value, toSelect.value);
  if (result.error) {
    showError(result.error);
    return;
  }

  clearError();
  const units = CATEGORIES[categoryKey].units;
  resultOutput.textContent =
    format(parsed.value) + " " + units[fromSelect.value].symbol +
    " = " + format(result.value) + " " + units[toSelect.value].symbol;
}


valueInput.addEventListener("input", () => {
  touched = true;
  update();
});

fromSelect.addEventListener("change", update);
toSelect.addEventListener("change", update);
categorySelect.addEventListener("change", loadCategory);

swapButton.addEventListener("click", () => {
  const previousFrom = fromSelect.value;
  fromSelect.value = toSelect.value;
  toSelect.value = previousFrom;
  update();
});


fillSelect(categorySelect, Object.entries(CATEGORIES).map(([key, c]) => [key, c.label]));
loadCategory();
