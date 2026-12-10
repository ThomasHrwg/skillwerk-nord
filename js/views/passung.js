// Gemeinsame Darstellung des Arbeitsmarkt-Abgleichs (Region-Seite & Designer)
import { marktPassung, bedarfsbegruendung } from "../matching.js";
import { esc } from "./util.js";

export function passungHTML(m) {
  const p = marktPassung(m);
  return `
    <div class="passung">
      <div class="score ${p.stufe.cls}"><strong>${p.score}</strong><span>/100</span><small>${p.stufe.label}</small></div>
      <ul class="kriterien">
        ${p.kriterien.map((k) => `
          <li>
            <div class="k-head"><span>${esc(k.titel)}</span><span>${k.punkte}/${k.max}</span></div>
            <div class="bar"><i style="width:${(k.punkte / k.max) * 100}%"></i></div>
            <small>${esc(k.text)}</small>
          </li>`).join("")}
      </ul>
    </div>
    <h3 style="margin-top:1.25rem">Regionale Bedarfsbegründung (Textbaustein)</h3>
    <textarea class="begruendung" rows="9" readonly>${esc(bedarfsbegruendung(m))}</textarea>
    <button class="btn secondary small" data-copy>In Zwischenablage kopieren</button>`;
}

export function wirePassung(root) {
  root.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
    const ta = b.previousElementSibling;
    try { await navigator.clipboard.writeText(ta.value); } catch { ta.select(); document.execCommand("copy"); }
    b.textContent = "Kopiert ✓";
    setTimeout(() => (b.textContent = "In Zwischenablage kopieren"), 1500);
  }));
}
