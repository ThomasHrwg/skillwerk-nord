import { REGION, QUELLEN } from "../data/region.js";
import { skillById } from "../data/futureSkills.js";
import { loadAll } from "../store.js";
import { passungHTML, wirePassung } from "./passung.js";
import { esc } from "./util.js";

const de = (n) => n.toLocaleString("de-DE", Number.isInteger(n) && n > 100 ? {} : { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export function renderRegion(el) {
  const g = REGION.gesamt;
  const e = REGION.thueringenEngpass;
  const maxAlq = Math.max(...REGION.kreise.map((k) => k.alq), REGION.bund.alq, g.alq) * 1.15;
  const rows = [
    ...[...REGION.kreise].sort((a, b) => b.alq - a.alq).map((k) => ({ name: k.name, alq: k.alq, cls: "" })),
    { name: "Nordthüringen gesamt", alq: g.alq, cls: "total" },
    { name: "Deutschland", alq: REGION.bund.alq, cls: "ref" },
  ];
  const massnahmen = loadAll();

  el.innerHTML = `
    <h1>Arbeitsmarkt ${esc(REGION.name)}</h1>
    <p class="lead">Bezirk der ${esc(REGION.agentur)} · Stand: ${esc(REGION.stand)}. Grundlage für die regionale Begründung Ihrer Maßnahmen.</p>

    <div class="grid grid-4">
      <div class="card kpi"><div class="value">${de(g.arbeitslose)}</div><div class="label">Arbeitslose (${g.veraenderungVormonat > 0 ? "+" : ""}${g.veraenderungVormonat} zum Vormonat)</div></div>
      <div class="card kpi"><div class="value">${de(g.alq)} %</div><div class="label">Arbeitslosenquote (Bund: ${de(REGION.bund.alq)} %)</div></div>
      <div class="card kpi"><div class="value">${g.anteilLangzeit} %</div><div class="label">davon langzeitarbeitslos</div></div>
      <div class="card kpi"><div class="value">${de(g.unterbeschaeftigung)} %</div><div class="label">Unterbeschäftigungsquote</div></div>
    </div>

    <div class="grid grid-2 section">
      <div class="card">
        <h2>Arbeitslosenquote nach Landkreis</h2>
        <div class="hbars" role="img" aria-label="Arbeitslosenquoten der Landkreise im Vergleich">
          ${rows.map((r) => `
            <div class="hbar ${r.cls}">
              <span class="hbar-label">${esc(r.name)}</span>
              <span class="hbar-track"><i style="width:${(r.alq / maxAlq) * 100}%"></i></span>
              <span class="hbar-val">${de(r.alq)} %</span>
            </div>`).join("")}
        </div>
      </div>
      <div class="card">
        <h2>Fachkräfteengpässe in Thüringen</h2>
        <p style="font-size:.9rem;margin-top:-.3rem">Engpassanalyse der BA, Berichtsjahr ${e.berichtsjahr}:
          <strong>${e.berufsgruppen} Berufsgruppen</strong> mit Engpass, ${e.beobachtung} weitere unter Beobachtung.
          Von rund ${de(e.neueStellen)} neu gemeldeten Stellen entfielen ${de(e.davonEngpass)} auf Engpassberufe.</p>
        <div>${e.bereiche.map((b) => `<span class="chip tag-hoch">${esc(b)}</span>`).join("")}</div>
      </div>
    </div>

    <h2 class="section">Arbeitsmarkt-Abgleich Ihrer Maßnahmen</h2>
    <div class="card">
      ${massnahmen.length ? `
        <label class="field" style="max-width:520px"><span>Maßnahme auswählen</span>
          <select id="pick">${massnahmen.map((m) => `<option value="${esc(m.id)}">${esc(m.titel || "(ohne Titel)")}</option>`).join("")}</select></label>
        <div id="passung"></div>`
      : `<div class="empty">Noch keine Maßnahmen vorhanden. <a href="#/designer">Jetzt eine entwerfen →</a></div>`}
    </div>

    <h2 class="section">Landkreise</h2>
    <div class="grid grid-4">
      ${REGION.kreise.map((k) => `
        <div class="card">
          <h3>${esc(k.name)}</h3>
          <div style="color:var(--muted);font-size:.85rem;margin-bottom:.6rem">Kreissitz: ${esc(k.sitz)} · ALQ ${de(k.alq)} %</div>
          ${k.branchen.map((b) => `<span class="chip outline">${esc(b)}</span>`).join("")}
        </div>`).join("")}
    </div>

    <h2 class="section">Berufsfelder und Future Skills</h2>
    <table class="list card" style="padding:0">
      <thead><tr><th>Berufsfeld</th><th>Bedarf</th><th>Relevante Future Skills</th></tr></thead>
      <tbody>${REGION.berufsfelder.map((b) => `
        <tr>
          <td>${esc(b.name)}</td>
          <td><span class="chip tag-${b.bedarf}">${b.engpassTH ? "Engpass TH" : "regional relevant"}</span></td>
          <td>${b.skills.map((id) => `<span class="chip outline">${esc(skillById(id).name)}</span>`).join("")}</td>
        </tr>`).join("")}
      </tbody>
    </table>

    <h2 class="section">Regionale Herausforderungen</h2>
    <div class="grid grid-2">
      ${REGION.trends.map((t) => `<div class="card"><h3>${esc(t.titel)}</h3><p style="margin:0;font-size:.9rem">${esc(t.text)}</p></div>`).join("")}
    </div>

    <div class="sources section">
      <strong>Quellen</strong>
      <ul>${Object.values(QUELLEN).map((q) => `<li><a href="${esc(q.url)}" target="_blank" rel="noopener">${esc(q.titel)}</a></li>`).join("")}</ul>
      <p>Zuordnung der Branchen zu Landkreisen und der Future Skills zu Berufsfeldern: fachliche Einschätzung, bitte regelmäßig prüfen.
        Monatswerte bitte monatlich in <code>js/data/region.js</code> aktualisieren.</p>
    </div>
  `;

  const pick = el.querySelector("#pick");
  if (pick) {
    const show = () => {
      const box = el.querySelector("#passung");
      box.innerHTML = passungHTML(massnahmen.find((m) => m.id === pick.value));
      wirePassung(box);
    };
    pick.addEventListener("change", show);
    show();
  }
}
