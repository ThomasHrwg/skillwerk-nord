// Angaben zu Herausgeber und Rechtlichem.
// Für eine öffentliche Webseite (GitHub Pages) Impressum vollständig ausfüllen:
// Name, ladungsfähige Anschrift, Kontakt (§ 5 DDG). Leere Felder werden nicht angezeigt.

export const HERAUSGEBER = {
  name: "Thomas Herwig",
  anschrift: "",     // Straße Nr., PLZ Ort – für die öffentliche Webseite erforderlich
  email: "",         // Kontakt-E-Mail – für die öffentliche Webseite erforderlich
  telefon: "",       // optional
  verantwortlich: "", // optional: inhaltlich Verantwortliche/r, falls abweichend
};

export const VERSION = { nummer: "1.0", stand: "Dezember 2026" };

export const impressumVollstaendig = () => !!(HERAUSGEBER.name && HERAUSGEBER.anschrift && HERAUSGEBER.email);
