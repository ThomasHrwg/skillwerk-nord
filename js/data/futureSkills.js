// Future-Skills-Framework nach Stifterverband (2021): 21 Kompetenzen in 4 Kategorien.
// Beschreibungen sind eigene Kurzfassungen für die Maßnahmenplanung.

export const CATEGORIES = [
  { id: "tech",   name: "Technologische Kompetenzen",      color: "#C8102E", short: "Tech" },
  { id: "digital", name: "Digitale Schlüsselkompetenzen",  color: "#2D6E9E", short: "Digital" },
  { id: "classic", name: "Klassische Kompetenzen",         color: "#4A7C3A", short: "Klassisch" },
  { id: "transform", name: "Transformative Kompetenzen",   color: "#7A4E9E", short: "Transformativ" },
];

export const FUTURE_SKILLS = [
  // Technologische Kompetenzen
  { id: "data-ai", cat: "tech", name: "Data Analytics & KI",
    desc: "Daten erheben, auswerten und KI-Werkzeuge zielgerichtet im Arbeitsalltag einsetzen.",
    examples: ["Excel/Power BI-Auswertungen", "KI-Assistenten im Büro", "Qualitätsdaten in der Produktion"] },
  { id: "software", cat: "tech", name: "Softwareentwicklung",
    desc: "Einfache Programme, Automatisierungen und Skripte entwickeln und anpassen.",
    examples: ["Low-Code-Automatisierung", "Python-Grundlagen", "CNC-/SPS-Programmierung"] },
  { id: "ux", cat: "tech", name: "Nutzerzentriertes Design",
    desc: "Produkte, Prozesse und Services konsequent an den Bedürfnissen der Nutzenden ausrichten.",
    examples: ["Kundenreisen gestalten", "barrierearme Formulare", "Prototyping"] },
  { id: "it-arch", cat: "tech", name: "IT-Architektur & -Sicherheit",
    desc: "IT-Systeme verstehen, verknüpfen und sicher betreiben.",
    examples: ["Netzwerkgrundlagen", "Cybersecurity im KMU", "Cloud-Dienste"] },
  { id: "robotics", cat: "tech", name: "Hardware- & Robotikentwicklung",
    desc: "Vernetzte Maschinen, Sensorik und Robotik einrichten, bedienen und instand halten.",
    examples: ["Cobots in der Fertigung", "IoT-Sensorik", "Smart Maintenance"] },
  { id: "quantum", cat: "tech", name: "Quantencomputing",
    desc: "Grundlagen von Quantentechnologien verstehen und ihre Anwendungsfelder einordnen.",
    examples: ["Technologie-Scouting", "Grundlagenmodul"] },

  // Digitale Schlüsselkompetenzen
  { id: "literacy", cat: "digital", name: "Digital Literacy",
    desc: "Digitale Werkzeuge sicher bedienen, Informationen bewerten und Daten schützen.",
    examples: ["Office & Cloud", "Datenschutz-Basics", "Fake News erkennen"] },
  { id: "ethics", cat: "digital", name: "Digital Ethics",
    desc: "Folgen digitaler Technologien kritisch reflektieren und verantwortungsvoll handeln.",
    examples: ["KI-Ethik", "Umgang mit Kundendaten"] },
  { id: "dig-learning", cat: "digital", name: "Digitales Lernen",
    desc: "Sich mit digitalen Medien selbstgesteuert und kontinuierlich weiterbilden.",
    examples: ["Lernplattformen nutzen", "Microlearning", "Lernjournal"] },
  { id: "collab", cat: "digital", name: "Digitale Kollaboration",
    desc: "Über digitale Kanäle wirksam kommunizieren und im Team zusammenarbeiten.",
    examples: ["Videokonferenzen", "geteilte Dokumente", "Messenger im Betrieb"] },
  { id: "agile", cat: "digital", name: "Agiles Arbeiten",
    desc: "In iterativen, selbstorganisierten Arbeitsweisen planen und liefern.",
    examples: ["Kanban im Team", "Scrum-Grundlagen", "Retrospektiven"] },

  // Klassische Kompetenzen
  { id: "problem", cat: "classic", name: "Lösungsfähigkeit",
    desc: "Probleme strukturiert analysieren und tragfähige Lösungen entwickeln.",
    examples: ["Fehlerursachenanalyse", "8D-Methode", "Fallarbeit"] },
  { id: "creativity", cat: "classic", name: "Kreativität",
    desc: "Neue Ideen entwickeln und ungewohnte Wege ausprobieren.",
    examples: ["Design Thinking", "Ideenwerkstatt"] },
  { id: "entrepreneur", cat: "classic", name: "Unternehmerisches Handeln & Eigeninitiative",
    desc: "Verantwortung übernehmen, Chancen erkennen und selbst aktiv werden.",
    examples: ["Gründungsgrundlagen", "Verbesserungsvorschläge", "Projektverantwortung"] },
  { id: "adaptability", cat: "classic", name: "Adaptionsfähigkeit",
    desc: "Sich auf neue Situationen, Aufgaben und Technologien einstellen.",
    examples: ["Jobrotation", "Umschulungsbausteine"] },
  { id: "resilience", cat: "classic", name: "Durchhaltevermögen",
    desc: "Belastungen bewältigen, Ziele verfolgen und mit Rückschlägen umgehen.",
    examples: ["Resilienztraining", "Selbstmanagement"] },

  // Transformative Kompetenzen
  { id: "judgement", cat: "transform", name: "Urteilsfähigkeit",
    desc: "Informationen abwägen und begründete Entscheidungen treffen.",
    examples: ["Entscheidungsmethoden", "Quellenkritik"] },
  { id: "innovation", cat: "transform", name: "Innovationskompetenz",
    desc: "Neues in Produkte, Prozesse und Organisationen einbringen und umsetzen.",
    examples: ["Innovationsprojekte im KMU", "Prozessoptimierung"] },
  { id: "mission", cat: "transform", name: "Missionsorientierung",
    desc: "Arbeit an gesellschaftlichen Zielen wie Nachhaltigkeit ausrichten.",
    examples: ["Nachhaltigkeit im Betrieb", "Energieeffizienz", "Kreislaufwirtschaft"] },
  { id: "change", cat: "transform", name: "Veränderungskompetenz",
    desc: "Wandel aktiv mitgestalten statt ihn nur zu erleben.",
    examples: ["Change-Begleitung", "Digitalisierungsprojekte"] },
  { id: "dialogue", cat: "transform", name: "Dialog- & Konfliktfähigkeit",
    desc: "Konstruktiv kommunizieren, auch in vielfältigen Teams und bei Konflikten.",
    examples: ["Generationenübergreifende Teams", "interkulturelle Kommunikation"] },
];

export const skillById = (id) => FUTURE_SKILLS.find((s) => s.id === id);
export const categoryById = (id) => CATEGORIES.find((c) => c.id === id);
