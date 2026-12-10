// AZAV-Maßnahmezulassung: Struktur, Prüfkriterien und Textbausteine.
// Aufbau nach der üblichen Gliederung von Zulassungsunterlagen (Konzept, Maßnahmenliste,
// Kostenplan, Kundendokumentation Teil 2). Alle Texte sind eigenständig formuliert.
// Rechtsstand bitte vor Einreichung mit den aktuellen Vorgaben (SGB III, AZAV, Empfehlungen des
// Beirats nach § 182 SGB III, Vorgaben der Fachkundigen Stelle) abgleichen.

export const RECHTSGRUNDLAGEN = {
  "45": { id: "45", kurz: "§ 45 SGB III", name: "Aktivierung und berufliche Eingliederung (AVGS)",
    fachbereich: "Fachbereich 1 – Maßnahmen zur Aktivierung und beruflichen Eingliederung", gutschein: "Aktivierungs- und Vermittlungsgutschein (AVGS)" },
  "81": { id: "81", kurz: "§§ 81 ff. SGB III", name: "Berufliche Weiterbildung (Bildungsgutschein)",
    fachbereich: "Fachbereich 4 – Maßnahmen der beruflichen Weiterbildung", gutschein: "Bildungsgutschein" },
  "82": { id: "82", kurz: "§ 82 SGB III", name: "Weiterbildung Beschäftigter (Qualifizierungschancengesetz)",
    fachbereich: "Fachbereich 4 – Maßnahmen der beruflichen Weiterbildung", gutschein: "Bildungsgutschein (Beschäftigte)" },
};

// § 45 Abs. 1 Satz 1 SGB III (Nr. 2 ist weggefallen; Vermittlungshemmnisse sind Teil von Nr. 1)
export const ZIELE_45 = [
  { id: "1", text: "§ 45 Abs. 1 Satz 1 Nr. 1 – Heranführung an den Ausbildungs- und Arbeitsmarkt sowie Feststellung, Verringerung oder Beseitigung von Vermittlungshemmnissen" },
  { id: "3", text: "§ 45 Abs. 1 Satz 1 Nr. 3 – Vermittlung in eine versicherungspflichtige Beschäftigung" },
  { id: "4", text: "§ 45 Abs. 1 Satz 1 Nr. 4 – Heranführung an eine selbständige Tätigkeit" },
  { id: "5", text: "§ 45 Abs. 1 Satz 1 Nr. 5 – Stabilisierung einer Beschäftigungsaufnahme" },
];

// Prüfkriterien der Fachkundigen Stelle bei der Maßnahmezulassung (sinngemäß, Nummerierung wie Kundendokumentation Teil 2)
export const KRITERIEN = [
  { nr: "2.1", titel: "Maßnahmebeschreibung", frage: "Sind Ziel, Zielgruppe, Zugangsvoraussetzungen, Dauer und Inhalte eindeutig beschrieben?" },
  { nr: "2.2", titel: "Methoden und Lernmittel", frage: "Sind Lehrmethoden und Materialien benannt und für Inhalte und Zielgruppe geeignet?" },
  { nr: "2.3", titel: "Lehrorganisation", frage: "Gibt es Eignungsfeststellung, Beratung, Lernerfolgskontrollen und eine Vertretungsregelung?" },
  { nr: "2.4", titel: "Arbeitsmarktbezug", frage: "Ist die Maßnahme mit Quellen in regionale Arbeitsmarktentwicklungen eingebunden, gibt es Kooperationen?" },
  { nr: "2.5", titel: "Vertragsbedingungen", frage: "Enthält der Teilnahmevertrag Rücktritts- und Kündigungsrechte, Dauer, Kosten und ggf. Praktikumsvertrag?" },
  { nr: "2.6", titel: "Personal und Ausstattung", frage: "Sind Lehrkräfte, Räume und Technik für die Lernziele geeignet und beschrieben?" },
  { nr: "2.7", titel: "Zulassung durch zuständige Stelle", frage: "Liegt – falls ein geregelter Abschluss angestrebt wird – die Bestätigung der zuständigen Stelle vor?" },
  { nr: "2.8", titel: "Zeugnis / Zertifikat", frage: "Erhalten Teilnehmende ein Zertifikat mit Abschluss, Dauer und Inhalten?" },
  { nr: "2.9", titel: "Kalkulation", frage: "Ist der Kostensatz nachvollziehbar kalkuliert, wirtschaftlich und (bei FbW) im Rahmen der B-DKS bzw. begründet?" },
  { nr: "2.10", titel: "Angemessene Dauer", frage: "Ist die Dauer auf das notwendige Maß begrenzt (bei Umschulung: Verkürzung um ein Drittel)?" },
  { nr: "2.11", titel: "Praktische Lernphasen", frage: "Sind Praxisphasen sinnvoll integriert und vertraglich (dreiseitig) geregelt?" },
  { nr: "2.12", titel: "Empfehlungen des Beirats", frage: "Erklärt der Träger, die aktuellen Empfehlungen des Beirats nach § 182 SGB III zu kennen und anzuwenden?" },
];

