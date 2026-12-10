// Arbeitsmarkt-Abgleich: Wie gut passt eine Maßnahme zur Lage in Nordthüringen?
// Transparente Punktelogik (max. 100), damit Träger die Bewertung nachvollziehen können.
import { REGION, regionalRelevance } from "./data/region.js";
import { FUTURE_SKILLS, skillById } from "./data/futureSkills.js";
import { totalHours } from "./store.js";

const MAX_REL = Math.max(...FUTURE_SKILLS.map((s) => regionalRelevance(s.id)));
const de = (n) => n.toLocaleString("de-DE", Number.isInteger(n) && n > 100 ? {} : { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export function marktPassung(m) {
  const bf = REGION.berufsfelder.find((b) => b.id === m.berufsfeld);
  const skills = m.skills ?? [];
  const kriterien = [];

  // 1. Berufsfeld mit Fachkräfteengpass (max. 35)
  kriterien.push({
    titel: "Berufsfeld mit Fachkräftebedarf",
    punkte: bf ? (bf.engpassTH ? 35 : 18) : 0, max: 35,
    text: !bf ? "Kein Berufsfeld gewählt."
      : bf.engpassTH ? `„${bf.name}“ ist ein Engpassbereich laut BA-Engpassanalyse Thüringen ${REGION.thueringenEngpass.berichtsjahr}.`
      : `„${bf.name}“ ist regional relevant, aber kein ausgewiesener Engpassbereich in Thüringen.`,
  });

  // 2. Passung der Skills zum Berufsfeld (max. 30)
  const treffer = bf ? skills.filter((s) => bf.skills.includes(s)) : [];
  const quote = bf ? treffer.length / bf.skills.length : 0;
  kriterien.push({
    titel: "Skills passen zum Berufsfeld",
    punkte: Math.round(Math.min(1, quote / 0.6) * 30), max: 30,
    text: bf ? `${treffer.length} von ${bf.skills.length} für das Berufsfeld empfohlenen Skills sind enthalten.`
      + (bf.skills.length > treffer.length ? ` Fehlend: ${bf.skills.filter((s) => !treffer.includes(s)).map((s) => skillById(s).name).join(", ")}.` : "")
      : "–",
  });

  // 3. Regionale Breite der Skills (max. 20)
  const avgRel = skills.length ? skills.reduce((s, id) => s + regionalRelevance(id), 0) / skills.length : 0;
  kriterien.push({
    titel: "Skills sind regional breit gefragt",
    punkte: Math.round(Math.min(1, avgRel / (MAX_REL * 0.6)) * 20), max: 20,
    text: skills.length ? `Durchschnittliche regionale Relevanz ${de(avgRel)} von ${MAX_REL} – Skills nützen auch über das Berufsfeld hinaus.` : "Keine Skills gewählt.",
  });

  // 4. Zielgruppengerechte Ausrichtung (max. 15)
  const cats = new Set(skills.map((id) => skillById(id).cat));
  if (m.zielgruppe === "arbeitsuchend") {
    const stabil = skills.some((s) => ["resilience", "adaptability", "literacy", "dig-learning"].includes(s));
    kriterien.push({
      titel: "Passend für Arbeitsuchende",
      punkte: (stabil ? 10 : 0) + (cats.has("classic") ? 5 : 0), max: 15,
      text: `Bei ${REGION.gesamt.anteilLangzeit} % Langzeitarbeitslosen sind Grundlagen- und Stabilisierungsanteile wichtig `
        + `(z. B. Digital Literacy, Durchhaltevermögen, Adaptionsfähigkeit). ${stabil ? "Enthalten." : "Fehlen noch."}`,
    });
  } else if (m.zielgruppe === "kmu") {
    const trans = cats.has("transform") || skills.includes("agile");
    const h = totalHours(m);
    kriterien.push({
      titel: "Passend für Beschäftigte in KMU",
      punkte: (trans ? 10 : 0) + (h > 120 ? 5 : 0), max: 15,
      text: `Strukturwandel in Industrie und Mittelstand braucht transformative Kompetenzen. ${trans ? "Enthalten." : "Fehlen noch."} `
        + `Umfang ${h} Std. ${h > 120 ? "(förderfähig nach § 82)" : "(unter 121 Std.)"}.`,
    });
  } else {
    kriterien.push({ titel: "Zielgruppe", punkte: 0, max: 15, text: "Keine Zielgruppe gewählt." });
  }

  const score = kriterien.reduce((s, k) => s + k.punkte, 0);
  const stufe = score >= 75 ? { label: "sehr gute Passung", cls: "ok" }
    : score >= 50 ? { label: "gute Passung", cls: "ok" }
    : score >= 30 ? { label: "ausbaufähig", cls: "warn" } : { label: "geringe Passung", cls: "bad" };
  return { score, stufe, kriterien };
}

// Textbaustein für Maßnahmebeschreibung / AZAV-Unterlagen
export function bedarfsbegruendung(m) {
  const g = REGION.gesamt;
  const bf = REGION.berufsfelder.find((b) => b.id === m.berufsfeld);
  const skillNamen = (m.skills ?? []).map((id) => skillById(id).name);
  const kreise = [...REGION.kreise].sort((a, b) => b.alq - a.alq);
  const teile = [
    `Im Bezirk der ${REGION.agentur} (Landkreise Nordhausen, Kyffhäuserkreis, Unstrut-Hainich-Kreis und Eichsfeld) waren im ${REGION.stand} ${de(g.arbeitslose)} Menschen arbeitslos gemeldet. `
    + `Die Arbeitslosenquote lag bei ${de(g.alq)} % und damit über dem Bundeswert von ${de(REGION.bund.alq)} %; innerhalb der Region reicht sie von ${de(kreise.at(-1).alq)} % (${kreise.at(-1).name}) bis ${de(kreise[0].alq)} % (${kreise[0].name}). `
    + `Rund ${g.anteilLangzeit} % der Arbeitslosen sind langzeitarbeitslos.`,
  ];
  if (bf) {
    teile.push(bf.engpassTH
      ? `Die Maßnahme qualifiziert für das Berufsfeld „${bf.name}“. Laut Fachkräfteengpassanalyse der Bundesagentur für Arbeit bestehen in Thüringen in diesem Bereich Fachkräfteengpässe (Berichtsjahr ${REGION.thueringenEngpass.berichtsjahr}: Engpässe in insgesamt ${REGION.thueringenEngpass.berufsgruppen} Berufsgruppen).`
      : `Die Maßnahme qualifiziert für das Berufsfeld „${bf.name}“, das für die Wirtschaftsstruktur Nordthüringens von Bedeutung ist.`);
  }
  if (skillNamen.length) {
    teile.push(`Im Mittelpunkt stehen die Zukunftskompetenzen ${skillNamen.join(", ")} (Future-Skills-Framework des Stifterverbands). `
      + (m.zielgruppe === "kmu"
        ? "Sie unterstützen Beschäftigte kleiner und mittlerer Unternehmen dabei, den digitalen und ökologischen Strukturwandel mitzugestalten, und sichern so Beschäftigung in der Region."
        : "Sie erhöhen die Beschäftigungsfähigkeit der Teilnehmenden nachhaltig und verbessern ihre Chancen auf eine dauerhafte Eingliederung in den Arbeitsmarkt."));
  }
  teile.push(`(Quellen: Arbeitsmarktzahlen ${REGION.stand}, Agentur für Arbeit; Engpassanalyse Thüringen ${REGION.thueringenEngpass.berichtsjahr}, BA.)`);
  return teile.join("\n\n");
}
