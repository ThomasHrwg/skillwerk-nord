// Arbeitsmarktregion Nordthüringen (Bezirk der Agentur für Arbeit Thüringen-Nord).
// Datenpflege: Monatswerte jeden Monat aus dem Arbeitsmarktbericht aktualisieren,
// Engpassberufe jährlich (Fachkräfteengpassanalyse der BA, erscheint im Sommer).

export const QUELLEN = {
  monat: {
    titel: "nnz-online: „Kaum Entspannung auf dem Arbeitsmarkt“ (27.11.2026), Zahlen der Arbeitsagentur",
    url: "https://nnz-online.de/news/news_lang.php?ArtNr=395470",
  },
  bund: {
    titel: "Bundesagentur für Arbeit: Arbeitsmarkt im November 2026",
    url: "https://www.arbeitsagentur.de/presse/2026-47-arbeitsmarkt-im-november-2026",
  },
  engpass: {
    titel: "BA Regionaldirektion Sachsen-Anhalt-Thüringen: Engpassberufe in Thüringen, Presseinfo Nr. 47 (10.07.2026, Berichtsjahr 2025)",
    url: "https://www.arbeitsagentur.de/vor-ort/rd-sat/presse/2026-47-engpassberufe-in-thuringen-qualifizierte-fachkrafte-dringend-gesucht-engpasse-in-21-berufsgruppen",
  },
};

export const REGION = {
  name: "Nordthüringen",
  agentur: "Agentur für Arbeit Thüringen-Nord",
  stand: "November 2026",
  gesamt: {
    arbeitslose: 11724,
    veraenderungVormonat: +76,
    alq: 7.0,
    unterbeschaeftigung: 7.9,
    anteilLangzeit: 36,      // % der Arbeitslosen
    anteilAuslaender: 18,    // % der Arbeitslosen
  },
  bund: { alq: 6.2, arbeitslose: 2936000 },
  thueringenEngpass: {
    berichtsjahr: 2025,
    berufsgruppen: 21,
    beobachtung: 18,
    neueStellen: 36000,
    davonEngpass: 8700,
    bereiche: ["Pflege- und Gesundheitsberufe", "Verarbeitendes Gewerbe", "Mechatronik & Automatisierungstechnik",
      "Energietechnik", "Bauberufe", "Gastronomie", "Lebensmittelverkauf"],
  },
  kreise: [
    { id: "ndh", name: "Landkreis Nordhausen", sitz: "Nordhausen", alq: 6.5,
      branchen: ["Maschinen- und Anlagenbau", "Fahrzeugbau / Zulieferer", "Gesundheit & Pflege", "Hochschulstandort"] },
    { id: "kyf", name: "Kyffhäuserkreis", sitz: "Sondershausen", alq: 7.9,
      branchen: ["Kali- / Rohstoffindustrie", "Logistik", "Tourismus", "Gesundheit & Pflege"] },
    { id: "uh", name: "Unstrut-Hainich-Kreis", sitz: "Mühlhausen", alq: 7.2,
      branchen: ["Metall- und Elektroindustrie", "Lebensmittelindustrie", "Handwerk", "Logistik"] },
    { id: "eic", name: "Landkreis Eichsfeld", sitz: "Heilbad Heiligenstadt", alq: 4.3,
      branchen: ["Kunststoffverarbeitung", "Metallbau", "Handwerk", "Lebensmittelindustrie"] },
  ],
  trends: [
    { id: "langzeit", titel: "Hoher Anteil Langzeitarbeitsloser",
      text: "Rund 36 % der Arbeitslosen in Nordthüringen sind langzeitarbeitslos. Maßnahmen brauchen neben Fachinhalten auch Stabilisierung, Selbstmanagement und digitale Grundkompetenzen." },
    { id: "demografie", titel: "Demografischer Wandel",
      text: "Viele Beschäftigte gehen in den kommenden Jahren in Rente; Wissenstransfer und Fachkräftesicherung werden dringlicher." },
    { id: "digital-kmu", titel: "Digitalisierung im Mittelstand",
      text: "Die Region ist von kleinen und mittleren Betrieben geprägt, die Digitalisierung oft ohne eigene IT-Abteilung stemmen müssen." },
    { id: "transformation", titel: "Transformation der Industrie",
      text: "Zulieferer, Metall- und Kunststoffbetriebe stellen sich auf Automatisierung, E-Mobilität und Energieeffizienz um." },
    { id: "zuwanderung", titel: "Integration internationaler Fachkräfte",
      text: "18 % der Arbeitslosen haben eine ausländische Staatsangehörigkeit. Sprachsensible, interkulturell gestaltete Weiterbildungen erhöhen die Eingliederungschancen." },
  ],
  // bedarf "hoch" = Berufsbereich ist in der BA-Engpassanalyse Thüringen 2025 genannt (engpassTH: true)
  // bedarf "mittel" = regional relevant, aber kein ausgewiesener Engpass in Thüringen
  berufsfelder: [
    { id: "pflege", name: "Gesundheit & Pflege", bedarf: "hoch", engpassTH: true,
      skills: ["literacy", "collab", "dialogue", "resilience", "ethics"] },
    { id: "metall", name: "Metall- und Elektroberufe / Mechatronik", bedarf: "hoch", engpassTH: true,
      skills: ["robotics", "data-ai", "problem", "adaptability", "it-arch"] },
    { id: "handwerk", name: "Bau, SHK & Energietechnik", bedarf: "hoch", engpassTH: true,
      skills: ["literacy", "entrepreneur", "mission", "ux", "collab"] },
    { id: "gastro", name: "Gastronomie & Lebensmittelverkauf", bedarf: "hoch", engpassTH: true,
      skills: ["literacy", "dialogue", "resilience", "adaptability", "entrepreneur"] },
    { id: "kunststoff", name: "Kunststoff- und Verfahrenstechnik", bedarf: "mittel", engpassTH: false,
      skills: ["robotics", "data-ai", "problem", "mission", "innovation"] },
    { id: "logistik", name: "Lager & Logistik / Berufskraftfahrt", bedarf: "mittel", engpassTH: false,
      skills: ["literacy", "data-ai", "agile", "adaptability"] },
    { id: "buero", name: "Büro, Verwaltung & kaufmännische Berufe", bedarf: "mittel", engpassTH: false,
      skills: ["data-ai", "literacy", "collab", "agile", "it-arch"] },
    { id: "it", name: "IT & Digitalisierung im KMU", bedarf: "mittel", engpassTH: false,
      skills: ["it-arch", "software", "data-ai", "ux", "change"] },
    { id: "erziehung", name: "Erziehung & Soziale Arbeit", bedarf: "mittel", engpassTH: false,
      skills: ["dialogue", "dig-learning", "resilience", "ethics", "judgement"] },
  ],
};

// Wie oft ein Skill in den regional gefragten Berufsfeldern vorkommt (gewichtet nach Bedarf)
export function regionalRelevance(skillId) {
  const w = { hoch: 2, mittel: 1 };
  return REGION.berufsfelder.reduce(
    (sum, bf) => sum + (bf.skills.includes(skillId) ? w[bf.bedarf] : 0), 0);
}
