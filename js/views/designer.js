// Weiterbildungs-Designer: Assistent in 4 Schritten
import { CATEGORIES, FUTURE_SKILLS, skillById, categoryById } from "../data/futureSkills.js";
import { REGION } from "../data/region.js";
import { ZIELGRUPPEN } from "../data/funding.js";
import { upsert, loadOne, totalHours } from "../store.js";
import { esc } from "./util.js";
import { toast } from "../ui.js";
import { passungHTML, wirePassung } from "./passung.js";

const STEPS = ["Grunddaten", "Future Skills", "Module & Lernziele", "Prüfen & Speichern"];
const FORMATE = { praesenz: "Präsenz", online: "Online (live)", blended: "Blended Learning" };

const emptyDraft = () => ({
  titel: "", zielgruppe: "", berufsfeld: "", format: "blended", beschreibung: "",
  skills: [], module: [], status: "entwurf",
});

// Lernziel-Vorschlag aus der Skill-Beschreibung ("Daten erheben …" -> "Die Teilnehmenden können Daten erheben …")
function lernzielAus(skill) {
  let d = skill.desc.replace(/\.$/, "");
  // Adjektive/Adverbien/Pronomen am Satzanfang klein schreiben, Substantive bleiben groß
  const klein = ["Sich", "Digitale", "Vernetzte", "Einfache", "Neue", "Konstruktiv", "Über"];
  const erstes = d.split(" ")[0];
  if (klein.includes(erstes)) d = erstes.toLowerCase() + d.slice(erstes.length);
  return `Die Teilnehmenden können ${d}.`;
}

function vorschlagModul(skill) {
  return {
    titel: `${skill.name} in der Praxis`,
    stunden: 40,
    skills: [skill.id],
    lernziele: [lernzielAus(skill),
      `Die Teilnehmenden wenden das Gelernte an einem betrieblichen Praxisfall an (z. B. ${skill.examples[0]}).`],
  };
}

// Prüfungen für Schritt 4 und die Fortschrittsanzeige
export function checks(m) {
  const zg = ZIELGRUPPEN[m.zielgruppe];
  const h = totalHours(m);
  const covered = new Set(m.module.flatMap((x) => x.skills));
  const uncovered = m.skills.filter((s) => !covered.has(s));
  const cats = new Set(m.skills.map((id) => skillById(id).cat));
  const list = [
    { ok: !!m.titel.trim(), text: "Titel ist vergeben" },
    { ok: !!zg, text: "Zielgruppe ist gewählt" },
    { ok: !!m.berufsfeld, text: "Berufsfeld mit regionalem Bezug ist gewählt" },
    { ok: m.skills.length > 0, text: "Mindestens ein Future Skill ist ausgewählt" },
    { ok: m.module.length > 0, text: "Mindestens ein Modul ist angelegt" },
    { ok: m.module.every((x) => x.titel.trim() && Number(x.stunden) > 0), text: "Alle Module haben Titel und Stunden" },
    { ok: m.module.every((x) => x.lernziele.length > 0), text: "Alle Module haben Lernziele" },
    { ok: uncovered.length === 0, warn: true,
      text: uncovered.length ? `Nicht in Modulen abgedeckt: ${uncovered.map((s) => skillById(s).name).join(", ")}` : "Alle gewählten Skills sind in Modulen abgedeckt" },
    { ok: cats.size >= 2, warn: true, text: "Skills aus mindestens zwei Kategorien (ausgewogenes Profil)" },
  ];
  if (m.zielgruppe === "kmu") {
    list.push({ ok: h > zg.mindestStunden, text: `Umfang über ${zg.mindestStunden} Stunden (§ 82 SGB III) – aktuell ${h} Std.` });
  }
  return list;
}

