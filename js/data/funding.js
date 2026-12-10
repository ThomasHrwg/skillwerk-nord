// Förderlogik der Bundesagentur für Arbeit (SGB III), geprüft am 02.12.2026 gegen den Gesetzestext
// auf gesetze-im-internet.de und die B-DKS-Veröffentlichung der BA (Stand 01.07.2026).
// Hinweis: Förderentscheidungen trifft immer die Agentur für Arbeit / das Jobcenter (Ermessen).

export const FOERDER_QUELLEN = [
  { titel: "§ 82 SGB III – Förderung beschäftigter Arbeitnehmer", url: "https://www.gesetze-im-internet.de/sgb_3/__82.html" },
  { titel: "§ 81 SGB III – Grundsatz (Bildungsgutschein)", url: "https://www.gesetze-im-internet.de/sgb_3/__81.html" },
  { titel: "§ 83 SGB III – Weiterbildungskosten", url: "https://www.gesetze-im-internet.de/sgb_3/__83.html" },
  { titel: "§ 87a SGB III – Weiterbildungsprämie und Weiterbildungsgeld", url: "https://www.gesetze-im-internet.de/sgb_3/__87a.html" },
  { titel: "§ 45 SGB III – Maßnahmen zur Aktivierung und beruflichen Eingliederung", url: "https://www.gesetze-im-internet.de/sgb_3/__45.html" },
  { titel: "BA: B-DKS für Maßnahmen nach § 45 SGB III und § 16k SGB II 2026 (gültig ab 01.07.2026)", url: "https://www.arbeitsagentur.de/institutionen/bildungstraeger/downloads-bildungstraeger" },
  { titel: "BA: B-DKS berufliche Weiterbildung 2026 (gültig ab 01.07.2026)", url: "https://www.arbeitsagentur.de/institutionen/bildungstraeger/downloads-bildungstraeger" },
];

export const ZIELGRUPPEN = {
  arbeitsuchend: {
    id: "arbeitsuchend",
    name: "Arbeitsuchende / Arbeitslose",
    instrument: "Bildungsgutschein",
    rechtsgrundlage: "§ 81 SGB III",
    ziel: "Eingliederung in den Arbeitsmarkt",
    hinweise: [
      "Träger und Maßnahme müssen nach AZAV zugelassen sein.",
      "Der Kostensatz wird mit den Bundes-Durchschnittskostensätzen (B-DKS) des Bildungsziels verglichen.",
      "Die Notwendigkeit der Weiterbildung stellt die Agentur für Arbeit bzw. das Jobcenter fest.",
    ],
  },
  kmu: {
    id: "kmu",
    name: "Beschäftigte in KMU",
    instrument: "Beschäftigtenqualifizierung (Qualifizierungschancengesetz)",
    rechtsgrundlage: "§ 82 SGB III",
    ziel: "Anpassung an den Strukturwandel, Sicherung von Beschäftigung",
    hinweise: [
      "Maßnahme und Träger müssen für die Förderung zugelassen sein (AZAV).",
      "Die Weiterbildung muss mehr als 120 Stunden umfassen.",
      "Sie muss über eine ausschließlich arbeitsplatzbezogene, kurzfristige Anpassungsfortbildung hinausgehen.",
      "Der Arbeitgeber beteiligt sich je nach Betriebsgröße an den Lehrgangskosten.",
    ],
    mindestStunden: 120,
  },
};

// § 82 Abs. 2 und 3 SGB III: Förderung nach Betriebsgröße (Beschäftigte)
export const STAFFEL_82 = [
  { bis: 49,       label: "unter 50 Beschäftigte",    lehrgang: 100, entgelt: 75 },
  { bis: 499,      label: "50 bis 499 Beschäftigte",  lehrgang: 50,  entgelt: 50 },
  { bis: Infinity, label: "ab 500 Beschäftigte",      lehrgang: 25,  entgelt: 25 },
];
export const staffelFuer = (b) => STAFFEL_82.find((s) => b <= s.bis);

// Fördervoraussetzungen § 82 Abs. 1 (Auswahlfragen im Förder-Check)
export const VORAUSSETZUNGEN_82 = [
  { id: "ueberArbeitsplatz", text: "Inhalte gehen über eine rein arbeitsplatzbezogene, kurzfristige Anpassungsfortbildung hinaus", ref: "Abs. 1 Nr. 1" },
  { id: "abschluss2j", text: "Berufsabschluss liegt in der Regel mindestens zwei Jahre zurück (oder: kein Berufsabschluss – Förderung nach § 81 Abs. 2 möglich)", ref: "Abs. 1 Nr. 2" },
  { id: "keine2j", text: "Keine nach § 82 geförderte Weiterbildung in den letzten zwei Jahren", ref: "Abs. 1 Nr. 3" },
  { id: "zugelassen", text: "Maßnahme und Träger sind für die Förderung zugelassen (AZAV)", ref: "Abs. 1 Nr. 5" },
  { id: "keinePflicht", text: "Keine Weiterbildung, zu der der Arbeitgeber gesetzlich verpflichtet ist", ref: "Abs. 1 Satz 2" },
];

