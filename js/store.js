// Datenhaltung.
// Lokal (serve.py): im Browser (localStorage).
// Auf claude.ai: zusätzlich im privaten Kontospeicher (db) der angemeldeten Person –
// eine Datei je Maßnahme unter data/users/<id>/<massnahmen-id>. Nur diese Person sieht ihre Daten.
//
// Datenmodell einer Maßnahme:
// { id, titel, zielgruppe: "arbeitsuchend"|"kmu", berufsfeld, skills: [skillId],
//   module: [{ titel, stunden, einzel, betrieb, wochen, skills, lernziele, inhalte }],
//   format, status, azav: {...}, erstellt, geaendert }

const KEY = "skillwerk.massnahmen.v1";
let cache = null;        // Liste im Speicher (neueste zuerst)
let konto = null;        // { db, uid } wenn Kontospeicher verbunden
const offen = new Map(); // id -> Maßnahme (null = löschen), noch nicht geschrieben
let timer = null;
let schreibt = false;
const hoerer = new Set();

const sortiere = (l) => l.sort((a, b) => String(b.erstellt ?? "").localeCompare(String(a.erstellt ?? "")));
const kopie = (x) => JSON.parse(JSON.stringify(x));

function lokalLesen() {
  try { return JSON.parse(localStorage.getItem(KEY)) ?? []; } catch { return []; }
}
function lokalSchreiben() {
  try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* Speicher nicht verfügbar */ }
}
function liste() { if (!cache) cache = lokalLesen(); return cache; }

// ---------- Kontospeicher ----------
const doc = (id) => konto.db.collection("data/users/" + konto.uid).doc(id);

function vormerken(id, wert) {
  if (!konto) return;
  offen.set(id, wert);
  clearTimeout(timer);
  timer = setTimeout(abarbeiten, 800); // Tippen bündeln: höchstens ein Schreibvorgang je Pause
}
async function abarbeiten() {
  if (schreibt || !konto) return;
  schreibt = true;
  try {
    while (offen.size) {
      const [id, wert] = offen.entries().next().value;
      offen.delete(id);
      try {
        if (wert === null) await doc(id).delete();
        else await doc(id).set(kopie(wert));
        melde({ status: "gesichert" });
      } catch (e) {
        melde({ status: "fehler", fehler: e });
      }
    }
  } finally { schreibt = false; }
}

// Beim Start auf claude.ai: Kontodaten laden und mit lokalen Daten zusammenführen (neuere Änderung gewinnt)
export async function verbindeKonto(k) {
  konto = k;
  const snap = await Promise.race([
    konto.db.collection("data/users/" + konto.uid).get(),
    new Promise((_, rej) => setTimeout(() => rej(new Error("Zeitüberschreitung")), 10000)),
  ]);
  const fern = snap.docs.map((d) => ({ ...d.data() }));
  const lokal = liste();
  const zusammen = new Map(fern.map((m) => [m.id, m]));
  for (const m of lokal) {
    const f = zusammen.get(m.id);
    if (!f || String(m.geaendert ?? "") > String(f.geaendert ?? "")) {
      zusammen.set(m.id, m);
      vormerken(m.id, m); // lokal Neueres ins Konto übernehmen
    }
  }
  cache = sortiere([...zusammen.values()]);
  lokalSchreiben();
  melde({ status: "verbunden", anzahl: cache.length });
  return cache.length;
}
export const kontoVerbunden = () => !!konto;
export function beiStatus(fn) { hoerer.add(fn); return () => hoerer.delete(fn); }
function melde(s) { hoerer.forEach((fn) => fn(s)); }

// ---------- Öffentliche Schnittstelle (synchron wie bisher) ----------
export function loadAll() { return kopie(liste()); }

export function upsert(m) {
  const list = liste();
  const now = new Date().toISOString();
  const id = m.id ?? crypto.randomUUID();
  const i = list.findIndex((x) => x.id === id);
  const neu = i >= 0 ? { ...kopie(m), id, geaendert: now } : { ...kopie(m), id, erstellt: now, geaendert: now };
  if (i >= 0) list[i] = neu; else list.unshift(neu);
  lokalSchreiben();
  vormerken(id, neu);
  return id;
}

export const loadOne = (id) => loadAll().find((m) => m.id === id);

export function remove(id) {
  cache = liste().filter((m) => m.id !== id);
  lokalSchreiben();
  vormerken(id, null);
}

export const totalHours = (m) => (m.module ?? []).reduce((s, x) =>
  s + (Number(x.stunden) || 0) + (Number(x.einzel) || 0) + (Number(x.betrieb) || 0), 0);

export function seedExample() {
  upsert({
    titel: "Digitale Fertigung 4.0 für Produktionsbeschäftigte",
    zielgruppe: "kmu",
    berufsfeld: "metall",
    skills: ["robotics", "data-ai", "problem", "change"],
    format: "blended",
    status: "entwurf",
    module: [
      { titel: "Grundlagen vernetzter Produktion", stunden: 40, skills: ["robotics", "literacy"],
        lernziele: ["Komponenten einer vernetzten Fertigung benennen", "Sensordaten an der Maschine ablesen"] },
      { titel: "Qualitätsdaten auswerten", stunden: 48, skills: ["data-ai", "problem"],
        lernziele: ["Prozessdaten mit Tabellen und Dashboards auswerten", "Abweichungen systematisch analysieren"] },
      { titel: "Veränderung im Team gestalten", stunden: 40, skills: ["change", "dialogue"],
        lernziele: ["Digitalisierungsschritte im eigenen Bereich mitplanen"] },
    ],
  });
}

// Sicherung: alle Maßnahmen als JSON exportieren bzw. importieren (gleiche IDs werden überschrieben)
export function exportJSON() {
  return JSON.stringify({ app: "SkillWerk Nord", version: 1, exportiert: new Date().toISOString(), massnahmen: loadAll() }, null, 2);
}
export function importJSON(text) {
  const data = JSON.parse(text);
  const neu = Array.isArray(data) ? data : data.massnahmen;
  if (!Array.isArray(neu)) throw new Error("Keine Maßnahmen in der Datei gefunden.");
  const list = liste();
  let n = 0;
  for (const m of neu) {
    if (!m || typeof m !== "object" || typeof m.id !== "string" || !m.id) continue;
    const i = list.findIndex((x) => x.id === m.id);
    if (i >= 0) list[i] = kopie(m); else list.push(kopie(m));
    vormerken(m.id, m); n++;
  }
  sortiere(list);
  lokalSchreiben();
  return n;
}
