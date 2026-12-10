// Förder-Check: passendes Förderinstrument finden, Zuschüsse nach § 82 berechnen, Kostensätze mit B-DKS vergleichen.
import { loadAll } from "../store.js";
import { STAFFEL_82, VORAUSSETZUNGEN_82, berechne82, PRAEMIEN_87A, KOSTEN_83, BDKS_45, FOERDER_QUELLEN } from "../data/funding.js";
import { modulAZAV } from "../data/azav.js";
import { stunden, kalkulation, massnahmenliste, eur } from "../azav-logic.js";
import { esc } from "./util.js";

const INSTRUMENTE = [
  { id: "82", titel: "Beschäftigte weiterbilden", rg: "§ 82 SGB III", text: "Mitarbeitende in KMU qualifizieren – Zuschüsse zu Lehrgangskosten und Arbeitsentgelt." },
  { id: "81", titel: "Arbeitsuchende qualifizieren", rg: "§ 81 SGB III", text: "Weiterbildung mit Bildungsgutschein – Kostenübernahme, ggf. Prämien und Weiterbildungsgeld." },
  { id: "45", titel: "Aktivieren & eingliedern", rg: "§ 45 SGB III", text: "Aktivierung, Orientierung, Coaching mit AVGS – Kostensätze im Rahmen der B-DKS." },
];

