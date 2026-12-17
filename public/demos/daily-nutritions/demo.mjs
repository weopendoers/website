import { charts, periodDetail } from "./shared/charts.mjs";
import { nutrients } from "./shared/nutrients.mjs";
import { $, esc, monthDay, num, row, total } from "./shared/ui.mjs";
import { exampleDate, exampleEstimate, sampleMeals } from "./fixtures.mjs";

const view = $("#view");
const dialog = $("#entry");
const dialogContent = $("#dialog-content");
const keys = ["kcal", "protein", "carbs", "fat", "fiber"];
let meals = sampleMeals();
let day = exampleDate;
let range = 7;
let metric = "kcal";
let nextId = 1;

const dayMeals = () => meals.filter((meal) => meal.local.startsWith(day));
const byTime = (a, b) => a.local.localeCompare(b.local);
const display = (value, key) => value == null ? "—" : `${num(value)} ${nutrients[key].unit}`;

function overview() {
  const rows = dayMeals();
  return `<div class="heading">
    <div><h1>Meal overview</h1><label class="demo-date">Example date <input id="day" type="date" value="${day}"></label></div>
    <div class="demo-actions">
      <button class="primary" data-add type="button">Add example meal</button>
      <button class="outline" data-estimate type="button">Review example estimate</button>
    </div>
  </div>
  <section class="hero" aria-label="Recorded daily totals">
    <div class="energy"><div class="label">Recorded calories</div><div class="big">${num(total(rows, "kcal"))} <span>kcal</span></div></div>
    <div class="macros demo-breakdown">${keys.slice(1).map((key) =>
      `<div class="macro"><span>${nutrients[key].name}</span><strong>${display(total(rows, key), key)}</strong></div>`
    ).join("")}</div>
    <img src="./shared/harvest.svg" class="dish" alt="">
  </section>
  <section class="card meals">
    <div class="caption"><h2>${monthDay(day)} meal timeline <span class="badge">${rows.length}</span></h2></div>
    ${rows.toSorted(byTime).map((meal) => row(meal)).join("") || "<p>No example meals for this date.</p>"}
    ${rows.some((meal) => keys.some((key) => meal.nutrients[key] == null)) ? '<p class="foot">Some values are missing. Totals show recorded values only.</p>' : ""}
  </section>`;
}

function render() {
  const trends = location.hash === "#trends";
  for (const link of document.querySelectorAll("nav a")) {
    const active = link.hash === (trends ? "#trends" : "#overview");
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  view.innerHTML = trends ? charts(meals, day, range, metric) : overview();
}

function openDialog(title, content) {
  $("#dialog-title").textContent = title;
  dialogContent.innerHTML = content;
  if (!dialog.open) dialog.showModal();
}

function editMeal(meal, estimate = false) {
  const existing = Boolean(meal?.id);
  const values = meal?.nutrients ?? {};
  openDialog(existing ? "Edit example meal" : estimate ? "Review example estimate" : "Add example meal", `
    ${estimate ? "<p>This prewritten example shows what reviewing an AI estimate can look like. Edit the values before adding it. This demo makes no AI request.</p>" : ""}
    <form>
      <label>Example food<input name="name" maxlength="150" required value="${esc(meal?.name)}"></label>
      <label>Example meal time<input name="local" type="datetime-local" required value="${esc(meal?.local ?? `${day}T12:00`)}"></label>
      <label>Example notes<textarea name="notes" rows="2" maxlength="500">${esc(meal?.notes)}</textarea></label>
      <p>Leave unknown values blank.</p>
      <div class="pair">${keys.map((key) => `<label>${nutrients[key].name} (${nutrients[key].unit})
        <input type="number" name="${key}" min="0" max="100000" step="any" value="${values[key] ?? ""}">
      </label>`).join("")}</div>
      <div class="actions"><button class="primary" type="submit">Save example</button>
        ${existing ? '<button class="outline" type="button" data-remove>Remove example</button>' : ""}
      </div>
    </form>`);
  const form = dialogContent.querySelector("form");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const saved = {
      id: meal?.id ?? `draft-${nextId++}`,
      name: data.get("name").trim(),
      notes: data.get("notes").trim(),
      local: data.get("local"),
      zone: "UTC",
      offset: "+00:00",
      nutrients: Object.fromEntries(keys.filter((key) => data.get(key) !== "").map((key) => [key, Number(data.get(key))])),
    };
    if (!saved.name) {
      form.elements.name.focus();
      return;
    }
    meals = [...meals.filter(({ id }) => id !== saved.id), saved];
    day = saved.local.slice(0, 10);
    finish("Example meal saved in this tab.");
  });
  $("[data-remove]")?.addEventListener("click", () => {
    meals = meals.filter(({ id }) => id !== meal.id);
    finish("Example meal removed.");
  });
}

function finish(message) {
  dialog.close();
  render();
  $(".demo-status").textContent = message;
  $("[data-add]").focus();
}

document.addEventListener("click", (event) => {
  const action = event.target.closest("button")?.dataset;
  if (!action) return;
  if ("add" in action) editMeal();
  if ("estimate" in action) editMeal(exampleEstimate(), true);
  if (action.edit) {
    const selected = meals.find(({ id }) => id === action.edit);
    if (selected) editMeal(selected);
  }
  if (action.range) {
    range = Number(action.range);
    render();
    view.querySelector(`[data-range="${range}"]`).focus();
  }
  if (action.day) {
    day = action.day;
    dialog.close();
    location.hash = "overview";
    render();
    $("#day").focus();
  }
  if (action.period) {
    const [from, to] = action.period.split(",");
    openDialog(`${from} to ${to}`, periodDetail(meals, from, to, metric));
  }
});

view.addEventListener("change", (event) => {
  if (event.target.id === "day" && event.target.value) {
    day = event.target.value;
    render();
    $("#day").focus();
  }
  if (event.target.id === "metric") {
    metric = event.target.value;
    render();
    $("#metric").focus();
  }
});

$("#close").onclick = () => dialog.close();
$("#reset").onclick = () => {
  meals = sampleMeals();
  day = exampleDate;
  range = 7;
  metric = "kcal";
  location.hash = "overview";
  $(".demo-status").textContent = "Demo reset to its fictional meals.";
  render();
};
window.addEventListener("hashchange", render);
render();
