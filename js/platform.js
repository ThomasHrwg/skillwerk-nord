// Erkennt, ob SkillWerk Nord lokal (serve.py) oder als Link auf claude.ai läuft,
// und stellt dafür Dateispeichern und Kontospeicher bereit.
import { toast } from "./ui.js";

export const aufClaude = typeof window.claude?.use === "function";

let dlPromise = null;
function downloads() {
  if (!aufClaude) return Promise.resolve(null);
  dlPromise ??= window.claude.use("downloads").catch(() => null);
  return dlPromise;
}
// früh anfordern, damit der Klick später nicht warten muss
if (aufClaude) downloads();

// Datei an den Nutzer übergeben (lokal: Browser-Download, claude.ai: downloads-Fähigkeit)
export async function dateiSpeichern(blob, filename) {
  if (!aufClaude) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    return true;
  }
  const dl = await downloads();
  if (!dl) { toast("Herunterladen ist in dieser Ansicht nicht möglich."); return false; }
  try {
    const r = await dl.save({ filename, data: blob });
    if (r?.status === "saved") toast(`„${filename}“ wurde gespeichert.`);
    return true;
  } catch (e) {
    const msg = {
      declined: null,
      rate_limited: "Bitte einen Moment warten und erneut versuchen.",
      host_unavailable: "Diese App kann keine Dateien speichern – bitte im Browser oder am Computer öffnen.",
    }[e?.code];
    if (msg !== null) toast(msg || "Die Datei konnte nicht gespeichert werden.");
    return false;
  }
}

// Kontospeicher (db, privat je Person) – liefert { db, uid } oder null
export async function kontoSpeicher() {
  if (!aufClaude) return null;
  try {
    const [db, user] = await Promise.all([window.claude.use("db"), window.claude.use("user")]);
    if (!db || !user) return null;
    const uid = await user.id();
    return uid ? { db, uid } : null;
  } catch { return null; }
}

// Druckfunktion ist auf claude.ai gesperrt
export const druckenMoeglich = !aufClaude;
