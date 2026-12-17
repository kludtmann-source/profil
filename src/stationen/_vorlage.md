---
# Vorlage für eine neue Station. Kopieren, nach dem Muster JJJJ-name.md benennen, ausfüllen.
# Der Dateiname ohne Jahr wird zur Adresse der Station: 2027-beispiel.md → #beispiel
# Redaktionsregel gegen Redundanz:
# - Front Matter = Scann-Karte (learning, title, place, role, kategorie, hook, maximal 3 tags) + CV-Kurztext (teaser)
# - Markdown-Text darunter = Detail-Dialog (Kontext-Absatz + Architektur / Umsetzung / Ergebnis; keine Wiederholung der Karte)
# Englisch: gleichnamige Datei in src/en/stationen/ anlegen, nur mit den Textfeldern (learning, role, kategorie, teaser, hook, tags, links,
# bei Bedarf title, place, short) und dem Fließtext. Daten, Tier, Zone, Icon und Bewertung kommen immer aus dieser Datei hier.
tier: 1                        # 1 = Fokus & Beweis (großzügig), 2 = Fundamente (kompakt), 3 = Herkunft (Kompaktliste)
learning: Was ich hier gelernt habe   # Headline auf der Karte
title: Firma oder Projekt      # Pflicht
place: Ort                     # optional
role: Rolle                    # Pflicht
kategorie: Einordnung          # optional, überschreibt die Zone auf der Karte (z. B. "Konzern-Skalierung & Agentic SDLC")
start: "2024-01"               # JJJJ-MM oder JJJJ, immer in Anführungszeichen
end: "2025-06"                 # weglassen, solange die Station läuft
zone: system                   # gestaltung, code oder system (Farbband im Zeitstrahl)
bereich: arbeit                # arbeit (Standard, petrol) oder ich (eigene Projekte, rot)
art: beruf                     # optional, für Kurzprofil/PDF: beruf (Standard), ausbildung oder projekt (Standard bei Bereich ich)
icon: layers                   # optional (wird auf Tier-1-Karten gezeigt), Name von lucide.dev/icons
short: Kurzname                # optional, für das Streckenband im Dialog und für Tier-3-Zeilen
teaser: Ein kompakter Satz für die Tabellen in Kurzprofil, PDF-Lebenslauf, JSON-LD und llms.txt.
hook: Ein klarer Leitsatz (das Prinzip oder die Erkenntnis) auf der Karte.
tags:                          # maximal 3 komprimierte Tags/Facts auf der Karte
  - Erster Tag
  - Zweiter Tag
  - Dritter Tag
bewertung:                     # optional, Werte 0 bis 5, Dimensionen siehe src/_data/skala.yml
  resilienz: 4
  handwerk: 4
links:                         # optional, erscheinen im Detail-Dialog
  - text: Projekt ansehen
    url: https://example.org
---
Kurzer Kontext-Absatz zum Problem und Rahmen (erscheint ausschließlich im Detail-Dialog, ohne Sätze der Karte zu wiederholen).

## Architektur & Ergebnis

- **Erster Schwerpunkt:** Harte Fakten, Zahlen und Trade-offs.
- **Zweiter Schwerpunkt:** Umsetzung und nachweisbares Ergebnis.
