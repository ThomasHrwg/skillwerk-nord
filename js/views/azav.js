// AZAV-Assistent: führt Schritt für Schritt von der Future-Skills-Idee zur zulassungsfähigen Maßnahme.
import { loadAll, loadOne, upsert } from "../store.js";
import { RECHTSGRUNDLAGEN, ZIELE_45, KRITERIEN, METHODEN, VERTRAGSPUNKTE, KOOP_TYPEN,
  azavLeer, modulAZAV, vorschlaege, beispielMassnahme } from "../data/azav.js";
import { stunden, kalkulation, pruefung, eur, dauerKategorie, massnahmenliste } from "../azav-logic.js";
import { BDKS_45 } from "../data/funding.js";
import { skillById } from "../data/futureSkills.js";
import { REGION } from "../data/region.js";
import { passungHTML, wirePassung } from "./passung.js";
import { esc } from "./util.js";
import { ask } from "../ui.js";

// Schritte mit Bezug zu Antragskapitel und Prüfkriterium – die "Logik" des Prozesses
const STEPS = [
  { id: "grund", titel: "Rechtsgrundlage & Eckdaten", phase: "Planen", kapitel: "Kap. 1, 3", kriterien: ["2.1", "2.10"],
    warum: "Die Rechtsgrundlage entscheidet über Fachbereich, Gutschein, Förderlogik und welche Formulare die Fachkundige Stelle erwartet.",
    tipp: "Weiterbildung mit Abschluss/Zertifikat → § 81 (Bildungsgutschein). Beschäftigte in KMU → § 82 (über 120 Std.). Aktivierung, Orientierung, Coaching → § 45 (AVGS)." },
  { id: "traeger", titel: "Träger & Standorte", phase: "Planen", kapitel: "Kap. 0, 2, 7.1", kriterien: ["2.6"],
    warum: "Die Maßnahme wird immer für konkrete Standorte zugelassen. Räume müssen zur Zielgruppe und zu den Inhalten passen.",
    tipp: "Jede Adresse, an der unterrichtet wird, angeben – auch Werkstätten oder Ausweichräume. Grundriss und Fotos als Anlage beifügen." },
  { id: "markt", titel: "Arbeitsmarktbezug & Netzwerk", phase: "Begründen", kapitel: "Kap. 5", kriterien: ["2.4"],
    warum: "Die Fachkundige Stelle prüft, ob die Maßnahme in regionale Arbeitsmarktentwicklungen eingebunden ist – mit benannten Quellen.",
    tipp: "Aktuelle Zahlen der Agentur verwenden, Engpassberufe benennen und Kooperationen konkret beschreiben (was genau tut der Partner?)." },
  { id: "zielgruppe", titel: "Zielgruppe & Zugang", phase: "Begründen", kapitel: "Kap. 6.1, 6.3", kriterien: ["2.1", "2.3"],
    warum: "Zielgruppe und Zugangsvoraussetzungen müssen eindeutig sein und zum Maßnahmeziel passen. Eine Eignungsfeststellung ist Pflicht.",
    tipp: "Auch Ausschlusskriterien (Kontraindikationen) benennen – das zeigt Professionalität und schützt vor Abbrüchen." },
  { id: "ziele", titel: "Ziele, Indikatoren, Messung", phase: "Gestalten", kapitel: "Kap. 6.2", kriterien: ["2.1"],
    warum: "Jedes Ziel braucht einen überprüfbaren Indikator und ein Messinstrument – das ist die Grundlage für Lernerfolgskontrollen und Erfolgsnachweise.",
    tipp: "Future Skills als beobachtbares Verhalten formulieren: „kann Prüfdaten in einer Tabelle auswerten“ statt „hat Datenkompetenz“." },
  { id: "module", titel: "Module & zeitlicher Ablauf", phase: "Gestalten", kapitel: "Kap. 6.4, 6.5", kriterien: ["2.1", "2.10", "2.11"],
    warum: "Jedes Modul wird in der Maßnahmenliste eine eigene Zeile – getrennt nach Gruppen- und Einzelanteil. Stunden der Inhalte müssen aufgehen.",
    tipp: "Gruppenunterricht, Einzelcoaching und betriebliche Phasen getrennt erfassen. Bei § 45 sind betriebliche Phasen zeitlich begrenzt." },
  { id: "methodik", titel: "Methodik & Lernerfolg", phase: "Gestalten", kapitel: "Kap. 6.6–6.8", kriterien: ["2.2", "2.3"],
    warum: "Methoden und Materialien müssen zur Zielgruppe passen; Lernerfolgskontrollen und individuelle Begleitung sind nachzuweisen.",
    tipp: "Future Skills lernt man durch Anwenden: Projektarbeit mit echten Betriebsaufgaben und digitale Lernphasen kombinieren." },
  { id: "querschnitt", titel: "Gender, Diversität & Feedback", phase: "Gestalten", kapitel: "Kap. 6.9, 6.10", kriterien: ["2.3"],
    warum: "Gleichstellung und Teilnehmendenrückmeldung sind feste Bestandteile des Konzepts und des Qualitätsmanagements.",
    tipp: "Konkrete Maßnahmen nennen (z. B. familienfreundliche Zeiten, Rollenvorbilder), nicht nur Grundsätze." },
  { id: "personal", titel: "Personal & Ausstattung", phase: "Absichern", kapitel: "Kap. 7.2, 7.3", kriterien: ["2.6", "2.3"],
    warum: "Für jede Lehrkraft wird ein Personalbogen mit Qualifikation eingereicht; die Vertretung muss geregelt sein.",
    tipp: "Für Future-Skills-Inhalte Praxis- und Digitalerfahrung der Lehrkräfte hervorheben (z. B. Zertifikate zu KI, Datenanalyse)." },
  { id: "vertrag", titel: "Beratung & Teilnahmevertrag", phase: "Absichern", kapitel: "Kap. 8", kriterien: ["2.5", "2.11"],
    warum: "Der Teilnahmevertrag muss Rücktritt, Kündigung und Kosten regeln; Praktika brauchen einen dreiseitigen Vertrag.",
    tipp: "Kündigung bei Arbeitsaufnahme immer ohne Frist ermöglichen – das ist zentral für die Zulassung." },
  { id: "kalkulation", titel: "Kalkulation", phase: "Absichern", kapitel: "Kostenplan", kriterien: ["2.9"],
    warum: "Der Kostensatz je Teilnehmerstunde muss nachvollziehbar hergeleitet und wirtschaftlich sein; bei FbW wird er mit den B-DKS verglichen.",
    tipp: "Jede Position mit Rechenweg angeben (z. B. Raumkosten je Woche × Modulwochen). Über B-DKS nur mit Begründung." },
  { id: "abschluss", titel: "Zertifikat & Prüfung", phase: "Einreichen", kapitel: "Kap. 9, Anlagen", kriterien: ["2.7", "2.8", "2.12"],
    warum: "Zum Schluss werden alle Kriterien der Fachkundigen Stelle geprüft und das Antragspaket erzeugt.",
    tipp: "Erst einreichen, wenn alle Kriterien grün sind. Gelbe Hinweise im Konzept begründen." },
];