export const METHODEN = [
  { id: "seminar", name: "Seminaristischer Unterricht / Input" },
  { id: "projekt", name: "Projektarbeit an realen Aufgaben" },
  { id: "praxis", name: "Praktische Erprobung / Werkstattlernen" },
  { id: "elearning", name: "E-Learning / Lernplattform (Blended Learning)" },
  { id: "coaching", name: "Individuelles Coaching (Case-Management)" },
  { id: "peer", name: "Peer-Learning / Lerntandems" },
  { id: "kompetenz", name: "Kompetenzfeststellung / Potenzialanalyse" },
  { id: "erlebnis", name: "Erlebnis- und handlungsorientierte Gruppenarbeit" },
  { id: "betrieb", name: "Betriebsbesuche / Praxisphasen" },
  { id: "reflexion", name: "Reflexion, Lerntagebuch, Portfolio" },
];

export const VERTRAGSPUNKTE = [
  { id: "ruecktritt", text: "Kostenfreies Rücktrittsrecht (vor Beginn bzw. innerhalb einer Frist)", pflicht: true },
  { id: "nichtfoerderung", text: "Kostenfreier Rücktritt bei Nichtförderung durch Agentur/Jobcenter", pflicht: true },
  { id: "kuendigung", text: "Kündigungsregelung während der Laufzeit", pflicht: true },
  { id: "sofort", text: "Sofortige Kündigung aus wichtigem Grund (z. B. Arbeitsaufnahme, Krankheit)", pflicht: true },
  { id: "dauer", text: "Angaben zu Dauer, Zeiten und Kosten der Maßnahme", pflicht: true },
  { id: "datenschutz", text: "Datenschutzregelung / Einwilligung", pflicht: true },
  { id: "ferien", text: "Urlaubs- und Ferienregelung", pflicht: false },
  { id: "pflichten", text: "Rechte und Pflichten beider Seiten (Hausordnung, Arbeitsschutz, Krankmeldung)", pflicht: false },
  { id: "unfall", text: "Hinweis zur gesetzlichen Unfallversicherung", pflicht: false },
];

export const KOOP_TYPEN = [
  "Jobcenter (Fallmanagement, Zuweisung)", "Agentur für Arbeit (Berufsberatung, Arbeitgeber-Service)",
  "IHK / HWK", "Regionale KMU (Praktikum, Einstellung)", "Personaldienstleister", "Weitere Bildungsträger (Anschlussqualifizierung)",
  "Kommunale Beratungsdienste (Schuldner-, Sucht-, Sozialberatung)", "Hochschule (wissenschaftliche Begleitung)", "Unternehmensnetzwerke / Wirtschaftsverbände",
];

