// Rechenlogik für die AZAV-Maßnahmezulassung: Stunden, Kalkulation, Maßnahmenliste, Prüfung.
import { KRITERIEN, VERTRAGSPUNKTE, ZIELE_45, RECHTSGRUNDLAGEN, modulAZAV } from "./data/azav.js";
import { marktPassung } from "./matching.js";
import { bdks45, BDKS_45 } from "./data/funding.js";

const n = (v) => Number(v) || 0;
export const eur = (v) => n(v).toLocaleString("de-DE", { style: "currency", currency: "EUR" });

export function module(m) { return (m.module ?? []).map(modulAZAV); }

export function stunden(m) {
  const mods = module(m);
  const gruppe = mods.reduce((s, x) => s + n(x.stunden), 0);
  const einzel = mods.reduce((s, x) => s + n(x.einzel), 0);
  const betrieb = mods.reduce((s, x) => s + n(x.betrieb), 0);
  const wochen = mods.reduce((s, x) => s + n(x.wochen), 0);
  return { gruppe, einzel, betrieb, intern: gruppe + einzel, gesamt: gruppe + einzel + betrieb, wochen };
}

export function dauerKategorie(wochen) {
  if (wochen <= 4) return "bis einschließlich 4 Wochen";
  if (wochen <= 26) return "über 4 Wochen bis einschließlich 6 Monate";
  return "über 6 Monate";
}

// Kalkulation je Modul nach einem üblichen Kostenplan-Schema:
// Gruppe: Personal (€/h × Std.) + Sachkosten je Woche (Räume, IT, BG) + Material je TN → / TN-Zahl
// Einzel: Personal (€/h × Std.) je TN. Zuschläge: Verwaltung % und Risiko/Gewinn % auf die Zwischensumme.
export function kalkulation(m) {
  const k = m.azav.kalk;
  const tn = Math.max(1, n(m.azav.tnZahl));
  const zuschlag = 1 + (n(k.verwaltung) + n(k.risiko)) / 100;
  const zeilen = module(m).map((x, i) => {
    const gruppeBasis = n(x.stunden) > 0
      ? (n(k.persGruppe) * n(x.stunden) + (n(k.raumWoche) + n(k.itWoche) + n(k.bgWoche)) * n(x.wochen) + n(k.materialTN) * tn) / tn
      : 0;
    const einzelBasis = n(k.persEinzel) * n(x.einzel);
    const gruppeTN = gruppeBasis * zuschlag;
    const einzelTN = einzelBasis * zuschlag;
    return {
      nr: i + 1, titel: x.titel, wochen: n(x.wochen),
      gruppeStd: n(x.stunden), einzelStd: n(x.einzel), betriebStd: n(x.betrieb),
      gruppeTN, einzelTN, summeTN: gruppeTN + einzelTN,
      gruppeStdSatz: n(x.stunden) ? gruppeTN / n(x.stunden) : 0,
      einzelStdSatz: n(x.einzel) ? einzelTN / n(x.einzel) : 0,
    };
  });
  const proTN = zeilen.reduce((s, z) => s + z.summeTN, 0);
  const h = stunden(m);
  return { zeilen, proTN, gesamt: proTN * tn, stdSatz: h.intern ? proTN / h.intern : 0, tn, zuschlag };
}

// Maßnahmenliste: je Modul eine Zeile für Gruppen- und eine für Einzelanteil
export function massnahmenliste(m) {
  const a = m.azav;
  const kalk = kalkulation(m);
  const rows = [];
  module(m).forEach((x, i) => {
    const z = kalk.zeilen[i];
    const ziel = a.rechtsgrundlage === "45"
      ? (ZIELE_45.find((g) => g.id === (x.ziel45 || a.ziel45))?.text ?? "")
      : `${RECHTSGRUNDLAGEN[a.rechtsgrundlage].kurz} – ${a.bildungsziel || "Bildungsziel"}${a.dkz ? ` (DKZ ${a.dkz})` : ""}`;
    const zielId = x.ziel45 || a.ziel45;
    const basis = { ziel, zielId, standort: a.standorte.map((s) => s.adresse).filter(Boolean).join("; "), dauer: dauerKategorie(n(x.wochen)) };
    if (n(x.stunden) > 0) rows.push({ ...basis, nr: `${i + 1}.1`, bez: `${m.titel} – ${x.titel} (Gruppe)`, art: "Gruppenmaßnahme im Klassenverband",
      std: n(x.stunden), betrieb: 0, kostenTN: z.gruppeTN, stdSatz: z.gruppeStdSatz, tn: kalk.tn,
      bdks: a.rechtsgrundlage === "45" ? bdks45(zielId, "gruppe") : n(a.kalk.bdks) || null });
    if (n(x.einzel) > 0 || n(x.betrieb) > 0) rows.push({ ...basis, nr: `${i + 1}.${n(x.stunden) > 0 ? 2 : 1}`, bez: `${m.titel} – ${x.titel} (Einzel)`, art: "Einzelmaßnahme",
      std: n(x.einzel) + n(x.betrieb), betrieb: n(x.betrieb), kostenTN: z.einzelTN, stdSatz: z.einzelStdSatz, tn: n(x.betrieb) > 0 ? 1 : kalk.tn,
      bdks: a.rechtsgrundlage === "45" ? bdks45(zielId, "einzel") : n(a.kalk.bdks) || null });
  });
  return rows;
}