// ---------- Pfad-Helfer ----------
const getP = (o, p) => p.split(".").reduce((x, k) => x?.[k], o);
function setP(o, p, v) { const ks = p.split("."); const last = ks.pop(); ks.reduce((x, k) => (x[k] ??= {}), o)[last] = v; }

// ---------- Eingabe-Bausteine ----------
const inp = (label, path, m, attrs = "") =>
  `<label class="field"><span>${label}</span><input type="text" data-bind="${path}" value="${esc(getP(m, path))}" ${attrs}/></label>`;
const num = (label, path, m, attrs = "") =>
  `<label class="field"><span>${label}</span><input type="number" data-bind="${path}" data-num value="${esc(getP(m, path))}" ${attrs}/></label>`;
const area = (label, path, m, rows = 4, ph = "") =>
  `<label class="field"><span>${label}</span><textarea data-bind="${path}" rows="${rows}" placeholder="${esc(ph)}">${esc(getP(m, path))}</textarea></label>`;
const lines = (label, path, m, rows = 4) =>
  `<label class="field"><span>${label} <small class="hint">(eine Angabe pro Zeile)</small></span><textarea data-lines="${path}" rows="${rows}">${esc((getP(m, path) ?? []).join("\n"))}</textarea></label>`;
const sel = (label, path, m, opts, redraw = false) =>
  `<label class="field"><span>${label}</span><select data-bind="${path}" ${redraw ? "data-redraw" : ""}>${opts.map(([v, t]) =>
    `<option value="${esc(v)}" ${String(getP(m, path)) === String(v) ? "selected" : ""}>${esc(t)}</option>`).join("")}</select></label>`;

function rowTable(path, m, cols, addLabel) {
  const rows = getP(m, path) ?? [];
  return `
    <table class="list edit-table">
      <thead><tr>${cols.map((c) => `<th style="width:${c.w ?? "auto"}">${c.label}</th>`).join("")}<th></th></tr></thead>
      <tbody>${rows.map((r, i) => `<tr>${cols.map((c) => `<td>${c.area
        ? `<textarea rows="2" data-row="${path}" data-i="${i}" data-k="${c.key}">${esc(r[c.key])}</textarea>`
        : `<input type="text" data-row="${path}" data-i="${i}" data-k="${c.key}" value="${esc(r[c.key])}" ${c.list ? `list="${c.list}"` : ""}/>`}</td>`).join("")}
        <td><button class="btn secondary small" data-row-del="${path}" data-i="${i}" title="Zeile entfernen">✕</button></td></tr>`).join("")}
      </tbody>
    </table>
    <button class="btn secondary small" data-row-add="${path}" data-keys="${cols.map((c) => c.key).join(",")}">+ ${addLabel}</button>`;
}