// ---------- Leere Struktur ----------
export function azavLeer() {
  return {
    rechtsgrundlage: "81", ziel45: "1", bildungsziel: "", dkz: "", langzeit: false,
    traeger: { name: "", anschrift: "", kontakt: "", darstellung: "", zulassung: "" },
    standorte: [{ adresse: "", raeume: "" }],
    einstieg: "fest", tnZahl: 12, beginn: "", ende: "", wochenstunden: "",
    zielgruppe: "", zugang: [], kontraindikation: "", eignung: "",
    kooperation: [], ziele: [],
    methoden: [], methodik: "", lernerfolg: "", begleitung: "",
    gender: "", feedback: "",
    personal: [], vertretung: "", technik: "",
    beratung: "", vertrag: [], praktikumsvertrag: false,
    kalk: { persGruppe: 45, persEinzel: 50, raumWoche: 120, itWoche: 60, materialTN: 30, bgWoche: 3, verwaltung: 15, risiko: 8, bdks: "" , begruendung: "" },
    zustaendigeStelle: "entfaellt",
    zertifikat: [], erklaerung: false,
  };
}

// Module um AZAV-Felder ergänzen (Gruppen-/Einzel-/Betriebsstunden, Wochen, Inhalte)
export function modulAZAV(x) {
  const m = { einzel: 0, betrieb: 0, wochen: 4, ziel45: "", inhalte: [], ...x };
  if (m.ziel45 === "2") m.ziel45 = "1"; // Nr. 2 weggefallen → in Nr. 1 enthalten
  return m;
}

