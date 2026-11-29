// Erzeugt aus _site/lebenslauf/ das PDF des Lebenslaufs (getaggt, mit Lesezeichen) und legt es neben die Seite.
// Braucht einen Chrome oder Chromium. Auf GitHub-Runnern ist Google Chrome vorinstalliert, lokal reicht ein normaler Chrome.
// Fehlt der Browser, bricht der Build in CI ab (sonst wäre der Download-Link tot), lokal gibt es nur eine Warnung.
import { readFileSync, existsSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { load } from "js-yaml";
import { chromium } from "playwright-core";

const site = load(readFileSync("src/_data/site.yml", "utf8"));
const quelle = resolve("_site/lebenslauf/index.html");
const ziel = resolve("_site", site.cv);
const streng = Boolean(process.env.CI);

function ende(msg) {
  console.error(`[cv] ${msg}`);
  process.exit(streng ? 1 : 0);
}
if (!existsSync(quelle)) ende("_site/lebenslauf/index.html fehlt. Erst npm run build ausführen.");

const kandidaten = [
  process.env.CHROME_PATH,
  "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"
].filter(Boolean);
const pfad = kandidaten.find(p => existsSync(p));

let browser;
try {
  browser = await chromium.launch(pfad ? { executablePath: pfad, args: ["--no-sandbox"] } : { channel: "chrome", args: ["--no-sandbox"] });
} catch (e) {
  ende(`Kein Chrome gefunden (${e.message.split("\n")[0]}). Mit CHROME_PATH=/pfad/zu/chrome lässt sich einer angeben.`);
}
try {
  const seite = await browser.newPage();
  await seite.goto(pathToFileURL(quelle).href, { waitUntil: "load" });
  await seite.evaluate(() => document.fonts.ready);
  await seite.pdf({ path: ziel, preferCSSPageSize: true, printBackground: true, tagged: true, outline: true });
  console.log(`[cv] ${site.cv} geschrieben (${Math.round(statSync(ziel).size / 1024)} KB)`);
} finally {
  await browser.close();
}
