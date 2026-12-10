// Einfacher Hash-Router: #/pfad -> View-Funktion(container)
import { renderDashboard } from "./views/dashboard.js";
import { renderSkills } from "./views/skills.js";
import { renderMassnahmen } from "./views/massnahmen.js";
import { renderRegion } from "./views/region.js";
import { renderDesigner } from "./views/designer.js";
import { renderAZAV } from "./views/azav.js";
import { renderAntrag } from "./views/antrag.js";
import { renderFoerderung } from "./views/foerderung.js";
import { renderRechtliches } from "./views/rechtliches.js";
import { aufClaude, kontoSpeicher } from "./platform.js";
import { verbindeKonto, beiStatus } from "./store.js";

const routes = {
  "/": renderDashboard,
  "/skills": renderSkills,
  "/massnahmen": renderMassnahmen,
  "/region": renderRegion,
  "/designer": renderDesigner,
  "/azav": renderAZAV,
  "/antrag": renderAntrag,
  "/foerderung": renderFoerderung,
  "/rechtliches": renderRechtliches,
};

function render() {
  const [rawPath, query = ""] = location.hash.replace(/^#/, "").split("?");
  const path = rawPath || "/";
  const view = routes[path] ?? routes["/"];
  const main = document.getElementById("view");
  main.innerHTML = "";
  view(main, new URLSearchParams(query));
  document.querySelectorAll(".sidebar a").forEach((a) =>
    a.classList.toggle("active", a.dataset.route === path));
  main.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", render);
render();

// Auf claude.ai: privaten Kontospeicher verbinden, dann einmal neu zeichnen
const statusEl = document.getElementById("speicher-status");
function zeigeStatus(text, art = "") { if (statusEl) { statusEl.textContent = text; statusEl.dataset.art = art; } }
if (aufClaude) {
  zeigeStatus("Verbinde mit Ihrem Konto …");
  beiStatus((s) => {
    if (s.status === "gesichert") zeigeStatus("✓ In Ihrem Claude-Konto gespeichert (nur für Sie sichtbar)", "ok");
    if (s.status === "fehler") zeigeStatus("⚠ Speichern im Konto fehlgeschlagen – Änderungen bleiben vorerst nur in diesem Browser", "warn");
  });
  kontoSpeicher().then(async (k) => {
    if (!k) { zeigeStatus("Kontospeicher nicht verfügbar – Daten bleiben nur in diesem Browser. Bitte regelmäßig sichern.", "warn"); return; }
    try {
      await verbindeKonto(k);
      zeigeStatus("✓ Daten werden in Ihrem Claude-Konto gespeichert (nur für Sie sichtbar)", "ok");
      const aktiv = document.activeElement;
      if (!aktiv || !["INPUT", "TEXTAREA", "SELECT"].includes(aktiv.tagName)) render();
    } catch {
      zeigeStatus("⚠ Kontodaten konnten nicht geladen werden – Daten bleiben vorerst nur in diesem Browser.", "warn");
    }
  });
} else {
  zeigeStatus("Daten liegen in diesem Browser – unter „Meine Maßnahmen“ regelmäßig sichern.");
}