// ---------- Vorbelegung aus der Maßnahme (Designer-Daten) ----------
export function vorschlaege(m, skillName, bf) {
  const skills = (m.skills ?? []).map(skillName);
  const a = m.azav;
  const s = {};
  s.ziele = [
    { ziel: "Fachliche Handlungsfähigkeit", indikatoren: `Lernzuwachs in den Future Skills ${skills.slice(0, 3).join(", ")}; erfolgreich bearbeitete Praxisaufgaben`, messung: "Kompetenzcheck zu Beginn und Ende, Praxisprojekt, Lernportfolio" },
    { ziel: "Digitale Kompetenz", indikatoren: "Sicherer Umgang mit den eingesetzten digitalen Werkzeugen", messung: "Digitaler Kompetenztest (Selbst- und Fremdeinschätzung)" },
    { ziel: "Beschäftigungsfähigkeit", indikatoren: "Regelmäßige Teilnahme, Zielvereinbarungen erreicht, realistische berufliche Perspektive", messung: "Anwesenheitsdokumentation, Zielvereinbarungsgespräche" },
    { ziel: "Integration / Transfer", indikatoren: a.rechtsgrundlage === "82" ? "Anwendung des Gelernten am Arbeitsplatz" : "Bewerbungen, Praktika, Arbeits- oder Ausbildungsaufnahme", messung: a.rechtsgrundlage === "82" ? "Transfergespräch mit Arbeitgeber nach 3 Monaten" : "Verbleibstatistik, Rückmeldung an Agentur/Jobcenter" },
  ];
  s.zielgruppe = a.rechtsgrundlage === "82"
    ? `Beschäftigte kleiner und mittlerer Unternehmen in Nordthüringen, deren Tätigkeiten vom digitalen und ökologischen Strukturwandel betroffen sind${bf ? ` – insbesondere im Berufsfeld „${bf.name}“` : ""}.`
    : `Arbeitsuchende und arbeitslose Menschen aus Nordthüringen (SGB II und SGB III), deren Eingliederung durch fehlende Zukunftskompetenzen erschwert ist${bf ? ` und die eine Tätigkeit im Berufsfeld „${bf.name}“ anstreben` : ""}.`;
  s.zugang = a.rechtsgrundlage === "45"
    ? ["Zuweisung bzw. AVGS der Agentur für Arbeit oder des Jobcenters", "Gruppenfähigkeit und Bereitschaft zur aktiven Mitarbeit", "Grundlegende Deutschkenntnisse (mind. A2)"]
    : ["Bildungsgutschein der Agentur für Arbeit / des Jobcenters", "Erfolgreiches Beratungs- und Eignungsgespräch beim Träger", "Deutschkenntnisse mind. B1", "Grundkenntnisse am PC bzw. Smartphone"];
  s.eignung = "Vor Beginn findet ein persönliches Beratungsgespräch mit kurzer Kompetenzeinschätzung statt (Vorkenntnisse, Ziele, Rahmenbedingungen). Das Ergebnis wird dokumentiert; bei fehlender Eignung wird auf passende Alternativen verwiesen.";
  s.methodik = "Die Maßnahme folgt einem handlungsorientierten Ansatz: Inhalte werden an realen Aufgaben aus regionalen Betrieben erarbeitet. Kurze Input-Phasen wechseln mit Projektarbeit, Übungen am digitalen Arbeitsplatz und Reflexion. Eine Lernplattform unterstützt selbstgesteuertes Lernen zwischen den Präsenzphasen.";
  s.lernerfolg = "Zu Beginn wird mit allen Teilnehmenden ein individueller Lern- und Förderplan erstellt. Am Ende jedes Moduls stehen eine praktische Lernerfolgskontrolle (Praxisaufgabe oder Kurztest) und ein Reflexionsgespräch; die Ergebnisse werden im Lernportfolio dokumentiert und fließen in das Zertifikat ein.";
  s.begleitung = "Alle Teilnehmenden haben eine feste Ansprechperson. Regelmäßige Einzelgespräche (mind. alle zwei Wochen) dienen der Zielüberprüfung, der Klärung von Hemmnissen und der Vorbereitung des Übergangs in Arbeit.";
  s.gender = "Die Maßnahme richtet sich an alle Geschlechter. Lernzeiten werden – wo möglich – familienfreundlich gelegt, Beispiele und Materialien sind diversitätssensibel gestaltet, und die Berufsorientierung zeigt bewusst Alternativen zu tradierten Rollenbildern auf.";
  s.feedback = "Nach jedem Modul erfolgt eine Feedbackrunde. Zum Abschluss füllen alle Teilnehmenden einen anonymen Bewertungsbogen aus (Lehrkräfte, Organisation, Ausstattung, Zielerreichung, Gesamturteil). Die Auswertung fließt in das Qualitätsmanagement ein.";
  s.beratung = "Interessierte werden durch Agentur für Arbeit bzw. Jobcenter sowie in einem persönlichen Informations- und Beratungsgespräch beim Träger über Inhalte, Ablauf, Zeiten und Anforderungen informiert. Zusätzlich finden regelmäßige Infoveranstaltungen statt.";
  s.vertretung = "Für jede Lehrkraft ist eine fachlich gleichwertig qualifizierte Vertretung benannt. Ausfälle werden innerhalb eines Werktages kompensiert; Lerninhalte werden über die Lernplattform gesichert.";
  s.technik = "Seminarraum mit interaktivem Display, WLAN, je Teilnehmenden ein Laptop mit aktueller Office- und Kollaborationssoftware, Zugang zur Lernplattform, Lizenzen für die eingesetzten KI- und Datenwerkzeuge.";
  s.zertifikat = ["Bezeichnung und Ziel der Maßnahme", "Dauer und Gesamtstunden", "Vermittelte Inhalte je Modul", "Geförderte Future Skills", "Ergebnis der Lernerfolgskontrollen"];
  s.personal = [
    { rolle: "Fachdozent:in Digitalisierung / Future Skills", qualifikation: "Hochschulabschluss oder Meister/Techniker mit Praxis, AEVO oder pädagogische Zusatzqualifikation", umfang: "Gruppenunterricht" },
    { rolle: "Coach / Sozialpädagog:in", qualifikation: "Abschluss Soziale Arbeit/Pädagogik, Erfahrung in der Arbeitsmarktintegration", umfang: "Einzelcoaching, Begleitung" },
  ];
  s.kooperation = [
    { partner: "Agentur für Arbeit / Jobcenter", inhalt: "Zuweisung, Abstimmung von Zielen, Rückmeldung zum Verlauf (datenschutzkonform)" },
    { partner: "Regionale KMU", inhalt: "Praxisaufgaben, Betriebsbesuche, Praktika und Einstellungsoptionen" },
    { partner: "IHK / HWK", inhalt: "Abgleich der Inhalte mit betrieblichen Anforderungen, Zugang zu Betrieben" },
  ];
  return s;
}

