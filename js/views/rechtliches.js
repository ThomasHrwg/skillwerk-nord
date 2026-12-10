// Hinweise zur Nutzung, Haftung, Datenschutz, Urheberrecht und Impressum.
import { HERAUSGEBER, VERSION, impressumVollstaendig } from "../data/rechtliches.js";
import { aufClaude } from "../platform.js";
import { esc } from "./util.js";

export function renderRechtliches(el) {
  const h = HERAUSGEBER;
  const imWeb = location.protocol === "https:" && !aufClaude;
  el.innerHTML = `
    <h1>Hinweise &amp; Rechtliches</h1>
    <p class="lead">SkillWerk Nord ${esc(VERSION.nummer)} · Stand ${esc(VERSION.stand)}</p>

    <div class="legal">
      <section class="card">
        <h2>1. Was SkillWerk Nord ist – und was nicht</h2>
        <p>SkillWerk Nord ist ein <strong>unabhängiges Planungs- und Arbeitswerkzeug</strong> für Bildungsträger und
          Bildungseinrichtungen. Es unterstützt bei der Konzeption von Weiterbildungen, beim Arbeitsmarktabgleich,
          bei der Förderprüfung und beim Erstellen von Unterlagen für eine Maßnahmezulassung nach AZAV.</p>
        <ul>
          <li>Es ist <strong>kein Angebot der Bundesagentur für Arbeit</strong> und steht in keiner Verbindung zu ihr,
            zu Jobcentern oder zu einer Fachkundigen Stelle.</li>
          <li>Es ersetzt <strong>keine Rechts-, Förder- oder Zertifizierungsberatung</strong>. Über Förderung entscheiden
            Agentur für Arbeit bzw. Jobcenter im Einzelfall (Ermessen), über die Zulassung einer Maßnahme ausschließlich
            die Fachkundige Stelle.</li>
          <li>Berechnungen (Förderanteile, Kostensätze, Passungswert) sind <strong>Schätzungen und Planungshilfen</strong>.</li>
        </ul>
      </section>

      <section class="card">
        <h2>2. Aktualität der Daten</h2>
        <p>Arbeitsmarktzahlen: Stand November 2026. Fördersätze (§§ 45, 81, 82, 83, 87a SGB III) und
          Bundes-Durchschnittskostensätze: geprüft im Dezember 2026. Gesetze, Weisungen und Kostensätze ändern sich;
          bitte vor jeder Antragstellung mit den aktuellen Veröffentlichungen abgleichen. Quellen sind in den jeweiligen
          Bereichen verlinkt.</p>
      </section>

      <section class="card">
        <h2>3. Haftung</h2>
        <p>SkillWerk Nord wird unentgeltlich und <strong>ohne Gewähr</strong> für Richtigkeit, Vollständigkeit und
          Aktualität bereitgestellt. Für Entscheidungen, Anträge oder Unterlagen, die mit Hilfe des Werkzeugs erstellt
          werden, sind die Nutzenden selbst verantwortlich; alle Ergebnisse sind vor der Verwendung fachlich zu prüfen.
          Die Haftung des Herausgebers ist – soweit gesetzlich zulässig – auf Vorsatz und grobe Fahrlässigkeit beschränkt;
          die Haftung für Schäden aus der Verletzung von Leben, Körper oder Gesundheit bleibt unberührt.</p>
      </section>

      <section class="card">
        <h2>4. Datenschutz</h2>
        <ul>
          <li><strong>Eingaben bleiben auf Ihrem Gerät.</strong> Alle Maßnahmen werden ausschließlich im Speicher Ihres
            Browsers abgelegt (localStorage)${aufClaude ? " bzw. in Ihrem privaten Speicher bei Claude (Anthropic), sichtbar nur für Sie" : ""}.
            Es werden keine Eingaben an den Herausgeber oder an Dritte übertragen.</li>
          <li>Es werden <strong>keine Cookies, keine Analyse- oder Tracking-Dienste</strong> und keine externen Schriftarten
            oder Skripte eingesetzt.</li>
          ${imWeb ? `<li><strong>Webversion:</strong> Die Seite wird über GitHub Pages (GitHub Inc., USA) ausgeliefert. Beim
            Aufruf verarbeitet GitHub technisch notwendige Zugriffsdaten, insbesondere die IP-Adresse, zur Auslieferung und
            Absicherung des Dienstes (Art. 6 Abs. 1 lit. f DSGVO). Details:
            <a href="https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener">Datenschutzerklärung von GitHub</a>.</li>` : ""}
          <li><strong>Bitte keine personenbezogenen Daten</strong> von Teilnehmenden, Schülerinnen und Schülern oder
            Beschäftigten eingeben. Das Werkzeug ist für die Planung von Maßnahmen gedacht, nicht für die Verwaltung von Personen.</li>
          <li>Löschen: Maßnahmen einzeln unter „Meine Maßnahmen“ löschen oder die Website-Daten im Browser entfernen.</li>
        </ul>
      </section>

      <section class="card">
        <h2>5. Urheberrecht, Quellen und KI-Hinweis</h2>
        <ul>
          <li>Software, Texte und Gestaltung von SkillWerk Nord: © ${esc(h.name || "Herausgeber")}, ${new Date().getFullYear()}.
            Nutzung gemäß den beiliegenden Nutzungsbedingungen.</li>
          <li>Das Future-Skills-Framework (21 Kompetenzen) stammt vom Stifterverband für die Deutsche Wissenschaft (2021);
            die Beschreibungen in SkillWerk Nord sind eigene Kurzfassungen.</li>
          <li>Arbeitsmarkt- und Förderdaten: Statistik und Veröffentlichungen der Bundesagentur für Arbeit,
            Gesetzestexte von gesetze-im-internet.de – jeweils mit Quelle angegeben.</li>
          <li>Die Beispielmaßnahme „NordStart Digital“ ist frei erfunden; Träger, Orte und Partner sind fiktiv.</li>
          <li>Teile von Software und Texten wurden mit Unterstützung eines KI-Systems (Claude, Anthropic) erstellt und vom
            Herausgeber geprüft. Automatisch erzeugte Textbausteine (z. B. Lernziele, Bedarfsbegründung) sind Entwürfe und
            müssen vor der Verwendung fachlich überarbeitet werden.</li>
        </ul>
      </section>

      <section class="card">
        <h2>6. Impressum</h2>
        ${impressumVollstaendig() ? `
          <p><strong>Angaben gemäß § 5 DDG</strong><br/>${esc(h.name)}<br/>${esc(h.anschrift).replace(/,\s*/g, "<br/>")}</p>
          <p>E-Mail: ${esc(h.email)}${h.telefon ? `<br/>Telefon: ${esc(h.telefon)}` : ""}</p>
          ${h.verantwortlich ? `<p>Inhaltlich verantwortlich: ${esc(h.verantwortlich)}</p>` : ""}`
        : `<p>Herausgeber: ${esc(h.name || "–")}.</p>
           <p class="hint">Diese Ausgabe ist zur internen Nutzung bestimmt. Für eine öffentlich erreichbare Webseite
             sind vollständige Impressumsangaben erforderlich (Datei <code>js/data/rechtliches.js</code>).</p>`}
      </section>
    </div>`;
}
