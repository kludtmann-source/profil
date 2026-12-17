# Profilseite Knut Ludtmann

Statische Profilseite mit [Eleventy 3](https://www.11ty.dev/) – bewusst ohne Scroll-Animationen, ohne `scroll-snap` und ohne Animations-Bibliothek. Die Inhalte liegen als Markdown und YAML im Repo, der Build macht daraus eine statische Seite (Deutsch und Englisch) plus Lebenslauf-PDF und strukturierte Dateien für KI-Agenten. Schriften werden selbst gehostet, es gibt kein Tracking und keine Requests an Dritte.

## Lokal starten

Voraussetzung: Node.js 20 oder neuer.

```sh
npm install
npm start
```

Die Seite läuft unter http://localhost:8080 und lädt bei jeder Änderung neu (ohne Lebenslauf-PDF, das entsteht erst im Build). `npm run build` schreibt die fertige Seite samt PDF nach `_site/`.

## Inhalte bearbeiten

| Was | Wo |
|---|---|
| Stationen im Zeitstrahl | `src/stationen/*.md`, eine Datei pro Station |
| Zitat unter der Headline (`quote`), Rolle, Wohnort, Kontakt, Links | `src/_data/site.yml` |
| Spec im Footer | `src/_data/spec.yml` |
| Kurzprofil (Text, Schwerpunkte) | `lead` und `knowsAbout` in `src/_data/site.yml`, Tabellen aus den Stationen |
| Lebenslauf als PDF | `src/lebenslauf.njk`, `src/assets/css/cv.css`, `scripts/cv.mjs` |
| Gestaltung und Interaktion | `src/assets/css/site.css`, `src/assets/js/site.js` |
| Claim „Vom Pixel zum Prinzip.“ | `src/_data/ui.yml`, `src/_includes/profil.njk` |

### Neue Station anlegen

1. `src/stationen/_vorlage.md` kopieren und nach dem Muster `JJJJ-name.md` benennen, zum Beispiel `2027-neue-firma.md`.
2. Front Matter ausfüllen. Die Reihenfolge ergibt sich aus `start`, die neueste Station steht oben, die Adresse der Station aus dem Dateinamen ohne Jahr (`#neue-firma`).
3. Darunter Fließtext in Markdown. `##` erzeugt Zwischenüberschriften, HTML-Kommentare bleiben unsichtbar.

Zeitraum, Dauer und die Zahl der Halte rechnet der Build selbst aus. Eine laufende Station bekommt kein `end`.

| Feld | Pflicht | Bedeutung |
|---|---|---|
| `tier` | nein | `1` (Fokus & Beweis, großzügig), `2` (Fundamente, kompakt, Standard) oder `3` (Herkunft, Kompaktzeile) |
| `learning` | nein | Erkenntnis-Headline auf der Karte |
| `title` | ja | Firma, Hochschule oder Projekt |
| `place` | nein | Ort, erscheint hinter dem Titel |
| `role` | ja | Rolle oder Abschluss |
| `kategorie` | nein | Optionale Einordnung auf der Karte (überschreibt den Zonen-Namen) |
| `start`, `end` | mindestens eins | `"JJJJ-MM"` oder `"JJJJ"`, immer in Anführungszeichen |
| `zone` | ja | `gestaltung`, `code` oder `system`, steuert das Farbband |
| `bereich` | nein | `arbeit` (Standard, petrolfarben) oder `ich` (rot, für eigene Projekte) |
| `icon` | nein | Name eines Icons von [lucide.dev/icons](https://lucide.dev/icons) für Tier-1-Karten |
| `short` | nein | Kurzname im Streckenband der Detailansicht und auf Tier-3-Zeilen |
| `teaser` | ja | Kompakter Satz für Kurzprofil-Tabellen, PDF-Lebenslauf, JSON-LD und `llms.txt` |
| `hook` | ja | Ein Leitsatz für die Scann-Karte (nicht im Dialog wiederholen) |
| `tags` | nein | Maximal 3 komprimierte Tags/Facts auf der Karte |
| `bewertung` | nein | Was du aus der Station mitgenommen hast, je Dimension ein Wert von 0 bis 5 (siehe unten) |
| `links` | nein | Liste aus `text` und `url` im Detail-Dialog |

Icons: [Lucide](https://lucide.dev), ISC-Lizenz.

### Bewertung

Jede Station kann zeigen, was du daraus mitgenommen hast: pro Dimension ein einzelnes Icon, das sich von unten bis zu deinem Wert füllt (5 von 5 ganz, 3 von 5 knapp zur Hälfte), darüber der Titel „Mitgenommen“. Gemeint ist nicht, wie gut die Station war, sondern wie viel davon bei dir geblieben ist. Die Dimensionen (Resilienz mit Herz, Handwerk, Systemdenken, Haltung) und ihre Icons stehen in `src/_data/skala.yml`; die letzten drei sind ein Vorschlag von mir. Dort lassen sich weitere Dimensionen ergänzen, sie erscheinen dann in jeder Station, die einen Wert dafür hat. Der Wert steht zusätzlich als Text für Screenreader da („4 von 5“).

**Die Werte in den Stationen sind Platzhalter von mir.** Solange `vorlaeufig: true` in `skala.yml` steht, blenden die Seite (beide Sprachen) und `llms-full.txt` die Bewertung aus. Eigene Werte eintragen, dann `vorlaeufig` auf `false` setzen.

## Englische Fassung

Die Seite gibt es unter `/en/` auch auf Englisch, mit Lebenslauf (`Knut-Ludtmann-CV.pdf`), `llms.txt` und Vorschaubild. Was wo steht:

- `src/_data/ui.yml`: Texte der Oberfläche in beiden Sprachen (Navigation, Knöpfe, Tabellenköpfe).
- `src/_data/en.yml`: englische Fassung von `site.yml`, `skala.yml` und `spec.yml`. Was dort fehlt, kommt aus dem Deutschen.
- `src/en/stationen/`: je Station eine gleichnamige Datei mit den englischen Texten. Daten, Zone, Icon und Bewertung kommen immer aus der deutschen Datei.
- `src/_data/l10n.js` führt alles zusammen, `src/_includes/profil.njk` ist die Startseite für beide Sprachen.

Der Schalter oben wechselt die Sprache, daneben Hell und Dunkel (folgt ohne eigene Wahl dem System).

## Für KI-Agenten

Ziel: Ein Agent soll alles Wesentliche mit **einem** Abruf finden, ohne weitere Suche und ohne JavaScript. Dafür gibt es:

| Was | Wo | Inhalt |
|---|---|---|
| Startseite | `index.html` | Alle Fakten im ausgelieferten HTML: Stationen mit Text und Belegen, dazu der Abschnitt **Kurzprofil** mit Berufserfahrung, Ausbildung und Projekten als Tabellen (`<time datetime>` für die Zeiträume) |
| Strukturierte Daten | JSON-LD im Seitenkopf | schema.org `ProfilePage` und `Person`, Stationen als `OrganizationRole` mit `startDate` und `endDate`, Projekte als `CreativeWork` |
| `llms.txt` | Kurzfassung | Fakten auf einen Blick, Kurzprofil, Berufserfahrung als Tabelle, Ausbildung, Projekte, Links |
| `llms-full.txt` | Vollfassung | Häufige Fragen mit Antworten, dann alle Stationen mit Text, Belegen und Links |
| `Knut-Ludtmann-Lebenslauf.pdf` | Lebenslauf | Eine A4-Seite, getaggt (Überschriften, Tabellen, Sprache `de`) und mit Lesezeichen |
| `robots.txt`, `sitemap.xml` | Auffindbarkeit | Alles Öffentliche ist erlaubt, auch für KI-Crawler |

Alles stammt aus denselben Daten (`site.yml` und `src/stationen/`), es gibt nichts doppelt zu pflegen.

### Kurzprofil und Lebenslauf

- Der Abschnitt **Kurzprofil** steht nach den Stationen. Sein Text ist `lead` in `site.yml`, die Schwerpunkte sind `knowsAbout`.
- Welche Station in welche Tabelle kommt, steuert das Feld `art` in der Station: `beruf` (Standard), `ausbildung` oder `projekt` (Standard bei `bereich: ich`).
- Das PDF entsteht beim Build aus der Druckseite `src/lebenslauf.njk` (Gestaltung in `src/assets/css/cv.css`). `npm run build` ruft dafür `scripts/cv.mjs` auf, es erzeugt das deutsche und das englische PDF. Im selben Lauf entstehen aus `src/_includes/og.njk` die Vorschaubilder `assets/og.png` und `assets/og-en.png` (1200 × 630) für Link-Vorschauen auf LinkedIn, Slack und in Messengern. Das Skript braucht einen installierten Chrome (auf GitHub-Runnern ist einer da). Lokal ohne Chrome gibt es nur eine Warnung, in CI bricht der Build ab. Ein anderer Browser lässt sich mit `CHROME_PATH=/pfad/zu/chrome npm run build` angeben. Nur die Seite ohne PDF baut `npm run seite`.
- Die E-Mail-Adresse erscheint in PDF, `llms.txt` und JSON-LD erst, wenn die Zeile `hinweis` in `site.yml` gelöscht ist.
- Die Zeilen in den Tabellen sind die `role`, der `teaser` und der Titel der Stationen. Wer die Texte schärft, schärft damit auch den Lebenslauf.

## Veröffentlichen mit GitHub Pages

1. Repository auf GitHub anlegen und dieses Projekt auf `main` pushen.
2. In den Repository-Einstellungen unter **Pages** als Quelle **GitHub Actions** wählen. Der Workflow in `.github/workflows/deploy.yml` baut und veröffentlicht die Seite bei jedem Push.
3. Eigene Domain: unter **Pages → Custom domain** `www.knut-ludtmann.de` eintragen und bei IONOS die DNS-Einträge setzen:
   - `www` als CNAME auf `kludtmann-source.github.io`
   - die Domain ohne `www` als A-Records auf `185.199.108.153`, `185.199.109.153`, `185.199.110.153` und `185.199.111.153`
4. Sobald das Zertifikat ausgestellt ist, **Enforce HTTPS** aktivieren.

Kleine Änderungen gehen auch im Browser: Datei auf GitHub öffnen, Stift-Symbol, speichern. Der Workflow baut die Seite neu.

## Vor dem Livegang

- Echte E-Mail-Adresse in `site.yml` eintragen und die Zeile `hinweis` löschen. Danach erscheint sie auch im PDF, in `llms.txt` und in den strukturierten Daten.
- In den Stationen zweimaleins, LR, Convotis und GATES die Kommentare durch echte Inhalte ersetzen.
- „Mitgenommen“: Dimensionen in `skala.yml` prüfen, Platzhalterwerte in allen Stationen durch eigene ersetzen, danach `vorlaeufig: false` in `src/_data/skala.yml`.
- Impressum und Datenschutzerklärung ergänzen.
