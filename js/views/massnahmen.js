import { loadAll, remove, totalHours, seedExample, exportJSON, importJSON } from "../store.js";
import { dateiSpeichern } from "../platform.js";
import { toast, ask } from "../ui.js";
import { ZIELGRUPPEN } from "../data/funding.js";
import { REGION } from "../data/region.js";
import { skillById } from "../data/futureSkills.js";
import { esc, fmtDate } from "./util.js";

export function renderMassnahmen(el) {
  const list = loadAll();
  el.innerHTML = `
    <h1>Meine Maßnahmen</h1>
    <p class="lead">Alle Weiterbildungen, die in diesem Browser gespeichert sind.</p>
    <div class="toolbar">
      <a class="btn" href="#/designer">+ Neue Weiterbildung</a>
      ${list.length ? "" : `<button class="btn secondary" id="seed">Beispielmaßnahme laden</button>`}
      <span style="margin-left:auto"></span>
      <button class="btn secondary" id="export" ${list.length ? "" : "disabled"}>Daten sichern (.json)</button>
      <label class="btn secondary">Sicherung laden<input type="file" id="import" accept=".json,application/json" hidden/></label>
    </div>
    ${list.length ? `
      <table class="list card" style="padding:0">
        <thead><tr><th>Titel</th><th>Zielgruppe</th><th>Berufsfeld</th><th>Future Skills</th><th>Std.</th><th>Geändert</th><th></th></tr></thead>
        <tbody>${list.map((m) => `
          <tr>
            <td><strong>${esc(m.titel)}</strong><br/><small style="color:var(--muted)">${m.status === "fertig" ? "fertig" : "Entwurf"}</small></td>
            <td>${esc(ZIELGRUPPEN[m.zielgruppe]?.rechtsgrundlage ?? "–")}</td>
            <td>${esc(REGION.berufsfelder.find((b) => b.id === m.berufsfeld)?.name ?? "–")}</td>
            <td>${(m.skills ?? []).map((id) => `<span class="chip outline">${esc(skillById(id)?.name ?? id)}</span>`).join("")}</td>
            <td>${totalHours(m)}</td>
            <td>${fmtDate(m.geaendert)}</td>
            <td style="white-space:nowrap">
              <a class="btn secondary small" href="#/designer?id=${esc(m.id)}">Bearbeiten</a>
              <a class="btn secondary small" href="#/azav?id=${esc(m.id)}">AZAV</a>
              <button class="btn secondary small" data-del="${esc(m.id)}">Löschen</button></td>
          </tr>`).join("")}
        </tbody>
      </table>` : `<div class="card empty">Noch keine Maßnahmen gespeichert.</div>`}
  `;
  el.querySelector("#export").onclick = () =>
    dateiSpeichern(new Blob([exportJSON()], { type: "application/json" }), `SkillWerk-Nord_Sicherung_${new Date().toISOString().slice(0, 10)}.json`);
  el.querySelector("#import").onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try { const n = importJSON(await f.text()); toast(`${n} Maßnahme(n) geladen.`); renderMassnahmen(el); }
    catch (err) { toast("Die Datei konnte nicht gelesen werden: " + err.message, 6000); }
  };
  el.querySelector("#seed")?.addEventListener("click", () => { seedExample(); renderMassnahmen(el); });
  el.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", async () => {
    if (await ask("Diese Maßnahme wirklich löschen?", { ok: "Löschen", danger: true })) { remove(b.dataset.del); renderMassnahmen(el); toast("Maßnahme gelöscht."); }
  }));
}
