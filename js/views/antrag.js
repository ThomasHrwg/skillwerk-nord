// Erzeugt das Antragspaket zur Maßnahmezulassung (Konzept Kap. 0–10 + Anlagen) als druckbares Dokument.
import { loadOne } from "../store.js";
import { RECHTSGRUNDLAGEN, ZIELE_45, METHODEN, VERTRAGSPUNKTE, modulAZAV } from "../data/azav.js";
import { stunden, kalkulation, massnahmenliste, pruefung, eur } from "../azav-logic.js";
import { bedarfsbegruendung } from "../matching.js";
import { skillById, categoryById } from "../data/futureSkills.js";
import { REGION, QUELLEN } from "../data/region.js";
import { esc } from "./util.js";
import { htmlToDocx } from "../docx.js";
import { dateiSpeichern, druckenMoeglich } from "../platform.js";

const p = (t) => (t ? String(t).split(/\n\n+/).map((x) => `<p>${esc(x)}</p>`).join("") : `<p class="missing">[noch auszufüllen]</p>`);
const ul = (arr) => (arr?.length ? `<ul>${arr.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : `<p class="missing">[noch auszufüllen]</p>`);
const datum = (d) => (d ? new Date(d).toLocaleDateString("de-DE") : "[Datum]");

export function renderAntrag(el, params) {
  const stored = params?.get("id") && loadOne(params.get("id"));
  if (!stored || !stored.azav) {
    el.innerHTML = `<h1>Antrag</h1><div class="card empty">Keine AZAV-Daten gefunden. <a href="#/azav">Zum AZAV-Assistenten →</a></div>`;
    return;
  }
  const m = { ...stored, module: stored.module.map(modulAZAV) };
  const a = m.azav;
  const rg = RECHTSGRUNDLAGEN[a.rechtsgrundlage];
  const h = stunden(m);
  const kalk = kalkulation(m);
  const liste = massnahmenliste(m);
  const pr = pruefung(m);
  const bf = REGION.berufsfelder.find((b) => b.id === m.berufsfeld);
  const heute = new Date().toLocaleDateString("de-DE");
  const skills = (m.skills ?? []).map(skillById);
  const zielText = a.rechtsgrundlage === "45" ? ZIELE_45.find((z) => z.id === (a.ziel45 === "2" ? "1" : a.ziel45))?.text : `${rg.kurz} – Bildungsziel: ${a.bildungsziel || "[Bildungsziel]"}${a.dkz ? ` (DKZ ${a.dkz})` : ""}`;

  el.innerHTML = `
    <div class="no-print toolbar">
      <a class="btn secondary" href="#/azav?id=${esc(m.id)}">← Zurück zum Assistenten</a>
      <button class="btn" id="word">Als Word-Datei (.docx) herunterladen</button>
      ${druckenMoeglich ? `<button class="btn secondary" id="print">Drucken / als PDF</button>` : ""}
      <span class="hint">${pr.bereit ? "✓ Alle Pflichtkriterien erfüllt" : `⚠ Entwurf – ${pr.gesamt - pr.ok} Kriterien noch offen`}</span>
    </div>

    <article class="doc ${pr.bereit ? "" : "draft"}">
      <section class="cover">
        <p class="cover-kicker">Antrag auf Zulassung einer Maßnahme<br/>nach dem Recht der Arbeitsförderung (AZAV)</p>
        <p class="cover-rg">${esc(rg.kurz)} · ${esc(rg.name)}</p>
        <h1 class="cover-title">„${esc(m.titel)}“</h1>
        <p>${esc(m.beschreibung || "")}</p>
        <div class="cover-meta">
          <div><strong>Antragsteller</strong><br/>${esc(a.traeger.name || "[Träger]")}<br/>${esc(a.traeger.anschrift)}<br/>${esc(a.traeger.kontakt)}</div>
          <div><strong>Region</strong><br/>Bezirk der ${esc(REGION.agentur)}<br/><strong>Stand</strong><br/>${heute}</div>
        </div>
      </section>

      <section><h2>Inhaltsverzeichnis</h2>
        <ol class="toc" start="0">
          <li>Trägerdarstellung</li><li>Bezeichnung der Maßnahme</li><li>Standorte</li><li>Gesamtstunden, Einstieg, Bildungsziel, Region</li>
          <li>Veränderungen im Maßnahmeverlauf</li><li>Arbeitsmarktpolitischer Bezug</li><li>Inhaltliche Konzeption</li>
          <li>Räumliche, technische und personelle Ausstattung</li><li>Beratung und Teilnahmevertrag</li><li>Erklärung</li><li>Quellen</li>
        </ol>
        <p>Anlagen: A Maßnahmenliste · B Kalkulation · C Zertifikatsmuster · D Prüfliste nach Kriterien 2.1–2.12</p>
      </section>

      <section><h2>0. Trägerdarstellung</h2>${p(a.traeger.darstellung)}
        ${a.traeger.zulassung ? `<p><strong>Zulassung:</strong> ${esc(a.traeger.zulassung)}</p>` : ""}</section>

      <section><h2>1. Bezeichnung der Maßnahme</h2>
        <p><strong>${esc(m.titel)}</strong></p>
        <p>${esc(zielText)}</p>
        <p>Förderung über ${esc(rg.gutschein)} · ${esc(rg.fachbereich)}</p>
        <p>Die Maßnahme fördert gezielt Zukunftskompetenzen nach dem Future-Skills-Framework des Stifterverbands:
          ${skills.map((s) => `${esc(s.name)} (${esc(categoryById(s.cat).name)})`).join(", ") || "[Future Skills]"}.</p></section>

      <section><h2>2. Standorte</h2>
        ${a.standorte.map((s) => `<p><strong>${esc(s.adresse || "[Adresse]")}</strong><br/>${esc(s.raeume)}</p>`).join("")}</section>

      <section><h2>3. Gesamtstunden, Einstieg, Bildungsziel, Region</h2>
        <table class="kv">
          <tr><th>Gesamtstunden je TN</th><td>${h.gesamt} Std. (davon ${h.gruppe} Gruppenunterricht, ${h.einzel} Einzelcoaching${h.betrieb ? `, ${h.betrieb} betriebliche Phase` : ""})</td></tr>
          <tr><th>Module</th><td>${m.module.length} Module, ${h.wochen} Wochen bei vollständigem Durchlauf</td></tr>
          <tr><th>Wöchentliche Anwesenheit</th><td>${esc(a.wochenstunden || "[angeben]")}</td></tr>
          <tr><th>Einstieg</th><td>${a.einstieg === "laufend" ? "Laufender Einstieg nach Absprache mit Agentur/Jobcenter" : "Fester Starttermin"}</td></tr>
          <tr><th>Zeitraum</th><td>${datum(a.beginn)} bis ${datum(a.ende)}</td></tr>
          <tr><th>Gruppengröße</th><td>${kalk.tn} Teilnehmende</td></tr>
          <tr><th>Lernformat</th><td>${{ praesenz: "Präsenz", online: "Online (live)", blended: "Blended Learning" }[m.format] ?? "–"}</td></tr>
          <tr><th>Region</th><td>${REGION.kreise.map((k) => esc(k.name)).join(", ")}</td></tr>
        </table></section>

      <section><h2>4. Veränderungen im Maßnahmeverlauf</h2>
        <p>Wesentliche Veränderungen der Maßnahme werden systematisch erfasst, dokumentiert und der Fachkundigen Stelle unverzüglich angezeigt.</p></section>

      <section><h2>5. Arbeitsmarktpolitischer Bezug</h2>
        <h3>5.1 Ausgangssituation und Ableitung des Bedarfs</h3>${p(bedarfsbegruendung(m))}
        <h3>5.2 Bedeutung der Future Skills für die Region</h3>
        <p>Der Strukturwandel in Nordthüringen – Digitalisierung im Mittelstand, Transformation der Industrie und demografischer Wandel –
          verändert Anforderungen in nahezu allen Berufen. ${bf ? `Im Berufsfeld „${esc(bf.name)}“ sind insbesondere ${bf.skills.map((id) => esc(skillById(id).name)).join(", ")} gefragt.` : ""}
          Die Maßnahme verbindet diese Zukunftskompetenzen mit praktischer Anwendung und verbessert so nachhaltig die Beschäftigungsfähigkeit.</p>
        <h3>5.3 Zusammenarbeit mit Netzwerk- und Kooperationspartnern</h3>
        ${a.kooperation.length ? `<table class="grid-table"><thead><tr><th>Partner</th><th>Inhalt der Zusammenarbeit</th></tr></thead><tbody>
          ${a.kooperation.map((k) => `<tr><td>${esc(k.partner)}</td><td>${esc(k.inhalt)}</td></tr>`).join("")}</tbody></table>` : `<p class="missing">[noch auszufüllen]</p>`}
        <h3>5.4 Ziele unter arbeitsmarktpolitischen Aspekten</h3>
        <ul><li>Erschließung und Sicherung von Fachkräftepotenzial in der Region</li>
          <li>${a.rechtsgrundlage === "82" ? "Beschäftigungssicherung in kleinen und mittleren Unternehmen" : "Nachhaltige Eingliederung in Ausbildung und Arbeit"}</li>
          <li>Abbau von Kompetenzlücken bei Zukunftskompetenzen, insbesondere digitalen Schlüsselkompetenzen</li>
          <li>Verbesserung der Chancengerechtigkeit und Gleichstellung am regionalen Arbeitsmarkt</li></ul></section>

      <section><h2>6. Inhaltliche Konzeption der Maßnahme</h2>
        <h3>6.1 Zielgruppe</h3>${p(a.zielgruppe)}
        <h3>6.2 Ziele, Indikatoren und Messinstrumente</h3>
        ${a.ziele.length ? `<table class="grid-table"><thead><tr><th>Ziel</th><th>Indikatoren der Zielerreichung</th><th>Messinstrumente</th></tr></thead><tbody>
          ${a.ziele.map((z) => `<tr><td>${esc(z.ziel)}</td><td>${esc(z.indikatoren)}</td><td>${esc(z.messung)}</td></tr>`).join("")}</tbody></table>` : `<p class="missing">[noch auszufüllen]</p>`}
        <h3>6.3 Zugangsvoraussetzungen</h3>${ul(a.zugang)}
        ${a.kontraindikation ? `<p><strong>Ausschlusskriterien:</strong> ${esc(a.kontraindikation)}</p>` : ""}
        <p><strong>Eignungsfeststellung:</strong> ${esc(a.eignung || "[noch auszufüllen]")}</p>
        <h3>6.4 Inhalte der Maßnahme</h3>
        <table class="grid-table"><thead><tr><th>Nr.</th><th>Modul</th><th>Form</th><th>Intern/Extern</th><th>Std.</th><th>Wochen</th></tr></thead><tbody>
          ${m.module.map((x, i) => `<tr><td>${i + 1}</td><td>${esc(x.titel)}</td>
            <td>${[x.stunden ? "Gruppe" : "", x.einzel ? "Einzelcoaching" : ""].filter(Boolean).join(" + ")}</td>
            <td>${(Number(x.stunden) || 0) + (Number(x.einzel) || 0)} / ${Number(x.betrieb) || 0}</td>
            <td>${(Number(x.stunden) || 0) + (Number(x.einzel) || 0) + (Number(x.betrieb) || 0)}</td><td>${x.wochen}</td></tr>`).join("")}
        </tbody></table>
        ${m.module.map((x, i) => `
          <div class="modul-block"><h4>Modul ${i + 1}: ${esc(x.titel)}</h4>
            <ul>${x.inhalte.map((c) => `<li>${esc(c.text)} <strong>(${c.h} Std.)</strong></li>`).join("")}</ul>
            ${x.lernziele?.length ? `<p><em>Lernziele:</em></p><ul>${x.lernziele.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>` : ""}
            ${x.skills?.length ? `<p><em>Geförderte Future Skills:</em> ${x.skills.map((id) => esc(skillById(id)?.name ?? id)).join(", ")}</p>` : ""}
            <p><em>Dauer:</em> ${x.wochen} Wochen${x.betrieb ? ` · davon ${x.betrieb} Std. in einem Betrieb` : ""}</p></div>`).join("")}
        <h3>6.5 Zeitlicher Ablauf</h3>
        <p>Die Maßnahme umfasst ${m.module.length} aufeinander aufbauende Module mit insgesamt ${h.gesamt} Stunden über ${h.wochen} Wochen
          (${datum(a.beginn)} bis ${datum(a.ende)}). Die wöchentliche Anwesenheit beträgt ${esc(a.wochenstunden || "[angeben]")}.
          ${a.einstieg === "laufend" ? "Der Einstieg in das Modulsystem richtet sich nach dem individuellen Bedarf." : ""}</p>
        <h3>6.6 Methodisch-didaktisches Konzept</h3>${p(a.methodik)}
        <p><strong>Eingesetzte Methoden:</strong> ${a.methoden.map((id) => esc(METHODEN.find((x) => x.id === id)?.name)).join(", ") || "–"}</p>
        <h3>6.7 Lernerfolgskontrollen</h3>${p(a.lernerfolg)}
        <h3>6.8 Individuelle begleitende Unterstützung</h3>${p(a.begleitung)}
        <h3>6.9 Gender-Mainstreaming und Diversität</h3>${p(a.gender)}
        <h3>6.10 Rückmeldungen von Teilnehmenden</h3>${p(a.feedback)}</section>

      <section><h2>7. Räumliche, technische und personelle Ausstattung</h2>
        <h3>7.1 Räumliche und technische Ausstattung</h3>
        ${a.standorte.map((s) => `<p><strong>${esc(s.adresse)}</strong>: ${esc(s.raeume)}</p>`).join("")}${p(a.technik)}
        <h3>7.2 Personal und Qualifikationen</h3>
        ${a.personal.length ? `<table class="grid-table"><thead><tr><th>Funktion</th><th>Qualifikation</th><th>Einsatz</th></tr></thead><tbody>
          ${a.personal.map((x) => `<tr><td>${esc(x.rolle)}</td><td>${esc(x.qualifikation)}</td><td>${esc(x.umfang)}</td></tr>`).join("")}</tbody></table>` : `<p class="missing">[noch auszufüllen]</p>`}
        <p>Personalbögen mit Qualifikationsnachweisen werden als Anlage beigefügt.</p>
        <h3>7.3 Vertretungsregelung</h3>${p(a.vertretung)}</section>

      <section><h2>8. Beratung und Teilnahmevertrag</h2>
        <h3>8.1 Beratung vor Beginn</h3>${p(a.beratung)}
        <h3>8.2 Teilnahmevertrag</h3>
        <p>Mit allen Teilnehmenden wird vor Beginn ein schriftlicher Teilnahmevertrag geschlossen. Er enthält:</p>
        ${ul(VERTRAGSPUNKTE.filter((v) => a.vertrag.includes(v.id)).map((v) => v.text))}
        ${h.betrieb ? `<p>Für betriebliche Phasen wird ${a.praktikumsvertrag ? "eine" : "<span class='missing'>[noch keine]</span>"} dreiseitige Praktikumsvereinbarung zwischen Teilnehmenden, Betrieb und Träger geschlossen.</p>` : ""}</section>

      <section><h2>9. Erklärung</h2>
        ${a.erklaerung ? `<p>Hiermit erklären wir, dass wir die aktuellen Empfehlungen des Beirats nach § 182 SGB III kennen und anwenden.</p>` : `<p class="missing">[Erklärung noch nicht abgegeben]</p>`}
        <div class="sign"><span>Ort, Datum</span><span>Unterschrift / Stempel des Trägers</span></div></section>

      <section><h2>10. Quellen</h2><ul>
        ${Object.values(QUELLEN).map((q) => `<li>${esc(q.titel)}. ${esc(q.url)}</li>`).join("")}
        <li>Stifterverband für die Deutsche Wissenschaft (2021): Future Skills 2021 – 21 Kompetenzen für eine Welt im Wandel.</li>
      </ul></section>

      <section class="anlage"><h2>Anlage A – Maßnahmenliste (${esc(rg.kurz)})</h2>
        <p class="small">Träger: ${esc(a.traeger.name)} · Stand ${heute} · Art des Preises: Kostensatz je Teilnehmerstunde</p>
        <table class="grid-table small"><thead><tr><th>Nr.</th><th>Maßnahmeziel</th><th>Bezeichnung</th><th>Art</th><th>Std.</th><th>dav. Betrieb</th><th>Dauer</th><th>Kosten/TN</th><th>€/Std.</th><th>B-DKS</th><th>TN</th></tr></thead><tbody>
          ${liste.map((r) => `<tr><td>${r.nr}</td><td>${esc(r.ziel)}</td><td>${esc(r.bez)}</td><td>${esc(r.art)}</td><td>${r.std}</td><td>${r.betrieb}</td><td>${esc(r.dauer)}</td><td>${eur(r.kostenTN)}</td><td>${eur(r.stdSatz)}</td><td>${r.bdks ? eur(r.bdks) : "–"}</td><td>${r.tn}</td></tr>`).join("")}
        </tbody></table>
        <p class="small">Standorte: ${esc(a.standorte.map((s) => s.adresse).join("; "))}</p></section>

      <section class="anlage"><h2>Anlage B – Kalkulation</h2>
        <table class="kv small">
          <tr><th>Personal Gruppenunterricht</th><td>${eur(a.kalk.persGruppe)} je Stunde</td></tr>
          <tr><th>Personal Einzelcoaching</th><td>${eur(a.kalk.persEinzel)} je Stunde</td></tr>
          <tr><th>Raumkosten / IT / Berufsgenossenschaft</th><td>${eur(a.kalk.raumWoche)} / ${eur(a.kalk.itWoche)} / ${eur(a.kalk.bgWoche)} je Woche × Modulwochen</td></tr>
          <tr><th>Lernmaterial</th><td>${eur(a.kalk.materialTN)} je TN und Gruppenmodul</td></tr>
          <tr><th>Zuschläge</th><td>Verwaltung ${a.kalk.verwaltung} %, Risiko und Gewinn ${a.kalk.risiko} % auf die Zwischensumme</td></tr>
        </table>
        <table class="grid-table small"><thead><tr><th>Modul</th><th>Wochen</th><th>Std. G/E/B</th><th>Gruppe je TN</th><th>Einzel je TN</th><th>Summe je TN</th></tr></thead><tbody>
          ${kalk.zeilen.map((z) => `<tr><td>${esc(z.titel)}</td><td>${z.wochen}</td><td>${z.gruppeStd}/${z.einzelStd}/${z.betriebStd}</td><td>${eur(z.gruppeTN)}</td><td>${eur(z.einzelTN)}</td><td>${eur(z.summeTN)}</td></tr>`).join("")}
          <tr class="sum"><td colspan="5">Maßnahmekosten je TN</td><td>${eur(kalk.proTN)}</td></tr>
          <tr class="sum"><td colspan="5">Kostensatz je TN-Stunde (intern)</td><td>${eur(kalk.stdSatz)}</td></tr>
          <tr class="sum"><td colspan="5">Gesamtkosten je Durchlauf (${kalk.tn} TN)</td><td>${eur(kalk.gesamt)}</td></tr>
        </tbody></table>
        ${a.kalk.begruendung ? `<p class="small"><strong>Begründung des Kostensatzes:</strong> ${esc(a.kalk.begruendung)}</p>` : ""}
        ${a.rechtsgrundlage !== "45" && a.kalk.bdks ? `<p class="small">Vergleich B-DKS: ${eur(a.kalk.bdks)} je TN-Stunde. ${kalk.stdSatz > a.kalk.bdks ? `Begründung der Überschreitung: ${esc(a.kalk.begruendung || "[fehlt]")}` : "Der Kostensatz liegt im Rahmen."}</p>` : ""}</section>

      <section class="anlage"><h2>Anlage C – Zertifikatsmuster</h2>
        <div class="zertifikat">
          <p class="z-title">Zertifikat</p>
          <p>Frau/Herr/Divers ____________________ hat im Zeitraum vom ________ bis ________ an der nach AZAV zugelassenen Maßnahme</p>
          <p class="z-name">„${esc(m.titel)}“</p>
          <p>des ${esc(a.traeger.name)} teilgenommen.</p>
          <p><strong>Inhalte und Schwerpunkte:</strong></p>
          <ul>${m.module.map((x) => `<li>${esc(x.titel)}</li>`).join("")}</ul>
          <p><strong>Geförderte Future Skills:</strong> ${skills.map((s) => esc(s.name)).join(", ")}</p>
          <p>Die Maßnahme umfasste ${h.gesamt} Stunden.</p>
          <p class="small">Weitere Angaben: ${a.zertifikat.map(esc).join(" · ")}</p>
          <div class="sign"><span>Ort, Datum</span><span>Träger</span></div>
        </div></section>

      <section class="anlage"><h2>Anlage D – Prüfliste nach den Kriterien der Fachkundigen Stelle</h2>
        <table class="grid-table small"><thead><tr><th>Nr.</th><th>Kriterium</th><th>Status</th><th>Hinweise</th></tr></thead><tbody>
          ${pr.liste.map((k) => `<tr><td>${k.nr}</td><td>${esc(k.titel)}</td><td>${k.status === "ok" ? "✓ erfüllt" : k.status === "hinweis" ? "! Hinweis" : "✕ offen"}</td><td>${esc(k.hinweise.join(" ")) || "–"}</td></tr>`).join("")}
        </tbody></table>
        <p class="small">Hinweis: Diese Prüfliste ist eine Selbstprüfung. Über die Zulassung entscheidet ausschließlich die Fachkundige Stelle.</p></section>
    </article>`;

  el.querySelector("#print")?.addEventListener("click", () => window.print());
  el.querySelector("#word").onclick = () => {
    const slug = (m.titel || "Massnahme").replace(/[^A-Za-z0-9ÄÖÜäöüß]+/g, "_").replace(/^_|_$/g, "").slice(0, 50);
    dateiSpeichern(htmlToDocx(el.querySelector(".doc"), { titel: `AZAV-Antrag ${m.titel}` }), `AZAV-Antrag_${slug}.docx`);
  };
}
