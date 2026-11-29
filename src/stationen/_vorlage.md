---
# Vorlage für eine neue Station. Kopieren, nach dem Muster JJJJ-name.md benennen, ausfüllen.
# Der Dateiname ohne Jahr wird zur Adresse der Station: 2024-beispiel.md → #beispiel
# Englisch: gleichnamige Datei in src/en/stationen/ anlegen, nur mit den Textfeldern (learning, role, teaser, hook, facts, tags, links,
# bei Bedarf title, place, short) und dem Fließtext. Daten, Zone, Icon und Bewertung kommen immer aus dieser Datei hier.
learning: Was ich hier gelernt habe   # Headline im Verlauf; fehlt sie, steht dort der Arbeitgeber
title: Firma oder Projekt      # Pflicht, erscheint klein unter der Headline
place: Ort                     # optional
role: Rolle                    # Pflicht
start: "2024-01"               # JJJJ-MM oder JJJJ, immer in Anführungszeichen
end: "2025-06"                 # weglassen, solange die Station läuft
zone: system                   # gestaltung, code oder system (Farbband im Zeitstrahl)
bereich: arbeit                # arbeit (Standard, kann entfallen) oder ich (eigene Projekte, rot)
art: beruf                     # optional, nur für den Lebenslauf: beruf (Standard), ausbildung oder projekt (Standard bei Bereich ich)
icon: layers                   # Name eines Icons von lucide.dev/icons
short: Kurzname                # optional, für das Streckenband in der Detailansicht
teaser: Ein Satz als Einstieg in der Detailansicht.
hook: Ein knackiger Satz, der neugierig macht   # optional, erscheint auf der Station und als Vorschau der nächsten; fehlt er, gilt der teaser
facts:                         # optional, Belege als Liste
  - Erster Beleg
tags: [Thema, Noch ein Thema]  # optional
bewertung:                     # optional, was du mitgenommen hast, Werte 0 bis 5, Dimensionen siehe src/_data/skala.yml
  resilienz: 4
  handwerk: 4
links:                         # optional
  - text: Projekt ansehen
    url: https://example.org
---
Fließtext in Markdown. Mit ## Zwischenüberschrift lassen sich Abschnitte gliedern.

<!-- HTML-Kommentare erscheinen nicht auf der Seite. -->