// ---------- Landing: Maßnahme wählen ----------
function renderStart(el) {
  const list = loadAll();
  el.innerHTML = `
    <h1>AZAV-Assistent</h1>
    <p class="lead">Führt Sie in 12 Schritten von der Future-Skills-Weiterbildung zur zulassungsfähigen Maßnahme –
      aufgebaut nach der üblichen Gliederung eines Zulassungsantrags: Konzept (Kapitel 0–10), Maßnahmenliste, Kalkulation und
      die Prüfkriterien 2.1–2.12 der Fachkundigen Stelle.</p>

    <div class="phases">
      ${["Planen", "Begründen", "Gestalten", "Absichern", "Einreichen"].map((ph, i) => `
        <div class="phase"><span>${i + 1}</span><strong>${ph}</strong>
          <small>${STEPS.filter((s) => s.phase === ph).map((s) => esc(s.titel)).join(" · ")}</small></div>`).join("")}
    </div>

    <div class="card section">
      <h2>Maßnahme auswählen</h2>
      ${list.length ? `<table class="list">
        <thead><tr><th>Maßnahme</th><th>Rechtsgrundlage</th><th>AZAV-Stand</th><th></th></tr></thead>
        <tbody>${list.map((m) => {
          const pr = m.azav ? pruefung(m) : null;
          return `<tr><td><strong>${esc(m.titel || "(ohne Titel)")}</strong></td>
            <td>${m.azav ? esc(RECHTSGRUNDLAGEN[m.azav.rechtsgrundlage].kurz) : "–"}</td>
            <td>${pr ? `${pr.ok}/${pr.gesamt} Kriterien erfüllt` : "noch nicht begonnen"}</td>
            <td style="white-space:nowrap"><a class="btn small" href="#/azav?id=${esc(m.id)}">${m.azav ? "Fortsetzen" : "Starten"}</a>
              ${m.azav ? `<a class="btn secondary small" href="#/antrag?id=${esc(m.id)}">Antrag ansehen</a>` : ""}</td></tr>`;
        }).join("")}</tbody></table>` : `<div class="empty">Noch keine Maßnahmen. Entwerfen Sie zuerst eine Weiterbildung oder laden Sie das Beispiel.</div>`}
      <div class="toolbar" style="margin-top:1rem">
        <a class="btn secondary" href="#/designer">+ Neue Weiterbildung entwerfen</a>
        <button class="btn secondary" id="beispiel">Anonymisierte Beispielmaßnahme laden</button>
      </div>
      <p class="hint">Die Beispielmaßnahme „NordStart Digital“ ist frei erfunden. Aufbau, Modullogik und Kalkulationsschema folgen dem
        üblichen Muster zugelassener § 45-Maßnahmen; Träger, Titel, Orte und Partner sind fiktiv.</p>
    </div>`;
  el.querySelector("#beispiel").onclick = () => {
    const id = upsert(beispielMassnahme());
    location.hash = `#/azav?id=${id}`;
  };
}