export function renderFoerderung(el, params) {
  const list = loadAll();
  const st = {
    tab: params?.get("tab") || "82",
    id: params?.get("id") || list[0]?.id || "",
    f82: { beschaeftigte: 25, ab45oderSB: false, tarif: false, ohneAbschluss: false, lehrgangskosten: 3000, stundenInArbeitszeit: 160, stundenlohn: 20, svAnteil: 20,
      checks: {} },
    f81: { abschluss: false, arbeitslos: true, bdks: "" },
  };
  const massnahme = () => {
    const m = list.find((x) => x.id === st.id);
    return m ? { ...m, module: (m.module ?? []).map(modulAZAV) } : null;
  };
  // Lehrgangskosten und Stunden aus der gewählten Maßnahme übernehmen (falls kalkuliert)
  function prefill() {
    const m = massnahme();
    if (!m) return;
    const h = stunden(m);
    if (h.gesamt) st.f82.stundenInArbeitszeit = h.gesamt;
    if (m.azav) st.f82.lehrgangskosten = Math.round(kalkulation(m).proTN);
  }
  prefill();

  function draw() {
    el.innerHTML = `
      <h1>Förder-Check</h1>
      <p class="lead">Welches Förderinstrument der Agentur für Arbeit passt zu Ihrer Weiterbildung – und was kostet sie Betriebe bzw. Teilnehmende tatsächlich?
        Grundlage: Gesetzestext SGB III und Bundes-Durchschnittskostensätze 2026 (geprüft am 02.12.2026).</p>

      <div class="grid grid-3">
        ${INSTRUMENTE.map((i) => `<button class="choice ${st.tab === i.id ? "selected" : ""}" data-tab="${i.id}" style="text-align:left;font:inherit">
          <strong>${esc(i.titel)}</strong><small>${esc(i.rg)}</small><small>${esc(i.text)}</small></button>`).join("")}
      </div>

      <div class="card section">
        <label class="field" style="max-width:560px"><span>Maßnahme für den Check (optional)</span>
          <select id="pick"><option value="">– ohne Maßnahme –</option>${list.map((m) => `<option value="${esc(m.id)}" ${m.id === st.id ? "selected" : ""}>${esc(m.titel || "(ohne Titel)")}</option>`).join("")}</select></label>
        <div id="tab"></div>
      </div>

      <div class="sources section"><strong>Rechtsgrundlagen und Quellen</strong>
        <ul>${FOERDER_QUELLEN.map((q) => `<li><a href="${esc(q.url)}" target="_blank" rel="noopener">${esc(q.titel)}</a></li>`).join("")}</ul>
        <p>Alle Angaben ohne Gewähr. Leistungen nach §§ 81, 82 und 45 SGB III sind Ermessensleistungen – die Entscheidung trifft die Agentur für Arbeit bzw. das Jobcenter.</p></div>`;

    el.querySelectorAll("[data-tab]").forEach((b) => b.onclick = () => { st.tab = b.dataset.tab; draw(); });
    el.querySelector("#pick").onchange = (e) => { st.id = e.target.value; prefill(); draw(); };
    const tab = el.querySelector("#tab");
    ({ "82": tab82, "81": tab81, "45": tab45 })[st.tab](tab);
  }

  // ---------- § 82 ----------
  function tab82(box) {
    const f = st.f82;
    const m = massnahme();
    const h = m ? stunden(m) : null;
    box.innerHTML = `
      <h2>Weiterbildung Beschäftigter nach § 82 SGB III</h2>
      <div class="grid grid-2">
        <div>
          <h3>Angaben zum Betrieb und zur Person</h3>
          <div class="grid grid-2">
            <label class="field"><span>Beschäftigte im Betrieb</span><input type="number" min="1" data-f="beschaeftigte" value="${f.beschaeftigte}"/></label>
            <label class="field"><span>Lehrgangskosten je TN (€)</span><input type="number" min="0" data-f="lehrgangskosten" value="${f.lehrgangskosten}"/></label>
            <label class="field"><span>Maßnahmestunden in der Arbeitszeit</span><input type="number" min="0" data-f="stundenInArbeitszeit" value="${f.stundenInArbeitszeit}"/></label>
            <label class="field"><span>Bruttostundenlohn (€)</span><input type="number" min="0" step="0.5" data-f="stundenlohn" value="${f.stundenlohn}"/></label>
            <label class="field"><span>AG-Anteil Sozialversicherung (%)</span><input type="number" min="0" data-f="svAnteil" value="${f.svAnteil}"/></label>
          </div>
          <label class="check"><input type="checkbox" data-f="ab45oderSB" ${f.ab45oderSB ? "checked" : ""}/> Person ist 45 Jahre oder älter bzw. schwerbehindert</label><br/>
          <label class="check"><input type="checkbox" data-f="tarif" ${f.tarif ? "checked" : ""}/> Betriebsvereinbarung oder Tarifvertrag zur Weiterbildung vorhanden</label><br/>
          <label class="check"><input type="checkbox" data-f="ohneAbschluss" ${f.ohneAbschluss ? "checked" : ""}/> Person hat keinen Berufsabschluss (Weiterbildung führt zum Abschluss)</label>
          <p class="hint">Teilzeitkräfte zählen bei der Betriebsgröße anteilig (bis 10 Std.: 0,25 · bis 20 Std.: 0,5 · bis 30 Std.: 0,75). Gezählt wird der ganze Betrieb bzw. Konzern.</p>
        </div>
        <div id="erg82"></div>
      </div>

      <h3>Fördervoraussetzungen (§ 82 Abs. 1)</h3>
      <ul class="checklist" id="vor82">
        <li class="${h ? (h.gesamt > 120 ? "ok" : "bad") : "warn"}">Weiterbildung umfasst mehr als 120 Stunden (Abs. 1 Nr. 4)
          ${h ? `<span class="hint">– gewählte Maßnahme: ${h.gesamt} Std.</span>` : `<span class="hint">– Maßnahme wählen, um zu prüfen</span>`}</li>
        ${VORAUSSETZUNGEN_82.map((v) => `<li class="${f.checks[v.id] ? "ok" : "warn"}"><label class="check" style="margin:0">
          <input type="checkbox" data-check="${v.id}" ${f.checks[v.id] ? "checked" : ""}/> ${esc(v.text)} <span class="hint">(${v.ref})</span></label></li>`).join("")}
      </ul>

      <h3>Förderstaffel nach Betriebsgröße</h3>
      <table class="list"><thead><tr><th>Betriebsgröße</th><th>Lehrgangskosten (Förderung)</th><th>Arbeitsentgeltzuschuss</th></tr></thead><tbody>
        ${STAFFEL_82.map((s) => `<tr class="${s === berechne82(f).staffel ? "hl" : ""}"><td>${s.label}</td><td>bis ${s.lehrgang} %</td><td>bis ${s.entgelt} %</td></tr>`).join("")}
      </tbody></table>
      <p class="hint">Zuschläge: unter 500 Beschäftigte und Person ab 45 Jahren bzw. schwerbehindert → Lehrgangskosten bis 100 %. Mit Betriebsvereinbarung/Tarifvertrag zur Weiterbildung +5 Prozentpunkte.
        In Nordthüringen haben die meisten Betriebe unter 50 Beschäftigte – dort trägt die Agentur in der Regel die vollen Lehrgangskosten.
        Mehrere Beschäftigte mit vergleichbarer Weiterbildung kann der Arbeitgeber gemeinsam beantragen (Abs. 5).</p>`;

    const upd = () => {
      const r = berechne82(f);
      box.querySelector("#erg82").innerHTML = `
        <h3>Ergebnis</h3>
        <div class="grid grid-2">
          <div class="card kpi"><div class="value">${r.lehrgangProzent} %</div><div class="label">Förderung Lehrgangskosten</div></div>
          <div class="card kpi"><div class="value">${r.entgeltProzent} %</div><div class="label">Arbeitsentgeltzuschuss</div></div>
        </div>
        <table class="list" style="margin-top:1rem"><tbody>
          <tr><td>Lehrgangskosten</td><td>${eur(r.lehrgangskosten)}</td></tr>
          <tr><td>– davon Förderung</td><td><strong>${eur(r.foerderLehrgang)}</strong></td></tr>
          <tr><td>Ausfallendes Arbeitsentgelt inkl. SV-Anteil</td><td>${eur(r.ausfall)}</td></tr>
          <tr><td>– davon Zuschuss</td><td><strong>${eur(r.foerderEntgelt)}</strong></td></tr>
          <tr class="sum"><td>Förderung gesamt</td><td><strong>${eur(r.foerderGesamt)}</strong></td></tr>
          <tr class="sum"><td>Verbleibender Aufwand Arbeitgeber</td><td><strong>${eur(r.eigenGesamt)}</strong></td></tr>
        </tbody></table>
        <ul class="hint" style="padding-left:1.1rem">${r.gruende.map((g) => `<li>${esc(g)}</li>`).join("")}</ul>
        <p class="hint">Vereinfachte Schätzung; das berücksichtigungsfähige Arbeitsentgelt und die Pauschale für die Sozialversicherung legt die Agentur fest.</p>`;
    };
    box.querySelectorAll("[data-f]").forEach((i) => i.addEventListener(i.type === "checkbox" ? "change" : "input", () => {
      f[i.dataset.f] = i.type === "checkbox" ? i.checked : Number(i.value);
      if (i.dataset.f === "beschaeftigte") {
        const cur = berechne82(f).staffel;
        box.querySelectorAll("tbody tr").forEach((tr) => tr.classList.toggle("hl", tr.cells[0]?.textContent === cur.label));
      }
      upd();
    }));
    box.querySelectorAll("[data-check]").forEach((c) => c.onchange = () => {
      f.checks[c.dataset.check] = c.checked; c.closest("li").className = c.checked ? "ok" : "warn";
    });
    upd();
  }

  // ---------- § 81 ----------
  function tab81(box) {
    const f = st.f81;
    const m = massnahme();
    const kalk = m?.azav ? kalkulation(m) : null;
    const bd = Number(f.bdks || m?.azav?.kalk?.bdks) || 0;
    box.innerHTML = `
      <h2>Berufliche Weiterbildung mit Bildungsgutschein (§ 81 SGB III)</h2>
      <div class="grid grid-2">
        <div>
          <h3>Voraussetzungen</h3>
          <ul class="checklist">
            <li class="ok">Weiterbildung ist notwendig, um bei Arbeitslosigkeit beruflich einzugliedern, drohende Arbeitslosigkeit abzuwenden oder einen fehlenden Berufsabschluss nachzuholen</li>
            <li class="ok">Beratung durch Agentur für Arbeit bzw. Jobcenter vor Beginn</li>
            <li class="ok">Maßnahme und Träger sind nach AZAV zugelassen</li>
          </ul>
          <h3>Übernahmefähige Kosten (§ 83)</h3>
          <ul>${KOSTEN_83.map((k) => `<li>${esc(k)}</li>`).join("")}</ul>
          <p class="hint">Lehrgangskosten können direkt an den Träger gezahlt werden.</p>
        </div>
        <div>
          <h3>Anreize bei Weiterbildung zum Berufsabschluss (§ 87a)</h3>
          <label class="check"><input type="checkbox" id="abschluss" ${f.abschluss ? "checked" : ""}/> Weiterbildung führt zu einem Ausbildungsberuf (Ausbildungsdauer mind. 2 Jahre)</label><br/>
          <label class="check"><input type="checkbox" id="arbeitslos" ${f.arbeitslos ? "checked" : ""}/> Teilnehmende Person ist arbeitslos</label>
          ${f.abschluss ? `<table class="list" style="margin-top:.6rem"><tbody>
            <tr><td>${esc(PRAEMIEN_87A[0].text)}</td><td>${eur(PRAEMIEN_87A[0].betrag)}</td></tr>
            <tr><td>${esc(PRAEMIEN_87A[1].text)}</td><td>${eur(PRAEMIEN_87A[1].betrag)}</td></tr>
            ${f.arbeitslos ? `<tr><td>${esc(PRAEMIEN_87A[2].text)}</td><td>${eur(PRAEMIEN_87A[2].betrag)}</td></tr>` : ""}
          </tbody></table>` : `<p class="hint">Prämien und Weiterbildungsgeld gibt es nur bei abschlussbezogener Weiterbildung.</p>`}
          <h3>Kostensatz und B-DKS</h3>
          ${kalk ? `<p>Kostensatz der gewählten Maßnahme: <strong>${eur(kalk.stdSatz)}</strong> je Teilnehmerstunde.</p>` : `<p class="hint">Maßnahme mit AZAV-Kalkulation wählen, um den Kostensatz zu vergleichen.</p>`}
          <label class="field" style="max-width:260px"><span>B-DKS des Bildungsziels (€/Std.)</span><input type="number" step="0.01" id="bdks" value="${esc(f.bdks || m?.azav?.kalk?.bdks || "")}"/></label>
          <div id="bdksErg">${kalk && bd ? (kalk.stdSatz <= bd ? `<div class="notice ok-notice">✓ Im Rahmen des B-DKS (${eur(bd - kalk.stdSatz)} darunter).</div>` : `<div class="notice">⚠ ${eur(kalk.stdSatz - bd)} über dem B-DKS – Überschreitung muss gegenüber der Fachkundigen Stelle begründet werden.</div>`) : ""}</div>
          <p class="hint">Die B-DKS 2026 (gültig ab 01.07.2026) umfassen rund 1.300 Bildungsziele nach KldB 2010. Den passenden Wert entnehmen Sie der Tabelle „B-DKS berufliche Weiterbildung 2026“ auf der Download-Seite der BA für Bildungsträger.</p>
        </div>
      </div>`;
    box.querySelector("#abschluss").onchange = (e) => { f.abschluss = e.target.checked; tab81(box); };
    box.querySelector("#arbeitslos").onchange = (e) => { f.arbeitslos = e.target.checked; tab81(box); };
    box.querySelector("#bdks").onchange = (e) => { f.bdks = e.target.value; tab81(box); };
  }

  // ---------- § 45 ----------
  function tab45(box) {
    const m = massnahme();
    const rows = m?.azav?.rechtsgrundlage === "45" ? massnahmenliste(m) : null;
    box.innerHTML = `
      <h2>Aktivierung und berufliche Eingliederung (§ 45 SGB III)</h2>
      <p>Förderung über den Aktivierungs- und Vermittlungsgutschein (AVGS) oder Zuweisung durch Agentur/Jobcenter. Maßnahmeteile bei einem Arbeitgeber dürfen
        <strong>6 Wochen</strong> nicht überschreiten (Vermittlung beruflicher Kenntnisse: 8 Wochen), bei Langzeitarbeitslosen bzw. schwerwiegenden Vermittlungshemmnissen <strong>12 Wochen</strong> (§ 45 Abs. 2 und 8).</p>
      <h3>Bundes-Durchschnittskostensätze 2026 (gültig ab ${BDKS_45.stand})</h3>
      <table class="list"><thead><tr><th>Maßnahmeziel</th><th>Einzelmaßnahme</th><th>Gruppenmaßnahme im Klassenverband</th></tr></thead><tbody>
        ${Object.values(BDKS_45.werte).map((w) => `<tr><td>${esc(w.label)}</td><td>${eur(w.einzel)}</td><td>${eur(w.gruppe)}</td></tr>`).join("")}
      </tbody></table>
      <p class="hint">Kostensatz je Maßnahmestunde. Für Nr. 3 (Vermittlung in versicherungspflichtige Beschäftigung) weist die Tabelle keinen Wert aus.</p>
      <h3>Vergleich mit Ihrer Maßnahme</h3>
      ${rows ? `<table class="list"><thead><tr><th>Zeile</th><th>Art</th><th>Kostensatz</th><th>B-DKS</th><th></th></tr></thead><tbody>
        ${rows.map((r) => `<tr><td>${esc(r.bez)}</td><td>${esc(r.art)}</td><td>${eur(r.stdSatz)}</td><td>${r.bdks ? eur(r.bdks) : "–"}</td>
          <td>${r.bdks == null ? '<span class="chip outline">kein B-DKS</span>' : r.stdSatz <= r.bdks ? '<span class="chip" style="background:#2F7D32">im Rahmen</span>' : `<span class="chip tag-hoch">+${eur(r.stdSatz - r.bdks)}</span>`}</td></tr>`).join("")}
      </tbody></table>
      <p><a class="btn secondary small" href="#/azav?id=${esc(m.id)}&step=10">Kalkulation im AZAV-Assistenten anpassen →</a></p>`
      : `<p class="hint">Wählen Sie oben eine Maßnahme, die im AZAV-Assistenten als § 45-Maßnahme angelegt ist (z. B. die Beispielmaßnahme „NordStart Digital“).</p>`}`;
  }

  draw();
}
