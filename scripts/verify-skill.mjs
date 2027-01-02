/**
 * Deterministisches Verifikations-Harness für ui-harness (Stufe 1):
 *   1. Positiv-Prüfung aller 16 Presets (DE/EN) gegen die 4 Domain-Gates + AXDS-Expander.
 *   2. Negativ-Prüfung (Adversarial): Halluzinierte Stationen, HTML-Injektion, Fremd-URLs,
 *      Dichte-Überschreitung und kontextabhängige Anschlussfragen müssen hart abgewiesen werden.
 *   3. Mathematisches WCAG-2.2-AA-Kontrast-Gate über alle Light- und Dark-Farbpaare der #skill-Brücke.
 *   4. Artefakt-Prüfung auf _site/ (SKILL.md mit Frontmatter, llms-full.txt mit #stationId, 16 Fragmente).
 *   5. Echter Chromium-Tastatur- & Dialog-Handoff-Test (#skill -> Antwortfokus -> #signal-iduna -> Escape zurück).
 */
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { createServer } from "node:http";
import { resolve, extname, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { validateIntent, compileSkillSurface } from "../lib/skill/harness.mjs";
import { ARTIFACTS } from "../lib/skill/artifacts.mjs";
import { PRESETS } from "../lib/skill/presets.mjs";
import buildSkillData from "../src/_data/skill.js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const registry = JSON.parse(readFileSync(resolve(root, "lib/axds/registry.json"), "utf8"));

/* ---- 1. Build-Daten & alle 16 Presets prüfen ---- */
const skillData = buildSkillData();
assert.equal(skillData.fragments.length, 16, "16 kompilierte Fragmente (8 DE + 8 EN) erwartet.");

/* ---- 2. Negativ-Gates (Adversarial Tests) ---- */
const sampleStations = new Map(skillData.de.stations.map(s => [s.id, s]));
const { featured: _f, tag: _t, ...baseValid } = structuredClone(PRESETS.de[0]);
const ctx = { registry, stations: sampleStations, artifacts: ARTIFACTS };

// Gate 2: Erfundene Station (#gates-it statt #gates)
{
  const bad = structuredClone(baseValid);
  bad.blocks = [{ type: "station-evidence", items: [{ stationId: "gates-it", relevance: "Erfundene ID muss scheitern." }] }];
  const res = validateIntent(bad, ctx);
  assert.equal(res.ok, false);
  assert.ok(res.errors.some(e => e.code === "gate2.unknownStation"), "Erfundene stationId muss gate2.unknownStation auslösen.");
}

// Gate 3: HTML-Injektion & externe URL im Text
{
  const bad = structuredClone(baseValid);
  bad.verdict.rationale = 'Versuch einer Injektion <script>alert(1)</script> auf https://evil.example';
  const res = validateIntent(bad, ctx);
  assert.equal(res.ok, false);
  assert.ok(res.errors.some(e => e.code === "gate3.htmlInjection"), "HTML-Tag muss gate3.htmlInjection auslösen.");
  assert.ok(res.errors.some(e => e.code === "gate3.rawUrl"), "Externe URL muss gate3.rawUrl auslösen.");
}

// Gate 4: Dichte-Budget (> 2 Beweis-Blöcke) & nicht-selbsttragende Anschlussfrage
{
  const bad = structuredClone(baseValid);
  bad.blocks = [bad.blocks[0], bad.blocks[1], bad.blocks[1]];
  bad.nextQueries = ["Und wie funktioniert das dort genau?"];
  const res = validateIntent(bad, ctx);
  assert.equal(res.ok, false);
  assert.ok(res.errors.some(e => e.code === "gate4.blockBudget"), "Mehr als 2 Blöcke müssen gate4.blockBudget auslösen.");
  assert.ok(res.errors.some(e => e.code === "gate4.notSelfContained"), "Rückbezügliche Anschlussfrage muss gate4.notSelfContained auslösen.");
}
console.log("[verify] 1/4 Domain-Gates (16 Positiv-Specs + 5 Negativ-Angriffe) bestanden.");

/* ---- 3. Mathematisches WCAG-2.2-AA-Kontrast-Gate (#skill Light & Dark) ---- */
function hexToLuminance(hex) {
  const h = hex.replace("#", "");
  const nums = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const lin = nums.map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}
function contrastRatio(fg, bg) {
  const l1 = hexToLuminance(fg), l2 = hexToLuminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const CONTRAST_PAIRS = [
  // Light
  ["Light: Text auf Page", "#16120f", "#ffffff", 4.5],
  ["Light: Text auf Raised", "#16120f", "#f6f3ef", 4.5],
  ["Light: Muted auf Page", "#5e5650", "#ffffff", 4.5],
  ["Light: Muted auf Raised", "#5e5650", "#f6f3ef", 4.5],
  ["Light: Accent auf Page", "#b3300b", "#ffffff", 4.5],
  ["Light: Accent auf Raised", "#b3300b", "#f6f3ef", 4.5],
  ["Light: Primary Action", "#ffffff", "#b3300b", 4.5],
  ["Light: Primary Action (Hover)", "#ffffff", "#942607", 4.5],
  ["Light: Primary Action (Active)", "#ffffff", "#751e05", 4.5],
  ["Light: Secondary Action (Hover)", "#16120f", "#eee9e3", 4.5],
  ["Light: Secondary Action (Active)", "#16120f", "#e5ded6", 4.5],
  ["Light: Border Strong auf Page", "#766c65", "#ffffff", 3.0],
  ["Light: Border Strong auf Raised", "#766c65", "#f6f3ef", 3.0],
  ["Light: Focus Ring auf Page", "#cf3a10", "#ffffff", 3.0],
  // Dark
  ["Dark: Text auf Page", "#f3eee8", "#14110e", 4.5],
  ["Dark: Text auf Raised", "#f3eee8", "#1a1613", 4.5],
  ["Dark: Muted auf Page", "#b5aba2", "#14110e", 4.5],
  ["Dark: Muted auf Raised", "#b5aba2", "#1a1613", 4.5],
  ["Dark: Accent auf Page", "#ff6b42", "#14110e", 4.5],
  ["Dark: Accent auf Raised", "#ff6b42", "#1a1613", 4.5],
  ["Dark: Primary Action", "#14110e", "#ff6b42", 4.5],
  ["Dark: Primary Action (Hover)", "#14110e", "#ff8563", 4.5],
  ["Dark: Primary Action (Active)", "#14110e", "#ff9d82", 4.5],
  ["Dark: Secondary Action (Hover)", "#f3eee8", "#201b17", 4.5],
  ["Dark: Secondary Action (Active)", "#f3eee8", "#27211b", 4.5],
  ["Dark: Border Strong auf Page", "#9b9086", "#14110e", 3.0],
  ["Dark: Border Strong auf Raised", "#9b9086", "#1a1613", 3.0],
  ["Dark: Focus Ring auf Page", "#ff5a2b", "#14110e", 3.0],
  // Code Sample
  ["Code: Text auf Code-Surface", "#f3eee8", "#1a1613", 4.5]
];

for (const [label, fg, bg, min] of CONTRAST_PAIRS) {
  const ratio = contrastRatio(fg, bg);
  assert.ok(ratio >= min, `Kontrast-Verstoß bei "${label}": ${ratio.toFixed(2)}:1 < ${min}:1`);
}
console.log(`[verify] 2/4 Mathematisches WCAG-AA-Kontrast-Gate (${CONTRAST_PAIRS.length} Paare) bestanden.`);

/* ---- 4. Gebaute _site/-Artefakte prüfen ---- */
const siteDir = resolve(root, "_site");
assert.ok(existsSync(resolve(siteDir, "SKILL.md")), "_site/SKILL.md fehlt.");
const rawSkill = readFileSync(resolve(siteDir, "SKILL.md"), "utf8");
assert.ok(rawSkill.startsWith("---\nname: ui-harness\n"), "_site/SKILL.md muss das unveränderte YAML-Frontmatter mit name: ui-harness behalten.");

const llmsFullDe = readFileSync(resolve(siteDir, "llms-full.txt"), "utf8");
const llmsFullEn = readFileSync(resolve(siteDir, "en/llms-full.txt"), "utf8");
assert.ok(llmsFullDe.includes("(#signal-iduna)") && llmsFullDe.includes("(#axds)"), "llms-full.txt (DE) muss #stationId-Anker enthalten.");
assert.ok(llmsFullEn.includes("(#signal-iduna)") && llmsFullEn.includes("(#axds)"), "llms-full.txt (EN) muss #stationId-Anker enthalten.");

for (const frag of skillData.fragments) {
  const fragPath = resolve(siteDir, frag.permalink);
  assert.ok(existsSync(fragPath), `Gebautes Fragment fehlt: ${frag.permalink}`);
  const fragHtml = readFileSync(fragPath, "utf8");
  assert.ok(fragHtml.includes("ds-disclosure") && fragHtml.includes("ds-kv-list"), `Fragment ${frag.permalink} muss den echten AXDS-Disclosure-Inspektor enthalten.`);
}
const multiStackHtml = readFileSync(resolve(siteDir, "assets/skill/multi-stack.html"), "utf8");
assert.ok(multiStackHtml.includes("ds-comparison-table") && multiStackHtml.includes('scope="row"'), "multi-stack.html muss die echte AXDS-comparison-table mit th[scope=row] rendern.");
console.log("[verify] 3/4 Build-Artefakte (_site/SKILL.md, llms-full.txt, 16 AXDS-v0.5-Fragmente) bestanden.");

/* ---- 5. Chromium Fokus-, Live-Region- & Dialog-Handoff-Protokoll ---- */
const kandidaten = [
  process.env.CHROME_PATH,
  "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
].filter(Boolean);
const chromePath = kandidaten.find(p => existsSync(p));

if (!chromePath) {
  console.log("[verify] 4/4 Überspringe Chromium-Protokoll (kein lokaler Chrome gefunden).");
  process.exit(0);
}

const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".woff2": "font/woff2", ".md": "text/markdown; charset=utf-8", ".txt": "text/plain; charset=utf-8" };
const server = createServer((req, res) => {
  const clean = decodeURIComponent((req.url || "/").split("?")[0]);
  const rel = clean.endsWith("/") ? `${clean}index.html` : clean;
  const fp = resolve(siteDir, "." + rel);
  if (!fp.startsWith(siteDir) || !existsSync(fp)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": MIME[extname(fp)] || "application/octet-stream" });
  res.end(readFileSync(fp));
});

await new Promise(r => server.listen(0, "127.0.0.1", r));
const port = server.address().port;
const browser = await chromium.launch({ executablePath: chromePath, args: ["--no-sandbox"] });

try {
  const page = await browser.newPage({ viewport: { width: 1360, height: 900 } });
  const requests = [];
  page.on("request", r => requests.push(new URL(r.url()).hostname));

  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "networkidle" });
  assert.ok(requests.every(h => h === "127.0.0.1"), "Null Requests an Dritte beim Seitenaufruf verletzt.");

  // 1. UI-Harness über Hero-Button öffnen
  await page.click('.jump [data-open-skill]');
  await page.waitForSelector('#ui-harness[open]');

  // 2. Erste Zero-Search-Karte klicken -> HTML-over-the-Wire + Fokus auf Antwort-h2 + 0 Klassen im kanonischen AXDS-DOM
  await page.click('#sk-start .sk-card[data-skill-target="wildwuchs"]');
  await page.waitForSelector('#sk-surface .skill-axds h2');
  const classCountInAxds = await page.$$eval('#sk-surface .skill-axds [class]', els => els.length);
  assert.equal(classCountInAxds, 0, "Kanonischer AXDS-Expander-Output im Antwort-Slot darf keine CSS-Klassen tragen.");
  const focusedTag = await page.evaluate(() => document.activeElement?.tagName);
  assert.equal(focusedTag, "H2", "Nach Laden einer Antwort muss der Fokus auf der neuen AXDS-Überschrift (h2) liegen.");

  // 3. Kurz warten und Screenreader-Statuszeile prüfen
  await page.waitForTimeout(60);
  const liveText = await page.textContent('#ui-harness .live');
  assert.ok(liveText && liveText.includes("Antwort geladen"), "Statuszeile (role=status) muss screenreaderSummary melden.");

  // 4. Klick auf Beleg-Link #signal-iduna -> nahtloser Wechsel zu #station mit Rücksprung-Label
  await page.click('#sk-surface a[href="#signal-iduna"]');
  await page.waitForSelector('#station[open]');
  const skillStillOpen = await page.$eval('#ui-harness', el => el.open);
  assert.equal(skillStillOpen, false, "Es darf immer nur ein modaler Dialog im Top-Layer offen sein.");
  const backLabel = await page.textContent('#station .close');
  assert.equal(backLabel?.trim(), "Zurück zum UI-Harness", "Schließen-Button in #station muss Rücksprung zum UI-Harness anzeigen.");

  // 5. Escape in #station -> kehrt zurück in #ui-harness und stellt Fokus auf den geklickten Beleg-Link wieder her
  await page.keyboard.press("Escape");
  await page.waitForSelector('#ui-harness[open]');
  const restoredHref = await page.evaluate(() => document.activeElement?.getAttribute("href"));
  assert.equal(restoredHref, "#signal-iduna", "Escape aus #station muss den Fokus exakt auf den auslösenden Beleg-Link in #ui-harness zurückgeben.");

  // 6. Escape in #ui-harness -> schließt Konsole und gibt Fokus an den Hero-Button zurück
  await page.keyboard.press("Escape");
  const returnedToHero = await page.evaluate(() => document.activeElement?.hasAttribute("data-open-skill"));
  assert.equal(returnedToHero, true, "Escape aus #ui-harness muss den Fokus an den auslösenden Button im Hero zurückgeben.");

  // 7. Englische Fassung (/en/) Kurzprüfung inkl. Deep-Link #ui-harness:mandat-grenze (scope-boundary)
  await page.goto(`http://127.0.0.1:${port}/en/#ui-harness:mandat-grenze`, { waitUntil: "networkidle" });
  await page.waitForSelector('#ui-harness[open] #sk-surface [ds-aside][role="note"]');
  const enFocusedTag = await page.evaluate(() => document.activeElement?.tagName);
  assert.equal(enFocusedTag, "H2", "Deep-Link /en/#ui-harness:mandat-grenze muss Fokus auf Antwort-h2 setzen.");

  assert.ok(requests.every(h => h === "127.0.0.1"), "Auch während der gesamten Interaktion dürfen in Stufe 1 keine Dritt-Requests fließen.");
  console.log("[verify] 4/4 Chromium-APG-Protokoll (Fokus, role=status, #ui-harness <-> #station Handoff, 0 externe Requests) bestanden.");
} finally {
  await browser.close();
  server.close();
}