// ---------- Assistent ----------
export function renderAZAV(el, params) {
  const id = params?.get("id");
  const stored = id && loadOne(id);
  if (!stored) return renderStart(el);

  const m = structuredClone(stored);
  if (!m.azav) {
    m.azav = azavLeer();
    m.azav.rechtsgrundlage = m.zielgruppe === "kmu" ? "82" : "81";
  }
  if (m.azav.ziel45 === "2") m.azav.ziel45 = "1"; // Nr. 2 weggefallen
  m.module = (m.module ?? []).map(modulAZAV);
  const state = { step: Number(params.get("step")) || 0 };
  const bf = () => REGION.berufsfelder.find((b) => b.id === m.berufsfeld);
  const save = () => upsert(m);

  function draw() {
    const s = STEPS[state.step];
    el.innerHTML = `
      <div class="azav-head">
        <div><h1>AZAV-Assistent</h1><p class="lead" style="margin:0">${esc(m.titel || "(ohne Titel)")}</p></div>
        <a class="btn secondary" href="#/antrag?id=${esc(m.id)}">Antrag ansehen →</a>
      </div>
      <div class="azav-layout">
        <nav class="azav-steps">
          ${STEPS.map((x, i) => `<button data-goto="${i}" class="${i === state.step ? "current" : ""}">
            <span>${i + 1}</span><span>${esc(x.titel)}<small>${esc(x.phase)} · ${esc(x.kapitel)}</small></span></button>`).join("")}
        </nav>
        <div>
          <div class="why"><strong>Warum dieser Schritt?</strong> ${esc(s.warum)}
            <div class="krit">Prüfkriterien: ${s.kriterien.map((k) => `<span class="chip outline">${k} ${esc(KRITERIEN.find((x) => x.nr === k).titel)}</span>`).join("")}</div>
            <div class="tipp">💡 ${esc(s.tipp)}</div>
          </div>
          <div class="card" id="body">${BODY[s.id]()}</div>
          <div class="wizard-nav">
            <button class="btn secondary" id="prev" ${state.step === 0 ? "disabled" : ""}>← Zurück</button>
            <button class="btn secondary" id="fill">Vorschläge in leere Felder übernehmen</button>
            <span class="live" id="live"></span>
            ${state.step < STEPS.length - 1 ? `<button class="btn" id="next">Weiter →</button>` : `<a class="btn" href="#/antrag?id=${esc(m.id)}">Antrag erzeugen →</a>`}
          </div>
        </div>
      </div>`;
    wire();
    live();
  }

  function live() {
    const h = stunden(m);
    const k = kalkulation(m);
    const p = pruefung(m);
    el.querySelector("#live").innerHTML =
      `${h.intern} Std. intern${h.betrieb ? ` + ${h.betrieb} betrieblich` : ""} · ${eur(k.stdSatz)}/TN-Std. · <strong class="${p.bereit ? "ok" : ""}">${p.ok}/${p.gesamt} Kriterien</strong> · gespeichert ✓`;
  }

  // ---------- Schritt-Inhalte ----------
  const BODY = {
    grund: () => {
      const a = m.azav;
      return `
        <h2>1. Rechtsgrundlage & Eckdaten</h2>
        ${inp("Bezeichnung der Maßnahme *", "titel", m)}
        <div class="grid grid-2">
          ${sel("Rechtsgrundlage *", "azav.rechtsgrundlage", m, Object.values(RECHTSGRUNDLAGEN).map((r) => [r.id, `${r.kurz} – ${r.name}`]), true)}
          ${a.rechtsgrundlage === "45"
            ? sel("Maßnahmeziel (Standard für alle Module)", "azav.ziel45", m, ZIELE_45.map((z) => [z.id, z.text]))
            : `<div class="grid" style="grid-template-columns:1fr 140px">${inp("Bildungsziel", "azav.bildungsziel", m, 'placeholder="z. B. Fachkraft für digitale Produktionsprozesse"')}${inp("DKZ (BERUFENET)", "azav.dkz", m)}</div>`}
        </div>
        ${a.rechtsgrundlage === "45" ? `<label class="check"><input type="checkbox" data-bind="azav.langzeit" data-bool ${a.langzeit ? "checked" : ""}/>
          Zielgruppe: Langzeitarbeitslose bzw. Personen mit schwerwiegenden Vermittlungshemmnissen (betriebliche Maßnahmeteile bis 12 statt 6 Wochen, § 45 Abs. 8)</label>` : ""}
        <p class="hint">${esc(RECHTSGRUNDLAGEN[a.rechtsgrundlage].fachbereich)} · Förderung über ${esc(RECHTSGRUNDLAGEN[a.rechtsgrundlage].gutschein)}</p>
        <div class="grid grid-4">
          ${sel("Einstieg", "azav.einstieg", m, [["fest", "Fester Starttermin"], ["laufend", "Laufender Einstieg"]])}
          ${num("Teilnehmende je Gruppe", "azav.tnZahl", m, 'min="1"')}
          <label class="field"><span>Beginn</span><input type="date" data-bind="azav.beginn" value="${esc(a.beginn)}"/></label>
          <label class="field"><span>Ende</span><input type="date" data-bind="azav.ende" value="${esc(a.ende)}"/></label>
        </div>
        ${inp("Wöchentliche Anwesenheit", "azav.wochenstunden", m, 'placeholder="z. B. 20 bis 30 Stunden"')}
        <p class="hint">Region: Bezirk der ${esc(REGION.agentur)} (${REGION.kreise.map((k) => esc(k.name)).join(", ")}).</p>`;
    },
    traeger: () => `
      <h2>2. Träger & Standorte</h2>
      <div class="grid grid-2">${inp("Name des Trägers *", "azav.traeger.name", m)}${inp("Trägerzulassung", "azav.traeger.zulassung", m, 'placeholder="z. B. AZAV-Trägerzulassung, Fachbereiche 1 und 4"')}</div>
      <div class="grid grid-2">${inp("Anschrift", "azav.traeger.anschrift", m)}${inp("Kontakt", "azav.traeger.kontakt", m)}</div>
      ${area("Trägerdarstellung (Erfahrung, Schwerpunkte, vergleichbare Projekte)", "azav.traeger.darstellung", m, 5)}
      <h3>Durchführungsorte</h3>
      ${rowTable("azav.standorte", m, [{ key: "adresse", label: "Adresse", w: "35%" }, { key: "raeume", label: "Räume & Ausstattung", area: true }], "Standort")}`,
    markt: () => `
      <h2>3. Arbeitsmarktbezug & Netzwerk</h2>
      <p class="hint">Automatisch aus den Regionaldaten (Stand ${esc(REGION.stand)}) und Ihrer Skill-Auswahl berechnet. Berufsfeld: <strong>${esc(bf()?.name ?? "nicht gewählt")}</strong>
        – änderbar im <a href="#/designer?id=${esc(m.id)}">Designer</a>.</p>
      <div id="passung">${passungHTML(m)}</div>
      <h3 style="margin-top:1.5rem">Kooperations- und Netzwerkpartner (Kap. 5.3)</h3>
      <p class="hint">Partner-<em>Typen</em> genügen für das Konzept; konkrete Betriebe in Anlagen oder Absichtserklärungen nachweisen.</p>
      <datalist id="koop">${KOOP_TYPEN.map((k) => `<option value="${esc(k)}">`).join("")}</datalist>
      ${rowTable("azav.kooperation", m, [{ key: "partner", label: "Partner", w: "35%", list: "koop" }, { key: "inhalt", label: "Inhalt der Zusammenarbeit", area: true }], "Partner")}`,
    zielgruppe: () => `
      <h2>4. Zielgruppe & Zugang</h2>
      ${area("Zielgruppe der Maßnahme *", "azav.zielgruppe", m, 4)}
      ${lines("Zugangsvoraussetzungen *", "azav.zugang", m, 4)}
      ${area("Ausschlusskriterien / Kontraindikationen", "azav.kontraindikation", m, 2)}
      ${area("Eignungsfeststellung vor Beginn *", "azav.eignung", m, 3)}`,
    ziele: () => `
      <h2>5. Ziele, Indikatoren der Zielerreichung, Messinstrumente</h2>
      <p class="hint">Gewählte Future Skills: ${(m.skills ?? []).map((id) => `<span class="chip outline">${esc(skillById(id).name)}</span>`).join("") || "–"}</p>
      ${rowTable("azav.ziele", m, [{ key: "ziel", label: "Ziel", w: "20%" }, { key: "indikatoren", label: "Indikatoren", area: true }, { key: "messung", label: "Messinstrumente", area: true }], "Ziel")}`,
    module: () => {
      const is45 = m.azav.rechtsgrundlage === "45";
      return `
        <h2>6. Module & zeitlicher Ablauf</h2>
        <p class="hint">Gruppe = Unterricht im Klassenverband · Einzel = Coaching je TN · Betrieb = Praktikum/betriebliche Phase. Die Inhalte eines Moduls verteilen die Gruppenstunden (bzw. bei reinen Einzelmodulen die Coachingstunden).</p>
        ${m.module.map((x, i) => {
          const soll = Number(x.stunden) > 0 ? Number(x.stunden) : Number(x.einzel);
          const ist = x.inhalte.reduce((s, c) => s + (Number(c.h) || 0), 0);
          return `
          <div class="module">
            <div class="module-head"><strong>Modul ${i + 1}</strong>
              <span><button class="btn secondary small" data-mup="${i}" ${i === 0 ? "disabled" : ""}>↑</button>
              <button class="btn secondary small" data-mdel="${i}">Entfernen</button></span></div>
            <div class="grid" style="grid-template-columns: 2fr repeat(4, 1fr)">
              <label class="field"><span>Modultitel</span><input type="text" data-mod="${i}" data-mk="titel" value="${esc(x.titel)}"/></label>
              <label class="field"><span>Wochen</span><input type="number" min="0" data-mod="${i}" data-mk="wochen" value="${esc(x.wochen)}"/></label>
              <label class="field"><span>Std. Gruppe</span><input type="number" min="0" data-mod="${i}" data-mk="stunden" value="${esc(x.stunden)}"/></label>
              <label class="field"><span>Std. Einzel</span><input type="number" min="0" data-mod="${i}" data-mk="einzel" value="${esc(x.einzel)}"/></label>
              <label class="field"><span>Std. Betrieb</span><input type="number" min="0" data-mod="${i}" data-mk="betrieb" value="${esc(x.betrieb)}"/></label>
            </div>
            ${is45 ? `<label class="field"><span>Maßnahmeziel dieses Moduls</span><select data-mod="${i}" data-mk="ziel45">
              <option value="">wie Gesamtmaßnahme</option>${ZIELE_45.map((z) => `<option value="${z.id}" ${x.ziel45 === z.id ? "selected" : ""}>${esc(z.text)}</option>`).join("")}</select></label>` : ""}
            <div class="field"><span>Inhalte mit Stunden <small id="sum-${i}" class="hint ${soll === ist ? "" : "warn-text"}">(Summe ${ist} von ${soll} Std.)</small></span>
              <table class="list edit-table"><tbody>
                ${x.inhalte.map((c, j) => `<tr><td><input type="text" data-inh="${i}" data-j="${j}" data-k="text" value="${esc(c.text)}"/></td>
                  <td style="width:90px"><input type="number" min="0" data-inh="${i}" data-j="${j}" data-k="h" value="${esc(c.h)}"/></td>
                  <td style="width:40px"><button class="btn secondary small" data-inh-del="${i}" data-j="${j}">✕</button></td></tr>`).join("")}
              </tbody></table>
              <button class="btn secondary small" data-inh-add="${i}">+ Inhalt</button>
            </div>
            <label class="field"><span>Lernziele (eine pro Zeile)</span><textarea rows="2" data-mlines="${i}">${esc((x.lernziele ?? []).join("\n"))}</textarea></label>
            <p class="hint">Dauerkategorie Maßnahmenliste: ${dauerKategorie(Number(x.wochen) || 0)}</p>
          </div>`;
        }).join("")}
        <button class="btn secondary" id="madd">+ Modul hinzufügen</button>`;
    },
    methodik: () => `
      <h2>7. Methodik, Lernerfolgskontrollen, Begleitung</h2>
      <div class="field"><span>Eingesetzte Methoden *</span><div class="checks">
        ${METHODEN.map((x) => `<label class="check"><input type="checkbox" data-multi="azav.methoden" value="${x.id}" ${m.azav.methoden.includes(x.id) ? "checked" : ""}/> ${esc(x.name)}</label>`).join("")}
      </div></div>
      ${area("Methodisch-didaktisches Konzept *", "azav.methodik", m, 5)}
      ${area("Durchführung von Lernerfolgskontrollen *", "azav.lernerfolg", m, 3)}
      ${area("Individuelle begleitende Unterstützung", "azav.begleitung", m, 3)}`,
    querschnitt: () => `
      <h2>8. Gender-Mainstreaming, Diversität & Rückmeldungen</h2>
      ${area("Berücksichtigung von Gleichstellung und Diversität", "azav.gender", m, 4)}
      ${area("Rückmeldungen der Teilnehmenden / Evaluation", "azav.feedback", m, 3)}`,
    personal: () => `
      <h2>9. Personal & technische Ausstattung</h2>
      ${rowTable("azav.personal", m, [{ key: "rolle", label: "Funktion", w: "28%" }, { key: "qualifikation", label: "Qualifikation", area: true }, { key: "umfang", label: "Einsatz", w: "22%" }], "Person/Funktion")}
      ${area("Vertretungsregelung *", "azav.vertretung", m, 2)}
      ${area("Technische Ausstattung & Lernmittel *", "azav.technik", m, 3)}`,
    vertrag: () => {
      const h = stunden(m);
      return `
        <h2>10. Beratung & Teilnahmevertrag</h2>
        ${area("Beratung der Interessierten vor Beginn *", "azav.beratung", m, 3)}
        <div class="field"><span>Bestandteile des Teilnahmevertrags</span><div class="checks">
          ${VERTRAGSPUNKTE.map((v) => `<label class="check"><input type="checkbox" data-multi="azav.vertrag" value="${v.id}" ${m.azav.vertrag.includes(v.id) ? "checked" : ""}/> ${esc(v.text)} ${v.pflicht ? '<span class="chip tag-hoch">Pflicht</span>' : ""}</label>`).join("")}
        </div></div>
        <label class="check"><input type="checkbox" data-bind="azav.praktikumsvertrag" data-bool ${m.azav.praktikumsvertrag ? "checked" : ""}/> Dreiseitige Praktikumsvereinbarung (Teilnehmende, Betrieb, Träger) liegt vor
          ${h.betrieb ? `<span class="chip tag-hoch">erforderlich – ${h.betrieb} Std. Betrieb</span>` : ""}</label>`;
    },
    kalkulation: () => {
      const k = m.azav.kalk;
      const kalk = kalkulation(m);
      const fbw = m.azav.rechtsgrundlage !== "45";
      return `
        <h2>11. Kalkulation</h2>
        <p class="hint">Übliches Kalkulationsschema: Personal je Stunde + Sachkosten je Woche + Material je TN, geteilt durch die Gruppengröße, zzgl. Verwaltung und Risiko/Gewinn. <strong>Alle Werte sind Beispielwerte – bitte mit Ihren tatsächlichen Kosten ersetzen.</strong></p>
        <div class="grid grid-4">
          ${num("Personal Gruppe (€/Std.)", "azav.kalk.persGruppe", m)}
          ${num("Personal Einzelcoaching (€/Std.)", "azav.kalk.persEinzel", m)}
          ${num("Raumkosten (€/Woche)", "azav.kalk.raumWoche", m)}
          ${num("IT, Lizenzen, Telefon (€/Woche)", "azav.kalk.itWoche", m)}
          ${num("Lernmaterial (€/TN je Modul)", "azav.kalk.materialTN", m)}
          ${num("Berufsgenossenschaft (€/Woche)", "azav.kalk.bgWoche", m)}
          ${num("Verwaltung (%)", "azav.kalk.verwaltung", m)}
          ${num("Risiko & Gewinn (%)", "azav.kalk.risiko", m)}
        </div>
        <div id="kalk-table">${kalkTable(kalk)}</div>
        ${fbw ? `<div class="grid grid-2">${num("B-DKS für das Bildungsziel (€/TN-Std.)", "azav.kalk.bdks", m, 'step="0.01"')}
          <div class="field"><span>Vergleich</span><div id="bdks" class="hint" style="padding-top:.5rem"></div></div></div>
          <p class="hint">Den Wert für Ihr Bildungsziel finden Sie in der B-DKS-Tabelle berufliche Weiterbildung 2026 der BA (gültig ab 01.07.2026) – siehe <a href="#/foerderung">Förder-Check</a>.</p>`
          : `<h3>Vergleich mit den B-DKS 2026 für § 45 (Stand ${BDKS_45.stand})</h3><div id="bdks45"></div>`}
        ${area("Begründung bei Überschreitung des B-DKS", "azav.kalk.begruendung", m, 2)}`;
    },
    abschluss: () => {
      const p = pruefung(m);
      return `
        <h2>12. Zertifikat, Erklärung & Prüfung</h2>
        ${lines("Inhalte des Teilnahmezertifikats *", "azav.zertifikat", m, 4)}
        ${sel("Bestätigung der zuständigen Stelle (2.7)", "azav.zustaendigeStelle", m, [["entfaellt", "Entfällt – kein geregelter Abschluss"], ["liegt_vor", "Liegt vor"], ["fehlt", "Erforderlich, liegt noch nicht vor"]], true)}
        <label class="check"><input type="checkbox" data-bind="azav.erklaerung" data-bool data-redraw ${m.azav.erklaerung ? "checked" : ""}/> Wir erklären, dass wir die aktuellen Empfehlungen des Beirats nach § 182 SGB III kennen und anwenden.</label>
        <h3 style="margin-top:1.5rem">Prüfung nach den Kriterien der Fachkundigen Stelle – ${p.ok}/${p.gesamt} erfüllt</h3>
        <ul class="checklist">${p.liste.map((k) => `<li class="${k.status === "ok" ? "ok" : k.status === "hinweis" ? "warn" : "bad"}">
          <strong>${k.nr} ${esc(k.titel)}</strong> – <span class="hint">${esc(k.frage)}</span>
          ${k.hinweise.length ? `<ul class="sub">${k.hinweise.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}</li>`).join("")}</ul>
        ${p.bereit ? `<div class="notice ok-notice">Alle Pflichtkriterien sind erfüllt. Das Antragspaket kann erzeugt und der Fachkundigen Stelle vorgelegt werden.</div>`
          : `<div class="notice">Noch offene Punkte – klicken Sie links auf den passenden Schritt.</div>`}`;
    },
  };

  function kalkTable(kalk) {
    return `<table class="list" style="margin:1rem 0">
      <thead><tr><th>Modul</th><th>Wo.</th><th>Std. G/E/B</th><th>Gruppe je TN</th><th>Einzel je TN</th><th>Summe je TN</th></tr></thead>
      <tbody>${kalk.zeilen.map((z) => `<tr><td>${esc(z.titel)}</td><td>${z.wochen}</td><td>${z.gruppeStd}/${z.einzelStd}/${z.betriebStd}</td>
        <td>${eur(z.gruppeTN)}</td><td>${eur(z.einzelTN)}</td><td><strong>${eur(z.summeTN)}</strong></td></tr>`).join("")}
        <tr class="sum"><td colspan="5">Maßnahmekosten je Teilnehmer:in (${kalk.tn} TN je Gruppe)</td><td><strong>${eur(kalk.proTN)}</strong></td></tr>
        <tr class="sum"><td colspan="5">Kostensatz je Teilnehmerstunde (intern)</td><td><strong>${eur(kalk.stdSatz)}</strong></td></tr>
      </tbody></table>`;
  }

  function bdks45Table() {
    return `<table class="list"><thead><tr><th>Zeile</th><th>Art</th><th>Kostensatz</th><th>B-DKS</th><th></th></tr></thead><tbody>
      ${massnahmenliste(m).map((r) => `<tr><td>${esc(r.bez)}</td><td>${esc(r.art)}</td><td>${eur(r.stdSatz)}</td><td>${r.bdks ? eur(r.bdks) : "–"}</td>
        <td>${r.bdks == null ? '<span class="chip outline">kein B-DKS</span>' : r.stdSatz <= r.bdks ? '<span class="chip" style="background:#2F7D32">im Rahmen</span>' : `<span class="chip tag-hoch">+${eur(r.stdSatz - r.bdks)}</span>`}</td></tr>`).join("")}
      </tbody></table>`;
  }

  function refreshCalc() {
    const t45 = el.querySelector("#bdks45");
    if (t45) t45.innerHTML = bdks45Table();
    const t = el.querySelector("#kalk-table");
    if (t) t.innerHTML = kalkTable(kalkulation(m));
    const b = el.querySelector("#bdks");
    if (b) {
      const kalk = kalkulation(m); const bd = Number(m.azav.kalk.bdks);
      b.innerHTML = bd ? (kalk.stdSatz <= bd ? `✓ ${eur(kalk.stdSatz)} liegt im Rahmen des B-DKS` : `⚠ ${eur(kalk.stdSatz)} liegt ${eur(kalk.stdSatz - bd)} über dem B-DKS`) : "B-DKS eintragen";
    }
  }

  function updSum(i) {
    const x = m.module[i]; const s = el.querySelector(`#sum-${i}`);
    if (!x || !s) return;
    const soll = Number(x.stunden) > 0 ? Number(x.stunden) : Number(x.einzel);
    const ist = x.inhalte.reduce((t, c) => t + (Number(c.h) || 0), 0);
    s.textContent = `(Summe ${ist} von ${soll} Std.)`;
    s.className = `hint ${soll === ist ? "" : "warn-text"}`;
  }

  // ---------- Events ----------
  function changed(redraw) { save(); if (redraw) draw(); else { live(); refreshCalc(); } }

  function wire() {
    el.querySelectorAll("[data-goto]").forEach((b) => b.onclick = () => { state.step = +b.dataset.goto; draw(); scrollTo(0, 0); });
    el.querySelector("#prev").onclick = () => { state.step--; draw(); scrollTo(0, 0); };
    el.querySelector("#next")?.addEventListener("click", () => { state.step++; draw(); scrollTo(0, 0); });
    el.querySelector("#fill").onclick = () => {
      const v = vorschlaege(m, (id) => skillById(id).name, bf());
      for (const [k, val] of Object.entries(v)) {
        const cur = m.azav[k];
        if (cur == null || (Array.isArray(cur) ? cur.length === 0 : String(cur).trim() === "")) m.azav[k] = val;
      }
      changed(true);
    };

    el.querySelectorAll("[data-bind]").forEach((i) => {
      const ev = i.tagName === "SELECT" || i.type === "checkbox" || i.type === "date" ? "change" : "input";
      i.addEventListener(ev, () => {
        const v = i.hasAttribute("data-bool") ? i.checked : i.hasAttribute("data-num") ? (i.value === "" ? "" : Number(i.value)) : i.value;
        setP(m, i.dataset.bind, v);
        changed(i.hasAttribute("data-redraw"));
      });
    });
    el.querySelectorAll("[data-lines]").forEach((t) => t.addEventListener("input", () => {
      setP(m, t.dataset.lines, t.value.split("\n").map((s) => s.trim()).filter(Boolean)); changed(false);
    }));
    el.querySelectorAll("[data-multi]").forEach((c) => c.addEventListener("change", () => {
      const arr = new Set(getP(m, c.dataset.multi)); c.checked ? arr.add(c.value) : arr.delete(c.value);
      setP(m, c.dataset.multi, [...arr]); changed(false);
    }));
    // Tabellenzeilen
    el.querySelectorAll("[data-row]").forEach((i) => i.addEventListener("input", () => {
      getP(m, i.dataset.row)[+i.dataset.i][i.dataset.k] = i.value; changed(false);
    }));
    el.querySelectorAll("[data-row-add]").forEach((b) => b.onclick = () => {
      const row = Object.fromEntries(b.dataset.keys.split(",").map((k) => [k, ""]));
      getP(m, b.dataset.rowAdd).push(row); changed(true);
    });
    el.querySelectorAll("[data-row-del]").forEach((b) => b.onclick = () => { getP(m, b.dataset.rowDel).splice(+b.dataset.i, 1); changed(true); });
    // Module
    el.querySelectorAll("[data-mod]").forEach((i) => i.addEventListener(i.tagName === "SELECT" ? "change" : "input", () => {
      const x = m.module[+i.dataset.mod]; const k = i.dataset.mk;
      x[k] = i.type === "number" ? Number(i.value) || 0 : i.value;
      changed(false);
      updSum(+i.dataset.mod);
    }));
    el.querySelectorAll("[data-mlines]").forEach((t) => t.addEventListener("input", () => {
      m.module[+t.dataset.mlines].lernziele = t.value.split("\n").map((s) => s.trim()).filter(Boolean); changed(false);
    }));
    el.querySelectorAll("[data-inh]").forEach((i) => i.addEventListener("input", () => {
      const c = m.module[+i.dataset.inh].inhalte[+i.dataset.j];
      c[i.dataset.k] = i.dataset.k === "h" ? Number(i.value) || 0 : i.value;
      changed(false);
      updSum(+i.dataset.inh);
    }));
    el.querySelectorAll("[data-inh-add]").forEach((b) => b.onclick = () => { m.module[+b.dataset.inhAdd].inhalte.push({ text: "", h: 0 }); changed(true); });
    el.querySelectorAll("[data-inh-del]").forEach((b) => b.onclick = () => { m.module[+b.dataset.inhDel].inhalte.splice(+b.dataset.j, 1); changed(true); });
    el.querySelector("#madd")?.addEventListener("click", () => {
      m.module.push(modulAZAV({ titel: "", stunden: 40, skills: [], lernziele: [] })); changed(true);
    });
    el.querySelectorAll("[data-mdel]").forEach((b) => b.onclick = async () => {
      if (await ask("Modul entfernen?", { ok: "Entfernen", danger: true })) { m.module.splice(+b.dataset.mdel, 1); changed(true); }
    });
    el.querySelectorAll("[data-mup]").forEach((b) => b.onclick = () => {
      const i = +b.dataset.mup; [m.module[i - 1], m.module[i]] = [m.module[i], m.module[i - 1]]; changed(true);
    });
    wirePassung(el);
    refreshCalc();
  }

  draw();
}