// Berechnung § 82: Anteil Lehrgangskosten und Arbeitsentgeltzuschuss
export function berechne82({ beschaeftigte, ab45oderSB, tarif, ohneAbschluss, lehrgangskosten, stundenInArbeitszeit, stundenlohn, svAnteil }) {
  const s = staffelFuer(Math.max(0, Number(beschaeftigte) || 0));
  let lehrgang = s.lehrgang;
  const gruende = [`Grundsatz nach Betriebsgröße (${s.label}): ${s.lehrgang} % der Lehrgangskosten`];
  if (ab45oderSB && beschaeftigte < 500 && lehrgang < 100) {
    lehrgang = 100; gruende.push("Unter 500 Beschäftigte und Person ab 45 Jahren oder schwerbehindert: kein Arbeitgeberanteil (Abs. 2)");
  }
  if (tarif && lehrgang < 100) {
    lehrgang = Math.min(100, lehrgang + 5); gruende.push("Betriebsvereinbarung / Tarifvertrag zur Weiterbildung: Arbeitgeberanteil −5 Prozentpunkte (Abs. 4)");
  }
  let entgelt = s.entgelt;
  if (tarif) { entgelt += 5; gruende.push("Betriebsvereinbarung / Tarifvertrag: Arbeitsentgeltzuschuss kann um 5 Prozentpunkte steigen (Abs. 4)"); }
  if (ohneAbschluss) { entgelt = 100; gruende.push("Ohne Berufsabschluss (Voraussetzungen § 81 Abs. 2): Zuschuss bis zur Höhe des ausfallenden Entgelts inkl. pauschaliertem SV-Anteil (Abs. 3)"); }

  const lk = Number(lehrgangskosten) || 0;
  const ausfall = (Number(stundenInArbeitszeit) || 0) * (Number(stundenlohn) || 0) * (1 + (Number(svAnteil) || 0) / 100);
  const foerderLehrgang = lk * lehrgang / 100;
  const foerderEntgelt = ausfall * entgelt / 100;
  return {
    staffel: s, lehrgangProzent: lehrgang, entgeltProzent: entgelt, gruende,
    lehrgangskosten: lk, foerderLehrgang, eigenLehrgang: lk - foerderLehrgang,
    ausfall, foerderEntgelt, eigenEntgelt: ausfall - foerderEntgelt,
    foerderGesamt: foerderLehrgang + foerderEntgelt,
    eigenGesamt: lk - foerderLehrgang + ausfall - foerderEntgelt,
  };
}

// § 87a SGB III: Anreize bei abschlussbezogener Weiterbildung (Ausbildungsberuf, Ausbildungsdauer mind. 2 Jahre)
export const PRAEMIEN_87A = [
  { text: "Weiterbildungsprämie nach bestandener Zwischenprüfung", betrag: 1000 },
  { text: "Weiterbildungsprämie nach bestandener Abschlussprüfung", betrag: 1500 },
  { text: "Weiterbildungsgeld für arbeitslose Teilnehmende (monatlich)", betrag: 150 },
];

// § 83 SGB III: übernahmefähige Weiterbildungskosten
export const KOSTEN_83 = ["Lehrgangskosten und Kosten der Eignungsfeststellung", "Fahrkosten", "Auswärtige Unterbringung und Verpflegung", "Kinderbetreuung"];

// B-DKS 2026 für § 45 SGB III (und § 16k SGB II), Kostensatz je Maßnahmestunde, gültig ab 01.07.2026
export const BDKS_45 = {
  stand: "01.07.2026",
  werte: {
    "1": { einzel: 61.51, gruppe: 11.14, label: "Nr. 1 Heranführung / Vermittlungshemmnisse (inkl. § 16k SGB II)" },
    "4": { einzel: 88.11, gruppe: 15.46, label: "Nr. 4 Heranführung an selbständige Tätigkeit" },
    "5": { einzel: 64.85, gruppe: 13.86, label: "Nr. 5 Stabilisierung einer Beschäftigungsaufnahme" },
  },
};
export function bdks45(ziel, art) {
  const w = BDKS_45.werte[ziel];
  return w ? w[art] : null;
}