// ---------- Prüfung nach Kriterien 2.1–2.12 ----------
const filled = (s) => typeof s === "string" && s.trim().length >= 20;

export function pruefung(m) {
  const a = m.azav;
  const mods = module(m);
  const h = stunden(m);
  const kalk = kalkulation(m);
  const p = marktPassung(m);
  const res = {};
  const set = (nr, status, hinweise) => (res[nr] = { status, hinweise });

  // 2.1
  {
    const h1 = [];
    if (!m.titel?.trim()) h1.push("Titel fehlt.");
    if (!filled(a.zielgruppe)) h1.push("Zielgruppe ausführlicher beschreiben.");
    if (a.zugang.length < 2) h1.push("Mindestens zwei Zugangsvoraussetzungen nennen.");
    if (!mods.length) h1.push("Keine Module angelegt.");
    mods.forEach((x, i) => {
      if (!x.inhalte.length) h1.push(`Modul ${i + 1}: Inhalte mit Stunden fehlen.`);
      else {
        const soll = n(x.stunden) > 0 ? n(x.stunden) : n(x.einzel);
        const ist = x.inhalte.reduce((s, c) => s + n(c.h), 0);
        if (soll !== ist) h1.push(`Modul ${i + 1}: Inhalte ergeben ${ist} Std., Modul hat ${soll} Std.`);
      }
      if (!x.lernziele?.length) h1.push(`Modul ${i + 1}: Lernziele fehlen.`);
    });
    set("2.1", h1.length ? "offen" : "ok", h1);
  }
  // 2.2
  {
    const h2 = [];
    if (a.methoden.length < 3) h2.push("Mindestens drei Methoden auswählen.");
    if (!filled(a.methodik)) h2.push("Methodisch-didaktisches Konzept beschreiben.");
    if (!filled(a.technik)) h2.push("Lernmittel und Technik beschreiben.");
    set("2.2", h2.length ? "offen" : "ok", h2);
  }
  // 2.3
  {
    const h3 = [];
    if (!filled(a.eignung)) h3.push("Eignungsfeststellung beschreiben.");
    if (!filled(a.beratung)) h3.push("Beratung vor Beginn beschreiben.");
    if (!filled(a.lernerfolg)) h3.push("Lernerfolgskontrollen beschreiben.");
    if (!filled(a.vertretung)) h3.push("Vertretungsregelung beschreiben.");
    set("2.3", h3.length ? "offen" : "ok", h3);
  }
  // 2.4
  {
    const h4 = [];
    if (!m.berufsfeld) h4.push("Berufsfeld wählen (Designer, Schritt 1).");
    if (a.kooperation.length < 2) h4.push("Mindestens zwei Kooperationspartner (Typen) benennen.");
    if (p.score < 50) h4.push(`Arbeitsmarkt-Passung nur ${p.score}/100 – Begründung stärken.`);
    set("2.4", h4.length ? (p.score < 50 ? "hinweis" : "offen") : "ok", h4);
  }
  // 2.5
  {
    const fehlend = VERTRAGSPUNKTE.filter((v) => v.pflicht && !a.vertrag.includes(v.id)).map((v) => v.text);
    const h5 = fehlend.map((f) => `Vertrag: ${f}`);
    if (h.betrieb > 0 && !a.praktikumsvertrag) h5.push("Dreiseitiger Praktikumsvertrag (TN, Betrieb, Träger) erforderlich.");
    set("2.5", h5.length ? "offen" : "ok", h5);
  }
  // 2.6
  {
    const h6 = [];
    if (!a.personal.length || a.personal.some((x) => !x.qualifikation?.trim())) h6.push("Personal mit Qualifikation angeben.");
    if (!a.standorte.some((s) => s.adresse?.trim() && s.raeume?.trim())) h6.push("Standort mit Raumbeschreibung angeben.");
    set("2.6", h6.length ? "offen" : "ok", h6);
  }
  // 2.7
  set("2.7", a.zustaendigeStelle === "fehlt" ? "offen" : "ok",
    a.zustaendigeStelle === "fehlt" ? ["Bestätigung der zuständigen Stelle (z. B. Kammer) einholen."] : []);
  // 2.8
  set("2.8", a.zertifikat.length >= 3 ? "ok" : "offen", a.zertifikat.length >= 3 ? [] : ["Zertifikatsinhalte festlegen (mind. Ziel, Dauer, Inhalte)."]);
  // 2.9
  {
    const h9 = [];
    if (!kalk.proTN) h9.push("Kalkulation unvollständig.");
    let status = h9.length ? "offen" : "ok";
    if (a.rechtsgrundlage === "45") {
      const ueber = massnahmenliste(m).filter((r) => r.bdks && r.stdSatz > r.bdks);
      ueber.forEach((r) => h9.push(`${r.nr} ${r.art}: ${eur(r.stdSatz)}/Std. über B-DKS ${eur(r.bdks)} (Stand ${BDKS_45.stand}).`));
      if (ueber.length) status = filled(a.kalk.begruendung) ? "hinweis" : "offen";
      if (ueber.length && !filled(a.kalk.begruendung)) h9.push("Überschreitung begründen oder Kalkulation anpassen.");
      if (massnahmenliste(m).some((r) => r.bdks == null)) h9.push("Für einzelne Zeilen (z. B. Nr. 3) ist kein B-DKS veröffentlicht – Kostensatz gesondert begründen.");
    } else {
      if (!n(a.kalk.bdks)) { h9.push("Aktuellen B-DKS für das Bildungsziel eintragen (BA-Tabelle 2026, gültig ab 01.07.2026)."); status = "offen"; }
      else if (kalk.stdSatz > n(a.kalk.bdks) && !filled(a.kalk.begruendung)) { h9.push(`Kostensatz ${eur(kalk.stdSatz)}/Std. liegt über B-DKS ${eur(a.kalk.bdks)} – Begründung erforderlich.`); status = "offen"; }
    }
    set("2.9", status, h9);
  }
  // 2.10
  {
    const h10 = [];
    if (mods.some((x) => !n(x.wochen))) h10.push("Für jedes Modul die Dauer in Wochen angeben.");
    if (a.rechtsgrundlage === "82" && h.gesamt <= 120) h10.push(`§ 82: Umfang muss über 120 Stunden liegen (aktuell ${h.gesamt}).`);
    set("2.10", h10.length ? "offen" : "ok", h10);
  }
  // 2.11
  {
    const h11 = [];
    let status = "ok";
    mods.forEach((x, i) => {
      const max = a.langzeit ? 12 : 6;
      if (n(x.betrieb) > 0 && a.rechtsgrundlage === "45" && n(x.wochen) > max) {
        h11.push(`Modul ${i + 1}: Maßnahmeteil bei einem Arbeitgeber ${n(x.wochen)} Wochen – zulässig sind ${max} Wochen (§ 45 Abs. 2${a.langzeit ? " i. V. m. Abs. 8" : ""} SGB III).`);
        status = "offen";
      }
    });
    if (h.betrieb > 0 && !a.praktikumsvertrag) { h11.push("Praxisphase ohne Praktikumsvertrag."); status = "offen"; }
    set("2.11", status, h11);
  }
  // 2.12
  set("2.12", a.erklaerung ? "ok" : "offen", a.erklaerung ? [] : ["Erklärung zu den Empfehlungen des Beirats abgeben."]);

  const liste = KRITERIEN.map((k) => ({ ...k, ...res[k.nr] }));
  const ok = liste.filter((k) => k.status === "ok").length;
  return { liste, ok, gesamt: liste.length, bereit: liste.every((k) => k.status !== "offen") };
}
