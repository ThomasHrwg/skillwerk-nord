import { CATEGORIES, FUTURE_SKILLS, categoryById } from "../data/futureSkills.js";
import { REGION, regionalRelevance } from "../data/region.js";
import { esc } from "./util.js";

const MAX_REL = Math.max(...FUTURE_SKILLS.map((s) => regionalRelevance(s.id)));

export function renderSkills(el) {
  let activeCat = "alle";
  let query = "";
  let sortRegional = false;

  el.innerHTML = `
    <h1>Future Skills</h1>
    <p class="lead">21 Zukunftskompetenzen in vier Kategorien (Future-Skills-Framework, Stifterverband 2021).
      Die Balken zeigen, wie stark ein Skill in Berufsfeldern mit Fachkräftebedarf in ${esc(REGION.name)} gefragt ist.</p>
    <div class="toolbar">
      <input type="search" id="q" placeholder="Skill oder Anwendungsbeispiel suchen …" />
      <button class="filter-btn" data-cat="alle" aria-pressed="true">Alle</button>
      ${CATEGORIES.map((c) => `<button class="filter-btn" data-cat="${c.id}" aria-pressed="false">${esc(c.name)}</button>`).join("")}
      <label style="margin-left:auto;font-size:.85rem"><input type="checkbox" id="sort" /> nach regionaler Relevanz sortieren</label>
    </div>
    <div class="grid grid-3" id="cards"></div>
  `;

  const cards = el.querySelector("#cards");

  function draw() {
    const q = query.toLowerCase();
    let items = FUTURE_SKILLS.filter((s) =>
      (activeCat === "alle" || s.cat === activeCat) &&
      (!q || [s.name, s.desc, ...s.examples].join(" ").toLowerCase().includes(q)));
    if (sortRegional) items = [...items].sort((a, b) => regionalRelevance(b.id) - regionalRelevance(a.id));

    cards.innerHTML = items.length ? items.map((s) => {
      const c = categoryById(s.cat);
      const rel = regionalRelevance(s.id);
      const felder = REGION.berufsfelder.filter((b) => b.skills.includes(s.id)).map((b) => b.name);
      return `
        <article class="card skill-card" style="--cat-color:${c.color}">
          <div class="meta">${esc(c.name)}</div>
          <h3>${esc(s.name)}</h3>
          <p>${esc(s.desc)}</p>
          <div>${s.examples.map((e) => `<span class="chip outline">${esc(e)}</span>`).join("")}</div>
          <div class="relevance" title="${esc(felder.join(", ") || "keine Zuordnung")}" style="margin-top:.6rem">
            Regional: ${Array.from({ length: MAX_REL }, (_, i) => `<i class="${i < rel ? "on" : ""}"></i>`).join("")}
          </div>
        </article>`;
    }).join("") : `<div class="empty">Keine Treffer.</div>`;
  }

  el.querySelector("#q").addEventListener("input", (e) => { query = e.target.value; draw(); });
  el.querySelector("#sort").addEventListener("change", (e) => { sortRegional = e.target.checked; draw(); });
  el.querySelectorAll(".filter-btn").forEach((b) => b.addEventListener("click", () => {
    activeCat = b.dataset.cat;
    el.querySelectorAll(".filter-btn").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    draw();
  }));
  draw();
}