export function renderDesigner(el, params) {
  const existing = params?.get("id") ? loadOne(params.get("id")) : null;
  const state = { step: 0, m: existing ? structuredClone(existing) : emptyDraft(), saved: false };

  function draw() {
    const m = state.m;
    el.innerHTML = `
      <h1>${existing ? "Weiterbildung bearbeiten" : "Weiterbildung entwerfen"}</h1>
      <p class="lead">Schritt für Schritt zur Maßnahme, die Future Skills fördert und zum Arbeitsmarkt in ${esc(REGION.name)} passt.</p>
      <ol class="stepper">
        ${STEPS.map((s, i) => `<li class="${i === state.step ? "current" : i < state.step ? "done" : ""}">
          <button data-goto="${i}"><span>${i + 1}</span>${s}</button></li>`).join("")}
      </ol>
      <div class="card" id="step-body">${[step1, step2, step3, step4][state.step](m)}</div>
      <div class="wizard-nav">
        <button class="btn secondary" id="back" ${state.step === 0 ? "disabled" : ""}>← Zurück</button>
        <span id="live" class="live"></span>
        <button class="btn secondary" id="save-draft">Zwischenspeichern</button>
        ${state.step < STEPS.length - 1 ? `<button class="btn" id="next">Weiter →</button>` : ""}
      </div>`;
    wire();
    wirePassung(el);
    updateLive();
  }

  // ---------- Schritt 1: Grunddaten ----------
  function step1(m) {
    const bf = REGION.berufsfelder.find((b) => b.id === m.berufsfeld);
    return `
      <h2>1. Grunddaten</h2>
      <label class="field"><span>Titel der Weiterbildung *</span>
        <input type="text" data-field="titel" value="${esc(m.titel)}" placeholder="z. B. Digitale Kompetenzen in der Pflege" /></label>

      <div class="field"><span>Zielgruppe *</span>
        <div class="grid grid-2">
          ${Object.values(ZIELGRUPPEN).map((z) => `
            <label class="choice ${m.zielgruppe === z.id ? "selected" : ""}">
              <input type="radio" name="zg" value="${z.id}" ${m.zielgruppe === z.id ? "checked" : ""} />
              <strong>${esc(z.name)}</strong>
              <small>${esc(z.instrument)} · ${esc(z.rechtsgrundlage)}</small>
              <small>Ziel: ${esc(z.ziel)}</small>
            </label>`).join("")}
        </div>
      </div>

      <div class="grid grid-2">
        <label class="field"><span>Berufsfeld (Fachkräftebedarf Nordthüringen) *</span>
          <select data-field="berufsfeld" data-redraw>
            <option value="">– bitte wählen –</option>
            ${REGION.berufsfelder.map((b) => `<option value="${b.id}" ${m.berufsfeld === b.id ? "selected" : ""}>${esc(b.name)} (Bedarf: ${b.bedarf})</option>`).join("")}
          </select></label>
        <label class="field"><span>Lernformat</span>
          <select data-field="format">
            ${Object.entries(FORMATE).map(([k, v]) => `<option value="${k}" ${m.format === k ? "selected" : ""}>${v}</option>`).join("")}
          </select></label>
      </div>
      ${bf ? `<p class="hint">Für dieses Berufsfeld empfohlene Future Skills:
        ${bf.skills.map((id) => `<span class="chip outline">${esc(skillById(id).name)}</span>`).join("")}</p>` : ""}

      <label class="field"><span>Kurzbeschreibung / Ziel der Maßnahme</span>
        <textarea data-field="beschreibung" rows="3" placeholder="Wen wollen Sie wofür qualifizieren?">${esc(m.beschreibung)}</textarea></label>`;
  }

  // ---------- Schritt 2: Future Skills ----------
  function step2(m) {
    const bf = REGION.berufsfelder.find((b) => b.id === m.berufsfeld);
    const empfohlen = new Set(bf?.skills ?? []);
    return `
      <h2>2. Future Skills auswählen</h2>
      <div class="toolbar">
        <span class="hint" style="margin:0">${m.skills.length} ausgewählt. Empfehlung: 3–6 Skills aus mindestens zwei Kategorien.</span>
        ${bf ? `<button class="btn secondary small" id="take-reco">Empfehlungen für „${esc(bf.name)}“ übernehmen</button>` : ""}
      </div>
      ${CATEGORIES.map((c) => `
        <h3 style="margin-top:1.2rem;color:${c.color}">${esc(c.name)}</h3>
        <div class="grid grid-3">
          ${FUTURE_SKILLS.filter((s) => s.cat === c.id).map((s) => `
            <button class="skill-toggle ${m.skills.includes(s.id) ? "on" : ""}" data-skill="${s.id}" style="--cat-color:${c.color}" aria-pressed="${m.skills.includes(s.id)}">
              <strong>${esc(s.name)}</strong>
              ${empfohlen.has(s.id) ? `<span class="chip tag-hoch">regional empfohlen</span>` : ""}
              <small>${esc(s.desc)}</small>
            </button>`).join("")}
        </div>`).join("")}`;
  }

  // ---------- Schritt 3: Module ----------
  function step3(m) {
    return `
      <h2>3. Module & Lernziele</h2>
      <div class="toolbar">
        <button class="btn secondary small" id="add-mod">+ Leeres Modul</button>
        <button class="btn secondary small" id="suggest" ${m.skills.length ? "" : "disabled"}>Module aus Skills vorschlagen</button>
        <span class="hint" style="margin:0">Lernziele: eins pro Zeile, möglichst als beobachtbares Verhalten („Die Teilnehmenden können …“).</span>
      </div>
      ${m.module.length ? m.module.map((x, i) => `
        <div class="module">
          <div class="module-head">
            <strong>Modul ${i + 1}</strong>
            <span>
              <button class="btn secondary small" data-up="${i}" ${i === 0 ? "disabled" : ""} title="nach oben">↑</button>
              <button class="btn secondary small" data-del-mod="${i}">Entfernen</button>
            </span>
          </div>
          <div class="grid" style="grid-template-columns: 1fr 140px">
            <label class="field"><span>Modultitel</span><input type="text" data-mod="${i}" data-mfield="titel" value="${esc(x.titel)}" /></label>
            <label class="field"><span>Stunden (UE)</span><input type="number" min="0" step="4" data-mod="${i}" data-mfield="stunden" value="${esc(x.stunden)}" /></label>
          </div>
          <div class="field"><span>Geförderte Future Skills</span>
            <div>${m.skills.map((id) => `
              <label class="check"><input type="checkbox" data-mod="${i}" data-mskill="${id}" ${x.skills.includes(id) ? "checked" : ""} /> ${esc(skillById(id).name)}</label>`).join("") || `<span class="hint">Zuerst in Schritt 2 Skills auswählen.</span>`}
            </div>
          </div>
          <label class="field"><span>Lernziele</span>
            <textarea rows="3" data-mod="${i}" data-mfield="lernziele">${esc(x.lernziele.join("\n"))}</textarea></label>
        </div>`).join("") : `<div class="empty">Noch keine Module. Lassen Sie sich Module vorschlagen oder legen Sie ein leeres an.</div>`}`;
  }

  // ---------- Schritt 4: Prüfen ----------
  function step4(m) {
    const zg = ZIELGRUPPEN[m.zielgruppe];
    const bf = REGION.berufsfelder.find((b) => b.id === m.berufsfeld);
    const c = checks(m);
    const blocking = c.filter((x) => !x.ok && !x.warn);
    return `
      <h2>4. Prüfen & Speichern</h2>
      <div class="grid grid-2">
        <div>
          <h3>${esc(m.titel || "(ohne Titel)")}</h3>
          <p class="hint">${esc(zg?.name ?? "–")} · ${esc(zg?.rechtsgrundlage ?? "")} · ${esc(FORMATE[m.format])}<br/>
            Berufsfeld: ${esc(bf?.name ?? "–")} · Gesamtumfang: <strong>${totalHours(m)} Std.</strong></p>
          ${m.beschreibung ? `<p>${esc(m.beschreibung)}</p>` : ""}
          <div>${m.skills.map((id) => { const s = skillById(id); return `<span class="chip" style="background:${categoryById(s.cat).color}">${esc(s.name)}</span>`; }).join("")}</div>
          <ol class="summary-mods">${m.module.map((x) => `<li><strong>${esc(x.titel)}</strong> (${Number(x.stunden) || 0} Std.)
            <ul>${x.lernziele.map((l) => `<li>${esc(l)}</li>`).join("")}</ul></li>`).join("")}</ol>
        </div>
        <div>
          <h3>Qualitätscheck</h3>
          <ul class="checklist">${c.map((x) => `<li class="${x.ok ? "ok" : x.warn ? "warn" : "bad"}">${esc(x.text)}</li>`).join("")}</ul>
          <label class="field"><span>Status</span>
            <select data-field="status">
              <option value="entwurf" ${m.status === "entwurf" ? "selected" : ""}>Entwurf</option>
              <option value="fertig" ${m.status === "fertig" ? "selected" : ""} ${blocking.length ? "disabled" : ""}>Fertig</option>
            </select></label>
          ${blocking.length ? `<p class="hint">„Fertig“ ist möglich, sobald alle roten Punkte erfüllt sind.</p>` : ""}
          <button class="btn" id="save-final">Maßnahme speichern</button>
        </div>
      </div>
      <hr style="border:0;border-top:1px solid var(--line);margin:1.5rem 0" />
      <h2>Arbeitsmarkt-Passung ${esc(REGION.name)}</h2>
      ${passungHTML(m)}`;
  }

  // ---------- Live-Anzeige ----------
  function updateLive() {
    const m = state.m;
    const h = totalHours(m);
    const live = el.querySelector("#live");
    let txt = `${m.skills.length} Skills · ${m.module.length} Module · ${h} Std.`;
    let cls = "";
    if (m.zielgruppe === "kmu") {
      const min = ZIELGRUPPEN.kmu.mindestStunden;
      txt += h > min ? ` ✓ über ${min} Std.` : ` – noch ${min - h + 1} Std. bis zur Förderfähigkeit nach § 82`;
      cls = h > min ? "ok" : "warn";
    }
    live.textContent = state.saved ? "Gespeichert ✓ · " + txt : txt;
    live.className = "live " + cls;
  }

  function persist() {
    state.m.id = upsert(state.m);
    state.saved = true;
    // URL auf Bearbeiten-Modus setzen, ohne neu zu rendern
    try { history.replaceState(null, "", `#/designer?id=${state.m.id}`); } catch { /* in eingebetteter Ansicht nicht erlaubt */ }
  }

  // ---------- Events ----------
  function wire() {
    const m = state.m;
    el.querySelectorAll("[data-goto]").forEach((b) => b.onclick = () => { state.step = +b.dataset.goto; draw(); });
    el.querySelector("#back").onclick = () => { state.step--; draw(); };
    el.querySelector("#next")?.addEventListener("click", () => { state.step++; draw(); });
    el.querySelector("#save-draft").onclick = () => { persist(); updateLive(); };

    // einfache Felder
    el.querySelectorAll("[data-field]").forEach((inp) => {
      const ev = inp.tagName === "SELECT" ? "change" : "input";
      inp.addEventListener(ev, () => {
        m[inp.dataset.field] = inp.value; state.saved = false;
        if (inp.hasAttribute("data-redraw")) draw(); else updateLive();
      });
    });
    el.querySelectorAll("input[name=zg]").forEach((r) => r.onchange = () => { m.zielgruppe = r.value; state.saved = false; draw(); });

    // Skills
    el.querySelectorAll("[data-skill]").forEach((b) => b.onclick = () => {
      const id = b.dataset.skill;
      m.skills = m.skills.includes(id) ? m.skills.filter((s) => s !== id) : [...m.skills, id];
      m.module.forEach((x) => { x.skills = x.skills.filter((s) => m.skills.includes(s)); });
      state.saved = false; draw();
    });
    el.querySelector("#take-reco")?.addEventListener("click", () => {
      const bf = REGION.berufsfelder.find((b) => b.id === m.berufsfeld);
      m.skills = [...new Set([...m.skills, ...bf.skills])]; state.saved = false; draw();
    });

    // Module
    el.querySelector("#add-mod")?.addEventListener("click", () => {
      m.module.push({ titel: "", stunden: 40, skills: [], lernziele: [] }); state.saved = false; draw();
    });
    el.querySelector("#suggest")?.addEventListener("click", () => {
      const covered = new Set(m.module.flatMap((x) => x.skills));
      const neu = m.skills.filter((id) => !covered.has(id)).map((id) => vorschlagModul(skillById(id)));
      if (!neu.length) { toast("Alle gewählten Skills sind bereits in Modulen abgedeckt."); return; }
      m.module.push(...neu); state.saved = false; draw();
    });
    el.querySelectorAll("[data-del-mod]").forEach((b) => b.onclick = () => {
      m.module.splice(+b.dataset.delMod, 1); state.saved = false; draw();
    });
    el.querySelectorAll("[data-up]").forEach((b) => b.onclick = () => {
      const i = +b.dataset.up; [m.module[i - 1], m.module[i]] = [m.module[i], m.module[i - 1]]; draw();
    });
    el.querySelectorAll("[data-mfield]").forEach((inp) => inp.addEventListener("input", () => {
      const x = m.module[+inp.dataset.mod];
      const f = inp.dataset.mfield;
      x[f] = f === "lernziele" ? inp.value.split("\n").map((l) => l.trim()).filter(Boolean)
        : f === "stunden" ? Number(inp.value) || 0 : inp.value;
      state.saved = false; updateLive();
    }));
    el.querySelectorAll("[data-mskill]").forEach((cb) => cb.onchange = () => {
      const x = m.module[+cb.dataset.mod];
      x.skills = cb.checked ? [...x.skills, cb.dataset.mskill] : x.skills.filter((s) => s !== cb.dataset.mskill);
      state.saved = false;
    });

    el.querySelector("#save-final")?.addEventListener("click", () => {
      persist(); location.hash = "#/massnahmen";
    });
  }

  draw();
}
