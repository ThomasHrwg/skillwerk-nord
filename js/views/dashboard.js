import { loadAll, totalHours, seedExample } from "../store.js";
import { FUTURE_SKILLS, skillById, categoryById } from "../data/futureSkills.js";
import { REGION, regionalRelevance } from "../data/region.js";
import { esc, fmtDate } from "./util.js";

export function renderDashboard(el) {
  const list = loadAll();
  const covered = new Set(list.flatMap((m) => m.skills ?? []));
  const topRegional = [...FUTURE_SKILLS]
    .sort((a, b) => regionalRelevance(b.id) - regionalRelevance(a.id))
    .slice(0, 6);

  el.innerHTML = `
    <h1>Übersicht</h1>
    <p class="lead">Entwickeln Sie Weiterbildungen, die Future Skills fördern – passend zum Arbeitsmarkt
      in ${esc(REGION.name)} und zu den Förderinstrumenten der Agentur für Arbeit.</p>

    <div class="grid grid-4">
      <div class="card kpi"><div class="value">${list.length}</div><div class="label">Maßnahmen geplant</div></div>
      <div class="card kpi"><div class="value">${list.filter((m) => m.zielgruppe === "arbeitsuchend").length}</div><div class="label">für Arbeitsuchende (§ 81)</div></div>
      <div class="card kpi"><div class="value">${list.filter((m) => m.zielgruppe === "kmu").length}</div><div class="label">für Beschäftigte in KMU (§ 82)</div></div>
      <div class="card kpi"><div class="value">${covered.size}/${FUTURE_SKILLS.length}</div><div class="label">Future Skills abgedeckt</div></div>
    </div>

    <div class="grid grid-2 section">
      <div class="card">
        <h2>Zuletzt bearbeitet</h2>
        ${list.length ? `
          <table class="list">
            <thead><tr><th>Titel</th><th>Stunden</th><th>Geändert</th></tr></thead>
            <tbody>${list.slice(0, 5).map((m) => `
              <tr><td>${esc(m.titel)}</td><td>${totalHours(m)}</td><td>${fmtDate(m.geaendert)}</td></tr>`).join("")}
            </tbody>
          </table>` : `
          <div class="empty">
            Noch keine Maßnahmen angelegt.<br/><br/>
            <button class="btn secondary" id="seed">Beispielmaßnahme laden</button>
          </div>`}
        <p style="margin-top:1rem"><a class="btn" href="#/designer">+ Neue Weiterbildung entwerfen</a></p>
      </div>

      <div class="card">
        <h2>Regional besonders gefragt</h2>
        <p style="color:var(--muted);font-size:.9rem;margin-top:-.4rem">
          Future Skills, die in Berufsfeldern mit Fachkräftebedarf in ${esc(REGION.name)} am häufigsten vorkommen.</p>
        ${topRegional.map((s) => {
          const c = categoryById(s.cat);
          return `<div style="display:flex;justify-content:space-between;align-items:center;padding:.4rem 0;border-bottom:1px solid var(--line)">
            <span>${esc(s.name)} <span class="chip" style="background:${c.color}">${c.short}</span></span>
            <span class="chip ${covered.has(s.id) ? "outline" : "tag-hoch"}">${covered.has(s.id) ? "abgedeckt" : "Lücke"}</span>
          </div>`;
        }).join("")}
        <p style="margin-top:1rem"><a href="#/region">Zur Arbeitsmarktlage →</a></p>
      </div>
    </div>
  `;

  el.querySelector("#seed")?.addEventListener("click", () => { seedExample(); renderDashboard(el); });
}