// ---------- Anonymisierte Beispielmaßnahme ----------
// Frei erfundenes Beispiel einer § 45-Maßnahme (5 Module, Gruppen-/Einzelanteile, Praktikum, Nachbegleitung).
// Träger, Titel, Orte und Partner sind fiktiv.
export function beispielMassnahme() {
  return {
    titel: "NordStart Digital – Aktivierung mit Future Skills",
    zielgruppe: "arbeitsuchend",
    berufsfeld: "metall",
    skills: ["literacy", "data-ai", "collab", "resilience", "adaptability", "problem"],
    format: "blended",
    beschreibung: "Modulare Aktivierungsmaßnahme für junge Erwachsene mit Vermittlungshemmnissen: Ankommen und Stabilisieren, Potenziale erkennen, Future Skills praktisch trainieren, betrieblich erproben und den Start in Arbeit absichern.",
    status: "entwurf",
    module: [
      { titel: "Ankommen & Aktivierung", stunden: 32, einzel: 8, betrieb: 0, wochen: 4, ziel45: "1",
        skills: ["resilience", "collab"],
        lernziele: ["Die Teilnehmenden können eigene Ziele für die Maßnahme formulieren.", "Die Teilnehmenden können eine verbindliche Tagesstruktur einhalten."],
        inhalte: [{ text: "Einführung, Kennenlernen, Teilnahmevertrag, Basisdokumentation", h: 5 }, { text: "Erlebnisorientierte Teamaufgaben und Bewegungsangebote", h: 22 }, { text: "Reflexion und Lernerfolgskontrolle", h: 5 }] },
      { titel: "Potenzialanalyse & Perspektive", stunden: 136, einzel: 6, betrieb: 0, wochen: 6, ziel45: "1",
        skills: ["literacy", "adaptability", "problem"],
        lernziele: ["Die Teilnehmenden können ihre Stärken und digitalen Kompetenzen realistisch einschätzen.", "Die Teilnehmenden erstellen vollständige digitale Bewerbungsunterlagen."],
        inhalte: [{ text: "Berufsbiografie, Ziel- und Perspektivplanung, Zielvereinbarung", h: 9 }, { text: "Kompetenzfeststellung inkl. digitalem Kompetenzcheck", h: 12 }, { text: "Digitales Bewerbungstraining (Online-Bewerbung, Jobportale, Videointerview)", h: 24 }, { text: "Praktische Erprobung in Werkstatt- und Büroarbeitsfeldern", h: 64 }, { text: "Teamtraining und Bewegung", h: 24 }, { text: "Modulauswertung / Lernerfolgskontrolle", h: 3 }] },
      { titel: "Future Skills Training & Stabilisierung", stunden: 160, einzel: 8, betrieb: 0, wochen: 8, ziel45: "1",
        skills: ["data-ai", "collab", "literacy", "resilience"],
        lernziele: ["Die Teilnehmenden können digitale Werkzeuge (Office, Cloud, KI-Assistenz) im Arbeitsalltag sicher nutzen.", "Die Teilnehmenden können einfache betriebliche Daten (z. B. Prüfprotokolle) erfassen und auswerten.", "Die Teilnehmenden können in Teams über digitale Kanäle zusammenarbeiten."],
        inhalte: [{ text: "Digital Literacy: Office, Cloud, Datenschutz, KI-Assistenz", h: 40 }, { text: "Daten im Betrieb: Erfassen, Auswerten, Visualisieren", h: 32 }, { text: "Digitale Zusammenarbeit und Kommunikation im Team", h: 24 }, { text: "Gesundheit, Selbstmanagement und Resilienz", h: 24 }, { text: "Stellensuche, Kontakt zu Arbeitgebern und Personaldienstleistern", h: 16 }, { text: "Teamtraining und Bewegung", h: 20 }, { text: "Modulauswertung / Lernerfolgskontrolle", h: 4 }] },
      { titel: "Betriebliche Erprobung", stunden: 0, einzel: 10, betrieb: 160, wochen: 6, ziel45: "1",
        skills: ["adaptability", "problem"],
        lernziele: ["Die Teilnehmenden wenden die erworbenen Kompetenzen in einem regionalen Betrieb an."],
        inhalte: [{ text: "Akquise der Praktikumsstelle, dreiseitige Praktikumsvereinbarung", h: 2 }, { text: "Begleitung von Betrieb und Teilnehmenden", h: 4 }, { text: "Auswertung, Lernerfolgskontrolle", h: 2 }, { text: "Einzelcoaching bei Bedarf", h: 2 }] },
      { titel: "Nachbegleitung im Job", stunden: 0, einzel: 8, betrieb: 0, wochen: 4, ziel45: "5",
        skills: ["resilience"],
        lernziele: ["Die Teilnehmenden stabilisieren die aufgenommene Beschäftigung in der Einarbeitungsphase."],
        inhalte: [{ text: "Nachbetreuung bei Arbeits- oder Ausbildungsaufnahme", h: 4 }, { text: "Konfliktklärung und Kontakt zu Arbeitgeber in der Einarbeitung", h: 4 }] },
    ],
    azav: {
      ...azavLeer(),
      rechtsgrundlage: "45", ziel45: "1", langzeit: true,
      traeger: {
        name: "Muster-Bildungsträger Nordthüringen e.V. (fiktiv)",
        anschrift: "Musterstraße 1, 99999 Musterstadt",
        kontakt: "Tel. 0000 000000 · info@example.org",
        darstellung: "Der Träger ist seit über zehn Jahren in der beruflichen und sozialen Integration in Nordthüringen tätig und nach AZAV als Träger zugelassen. Er führt Maßnahmen zur Aktivierung, Berufsorientierung und Qualifizierung für Jugendliche, junge Erwachsene und Langzeitarbeitslose durch und arbeitet eng mit Jobcentern, Agentur für Arbeit, Kammern und regionalen Betrieben zusammen. Seit 2024 bündelt er digitale Grundbildung und Future Skills in einem eigenen Fachbereich.",
        zulassung: "Trägerzulassung nach AZAV (Fachbereiche 1 und 4)",
      },
      standorte: [
        { adresse: "Musterstraße 1, 99999 Musterstadt", raeume: "Seminarraum (ca. 45 m²) mit interaktivem Display, zwei Beratungsräume, barrierearmer Zugang, ÖPNV-Anbindung" },
        { adresse: "Werkstattgebäude, Musterweg 5, 99999 Musterstadt", raeume: "Lern- und Erprobungswerkstatt (ca. 110 m²) für praktische Arbeitserprobung" },
      ],
      einstieg: "laufend", tnZahl: 12, beginn: "2027-02-01", ende: "2027-08-31", wochenstunden: "4 bis 25 Stunden je nach Modul",
      zielgruppe: "Junge Erwachsene von 18 bis 35 Jahren aus Nordthüringen (überwiegend SGB II), die arbeitslos sind, keine abgeschlossene Ausbildung haben und deren Eingliederung durch mehrere Vermittlungshemmnisse erschwert ist – etwa fehlende Tagesstruktur, geringe digitale Grundkompetenzen, abgebrochene Ausbildungen oder Maßnahmen, gesundheitliche oder soziale Belastungen.",
      zugang: ["Zuweisung bzw. AVGS durch Jobcenter oder Agentur für Arbeit", "Alter 18 bis 35 Jahre", "Grundsätzliche Gruppenfähigkeit", "Bereitschaft, an einem individuellen Förderplan mitzuarbeiten"],
      kontraindikation: "Nicht geeignet bei akuten psychischen Krisen, akuter Suchterkrankung ohne Behandlung oder fehlender Gruppenfähigkeit; in diesen Fällen wird mit dem Jobcenter ein passenderes Angebot abgestimmt.",
      eignung: "Aufnahme- und Beratungsgespräch mit Kurzanamnese (Ziele, Ressourcen, Hemmnisse) und digitalem Einstiegscheck; Dokumentation im Aufnahmebogen.",
      kooperation: [
        { partner: "Jobcenter (Fallmanagement)", inhalt: "Zuweisung, gemeinsame Fallbesprechungen, Integrationsempfehlung zum Abschluss" },
        { partner: "Agentur für Arbeit (Berufsberatung, Arbeitgeber-Service)", inhalt: "Berufsorientierung, Stellenangebote, Jobbörsen" },
        { partner: "IHK / HWK", inhalt: "Zugang zu Ausbildungsbetrieben, Praktikums- und Ausbildungsplatzvermittlung" },
        { partner: "Regionale KMU aus Metall, Elektro, Logistik und Handel", inhalt: "Praxisaufgaben, Betriebsbesuche, Praktika, Einstellungsoptionen" },
        { partner: "Personaldienstleister", inhalt: "Schnelle Vermittlung in offene Stellen" },
        { partner: "Kommunale Beratungsdienste (Schuldner-, Sucht-, Sozialberatung)", inhalt: "Vermittlung bei persönlichen Problemlagen, kollegiale Fallberatung" },
      ],
      ziele: [
        { ziel: "Qualifikation", indikatoren: "Lernzuwachs in digitalen Grundkompetenzen und Datenkompetenz; vollständige Bewerbungsunterlagen; realistische berufliche Perspektive", messung: "Digitaler Kompetenzcheck (Beginn/Ende), Praxisaufgaben, Lernportfolio" },
        { ziel: "Leistungsfähigkeit", indikatoren: "Steigende Belastbarkeit, regelmäßige Teilnahme an allen Modulen, erfolgreiche Arbeitserprobung", messung: "Anwesenheitsdokumentation, Beobachtungsbögen, Praktikumsbeurteilung" },
        { ziel: "Motivation", indikatoren: "Einhalten von Vereinbarungen, Zunahme eigener Aktivitäten, erreichte Zielvereinbarungen", messung: "Zielvereinbarungsgespräche, Selbsteinschätzungsbögen" },
        { ziel: "Rahmenbedingungen", indikatoren: "Bearbeitete Hemmnisse (z. B. Schulden, Wohnen, Gesundheit), Aufbau eines unterstützenden Netzwerks", messung: "Coaching-Dokumentation, Rückmeldung der Netzwerkpartner" },
        { ziel: "Integration", indikatoren: "Aufnahme von Praktikum, Ausbildung, Arbeit oder Anschlussqualifizierung", messung: "Verbleibstatistik, Integrationsempfehlung an das Jobcenter" },
      ],
      methoden: ["kompetenz", "praxis", "projekt", "elearning", "coaching", "erlebnis", "betrieb", "reflexion"],
      methodik: "Die Maßnahme verbindet Case-Management mit handlungsorientiertem Lernen. Nach Anamnese und Diagnostik wird mit allen Teilnehmenden ein individueller Förder- und Eingliederungsplan nach dem SMART-Prinzip vereinbart und laufend fortgeschrieben. Future Skills werden nicht abstrakt, sondern an Aufgaben aus regionalen Betrieben trainiert (z. B. Prüfdaten erfassen, digitale Schichtpläne nutzen, im Team per Messenger und Cloud zusammenarbeiten). Erlebnis- und bewegungsorientierte Gruppenangebote stärken Motivation, Belastbarkeit und Teamfähigkeit. Der Einstieg in das Modulsystem richtet sich nach dem individuellen Bedarf.",
      lernerfolg: "Lernerfolgskontrollen erfolgen am Ende jedes Moduls über Praxisaufgaben und Reflexionsgespräche anhand der Indikatoren. Der digitale Kompetenzcheck wird zu Beginn und am Ende durchgeführt. Zielvereinbarungen werden zu Modulbeginn geschlossen und am Modulende gemeinsam überprüft.",
      begleitung: "Begleitend zu allen Gruppenmodulen findet Einzelcoaching mit fester Terminvergabe statt: Krisenintervention, Begleitung zu Behörden und Netzwerkpartnern, Vorbereitung auf Vorstellungsgespräche, bei Bedarf aufsuchende Arbeit. Bei Nichterscheinen nimmt das Coaching aktiv Kontakt auf.",
      gender: "Die Maßnahme richtet sich an alle Geschlechter. Berufsorientierung und Praxisaufgaben zeigen bewusst Alternativen zu tradierten Rollenbildern (z. B. Frauen in technischen Berufen, Männer in sozialen und Pflegeberufen). Lernzeiten werden familienfreundlich gestaltet; Materialien sind diversitäts- und sprachsensibel.",
      feedback: "Feedbackrunde am Ende jedes Moduls sowie anonymer Abschlussbogen zu Personal, Organisation, Ausstattung, Zielerreichung und Gesamturteil. Die Ergebnisse werden halbjährlich im Qualitätsmanagement ausgewertet.",
      personal: [
        { rolle: "Coach / Sozialpädagog:in (Projektleitung)", qualifikation: "Abschluss Soziale Arbeit, Zusatzqualifikation Case-Management, mehrjährige Erfahrung in der Arbeitsmarktintegration", umfang: "Einzelcoaching, Fallsteuerung" },
        { rolle: "Dozent:in Digitale Kompetenzen", qualifikation: "Hochschulabschluss (Informatik/Medienpädagogik) oder vergleichbar, Erwachsenenbildungserfahrung", umfang: "Modul 2 und 3 (Gruppe)" },
        { rolle: "Werkstattanleiter:in", qualifikation: "Meister:in bzw. Facharbeiter:in Metall/Holz mit AEVO", umfang: "Praktische Erprobung" },
      ],
      vertretung: "Für alle Funktionen sind qualifizierte Vertretungen aus dem Fachbereich benannt; die Fortführung des Maßnahmeverlaufs ist bei Krankheit oder Urlaub gesichert.",
      technik: "12 Laptops mit Office-/Cloud-Software, interaktives Display, WLAN, Lernplattform, Lizenzen für KI-Assistenz und Tabellenkalkulation; Werkstatt mit Arbeitsplätzen für Metall- und Holzbearbeitung inkl. Schutzausrüstung.",
      beratung: "Die Beratung vor Beginn erfolgt durch Fallmanagement bzw. Arbeitsvermittlung, die vorab ausführlich über Inhalte und Ablauf informiert werden. Interessierte können zusätzlich ein individuelles Informationsgespräch beim Träger führen; monatlich findet eine offene Infoveranstaltung statt.",
      vertrag: VERTRAGSPUNKTE.map((v) => v.id),
      praktikumsvertrag: true,
      kalk: { persGruppe: 42, persEinzel: 49, raumWoche: 140, itWoche: 70, materialTN: 25, bgWoche: 3, verwaltung: 15, risiko: 8, bdks: "", begruendung: "" },
      zustaendigeStelle: "entfaellt",
      zertifikat: ["Bezeichnung und Ziel der Maßnahme", "Zeitraum und Gesamtstunden", "Inhalte und Schwerpunkte je Modul", "Geförderte Future Skills", "Absolviertes Praktikum"],
      erklaerung: true,
    },
  };
}
