# SkillWerk Nord – Future-Skills-Weiterbildungsplaner

Planungstool für Bildungsträger (AZAV), um Weiterbildungen zu entwickeln, die Future Skills fördern –
für Arbeitsuchende (Bildungsgutschein, § 81 SGB III) und Beschäftigte in KMU (§ 82 SGB III),
abgestimmt auf den Arbeitsmarkt Nordthüringen.

**Nutzungsbedingungen:** siehe [NUTZUNGSBEDINGUNGEN.md](NUTZUNGSBEDINGUNGEN.md) – Nutzung für interne Zwecke, Weitergabe und öffentliche Bereitstellung nur mit Zustimmung des Herausgebers.
**Anleitung:** [docs/SkillWerk-Nord_Bedienungsanleitung.pdf](docs/SkillWerk-Nord_Bedienungsanleitung.pdf)

## Starten über das Dock (empfohlen)

1. Den ganzen Ordner an seinem dauerhaften Platz lassen. `SkillWerk Nord.app` muss im selben Ordner wie `serve.py` liegen.
2. `SkillWerk Nord.app` im Finder mit der Maus ins Dock ziehen (links vom Papierkorb-Trenner).
3. Klick auf das Symbol: Der lokale Server startet bei Bedarf und SkillWerk Nord öffnet sich im Standardbrowser unter http://localhost:8080.

Hinweise:
- Der Server läuft danach im Hintergrund weiter (sehr geringer Ressourcenbedarf). Beenden: Mac neu starten oder im Terminal `pkill -f serve.py`.
- Die Daten liegen im Browser (localStorage) – getrennt je Browser. Unter „Meine Maßnahmen“ → „Daten sichern (.json)“ regelmäßig sichern; mit „Sicherung laden“ in einen anderen Browser übernehmen.
- Wird der Ordner verschoben, das alte Dock-Symbol entfernen und die App neu ins Dock ziehen.
- Fehlerprotokoll: `/tmp/skillwerk-nord.log`. Quelltext des Startprogramms: `launcher/SkillWerkNord.applescript`.

### Alternative: als Web-App aus dem Browser ins Dock
In Safari bei geöffnetem SkillWerk Nord: Ablage → „Zum Dock hinzufügen …“ (in Chrome: Menü → „Streamen, speichern und teilen“ → „Seite als App installieren“).
Das SkillWerk-Logo wird dabei automatisch übernommen. Voraussetzung: Der Server läuft (z. B. einmal über `SkillWerk Nord.app` gestartet).

## Starten von Hand

```bash
python3 serve.py
```

Dann im Browser http://localhost:8080 öffnen. Keine Installation nötig; Daten liegen im localStorage des Browsers.

## Struktur

- `js/data/futureSkills.js` – 21 Future Skills (Stifterverband 2021)
- `js/data/region.js` – Arbeitsmarktdaten Nordthüringen mit Quellen (Stand Nov. 2026; monatlich aktualisieren)
- `js/matching.js` – Arbeitsmarkt-Abgleich (Punktelogik) und regionale Bedarfsbegründung
- `js/data/funding.js` – Förderlogik § 81 / § 82 SGB III (Arbeitsstand, prüfen)
- `js/data/azav.js` – AZAV-Struktur: Rechtsgrundlagen, Prüfkriterien 2.1–2.12, Textbausteine, anonymisierte Beispielmaßnahme
- `js/azav-logic.js` – Stunden, Kalkulation, Maßnahmenliste, Prüfung
- `js/views/azav.js` – AZAV-Assistent (12 Schritte); `js/views/antrag.js` – druckbares Antragspaket
- `js/docx.js` – Word-Export (.docx) ohne Zusatzbibliotheken
- `js/views/foerderung.js` – Förder-Check (§ 82 Rechner, § 81, § 45 mit B-DKS 2026)
- `js/store.js` – Datenmodell, Speicherung, Sicherung (JSON)
- `js/views/` – Seiten

Hinweis: Unabhängiges Werkzeug, kein Angebot der Bundesagentur für Arbeit.
