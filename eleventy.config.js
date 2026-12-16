import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { load } from "js-yaml";

const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
// Wörter der Datumsfilter je Sprache: {{ s | zeitraum(lang) }}, ohne Angabe Deutsch
const W = {
  de: { seit: "seit", bis: "bis", heute: "heute", m: MONATE, j: ["Jahr", "Jahre"], mo: ["Monat", "Monate"] },
  en: { seit: "since", bis: "to", heute: "today", m: MONTHS, j: ["year", "years"], mo: ["month", "months"] }
};
const wl = l => W[l] || W.de;
// Diese Felder einer Station werden übersetzt, alles andere (Daten, Zone, Icon, Bewertung) kommt aus der deutschen Datei
const UEBERSETZT = ["learning", "title", "place", "role", "short", "teaser", "hook", "facts", "tags", "links"];
const ZAHLEN = ["null", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf"];

// "2019-11" oder "2026" → { y, m }
const datum = v => {
  if (v === undefined || v === null || v === "") return null;
  const [y, m] = String(v).split("-").map(Number);
  return { y, m: m || null };
};
const lang = (d, l) => (d.m ? `${wl(l).m[d.m - 1]} ${d.y}` : `${d.y}`);
const sortKey = s => String(s.data.start || s.data.end || "");
// Eine laufende Station, die im laufenden Kalenderjahr begonnen hat, zeigt nur das Jahr
// (nicht "seit 2026"). Ab dem Folgejahr greift wieder die "seit"-Form.
const nowYear = new Date().getFullYear();

export default function (eleventyConfig) {
  eleventyConfig.addDataExtension("yml,yaml", contents => load(contents));

  // Eigene Assets plus Schriften und GSAP aus node_modules, alles selbst gehostet
  eleventyConfig.addPassthroughCopy({
    "src/assets": "assets",
    "node_modules/gsap/dist/gsap.min.js": "assets/vendor/gsap.min.js",
    "node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2": "assets/fonts/archivo.woff2",
    "node_modules/@fontsource-variable/doto/files/doto-latin-full-normal.woff2": "assets/fonts/doto.woff2"
  });

  // Vorlage für neue Stationen wird nicht gebaut
  eleventyConfig.ignores.add("src/stationen/_*.md");

  // Alle Stationen, neueste zuerst: sortiert nach Start (oder Ende, wenn es keinen Start gibt)
  eleventyConfig.addCollection("stationen", api =>
    api.getFilteredByGlob("src/stationen/*.md").sort((a, b) => sortKey(b).localeCompare(sortKey(a)))
  );
  // Englische Fassung: gleiche Reihenfolge und Adressen, Texte aus src/en/stationen/ (gleicher Dateiname).
  // Fehlt eine Übersetzung, bleibt die deutsche Station stehen.
  eleventyConfig.addCollection("stationen_en", api => {
    const en = new Map(api.getFilteredByGlob("src/en/stationen/*.md").map(t => [t.page.fileSlug, t]));
    return api.getFilteredByGlob("src/stationen/*.md").sort((a, b) => sortKey(b).localeCompare(sortKey(a))).map(de => {
      const t = en.get(de.page.fileSlug);
      if (!t) { console.warn(`[en] Keine Übersetzung für ${de.page.fileSlug}`); return de; }
      const data = { ...de.data };
      for (const k of UEBERSETZT) if (t.data[k] !== undefined) data[k] = t.data[k];
      return { data, page: de.page, rawInput: t.rawInput, get content() { return t.content; }, get templateContent() { return t.templateContent; } };
    });
  });

  // 2008–2010 · seit 2023 · 2007
  eleventyConfig.addFilter("zeitraum", (s, l) => {
    const a = datum(s.data.start), b = datum(s.data.end);
    if (a && b) return a.y === b.y ? `${a.y}` : `${a.y}–${b.y}`;
    if (a) return a.y === nowYear ? `${a.y}` : `${wl(l).seit} ${a.y}`;
    return b ? `${b.y}` : "";
  });

  // Januar 2008 bis Juli 2010 · seit März 2023 · November 2007
  eleventyConfig.addFilter("zeitraumLang", (s, l) => {
    const a = datum(s.data.start), b = datum(s.data.end);
    if (a && b) return `${lang(a, l)} ${wl(l).bis} ${lang(b, l)}`;
    if (a) return a.y === nowYear ? lang(a, l) : `${wl(l).seit} ${lang(a, l)}`;
    return b ? lang(b, l) : "";
  });

  // 2 Jahre, 7 Monate (Monate inklusive gezählt, wie bei LinkedIn); nur für abgeschlossene Stationen
  eleventyConfig.addFilter("dauer", (s, l) => {
    const a = datum(s.data.start), b = datum(s.data.end);
    if (!a || !b || !a.m || !b.m) return "";
    const n = (b.y - a.y) * 12 + (b.m - a.m) + 1;
    const j = Math.floor(n / 12), m = n % 12, teile = [], w = wl(l);
    if (j) teile.push(`${j} ${w.j[j === 1 ? 0 : 1]}`);
    if (m) teile.push(`${m} ${w.mo[m === 1 ? 0 : 1]}`);
    return teile.join(", ");
  });

  // 03/2023 – heute · 11/2019 – 02/2023 · 11/2007, mit <time> für Maschinen
  const mm = d => (d.m ? `${String(d.m).padStart(2, "0")}/${d.y}` : `${d.y}`);
  const zeit = (d, v) => `<time datetime="${v}">${mm(d)}</time>`;
  eleventyConfig.addFilter("zeitraumKurz", (s, l) => {
    const a = datum(s.data.start), b = datum(s.data.end);
    if (a && b) return `${zeit(a, s.data.start)} – ${zeit(b, s.data.end)}`;
    if (a) return `${zeit(a, s.data.start)} – ${wl(l).heute}`;
    return b ? zeit(b, s.data.end) : "";
  });
  // Art einer Station: beruf (Standard), ausbildung oder projekt (Standard für Bereich "ich")
  const artVon = s => s.data.art || (s.data.bereich === "ich" ? "projekt" : "beruf");
  eleventyConfig.addFilter("art", (list, art) => (list || []).filter(s => artVon(s) === art));

  // Adresse der Station, z. B. #cronos aus 2019-cronos.md
  eleventyConfig.addFilter("stationId", s => s.data.id || s.page.fileSlug.replace(/^\d{4}-/, ""));
  eleventyConfig.addFilter("zahlwort", n => ZAHLEN[n] || String(n));
  eleventyConfig.addFilter("gross", t => String(t).charAt(0).toUpperCase() + String(t).slice(1));

  // ## und ### im Markdown werden unter dem Stationstitel zu h4
  eleventyConfig.addFilter("ebenen", html => String(html).replace(/<(\/?)h[23](\s|>)/g, "<$1h4$2"));

  // Markdown einer Station ohne HTML-Kommentare, für die llms.txt
  eleventyConfig.addFilter("klartext", md => String(md || "").replace(/<!--[\s\S]*?-->/g, "").replace(/^#{1,3} /gm, "#### ").trim());

  // Icon aus Lucide (lucide.dev/icons, ISC-Lizenz) per Name, z. B. {% icon "layers" %}
  // Symbole für die Bewertungs-Icons: einmal im Sprite, überall per <use> eingesetzt
  eleventyConfig.addShortcode("symbole", dims => (dims || []).map(d => {
    let svg;
    try { svg = readFileSync(`node_modules/lucide-static/icons/${d.icon}.svg`, "utf8"); }
    catch { console.warn(`[icon] Unbekanntes Icon: ${d.icon}`); return ""; }
    const inner = svg.replace(/<!--[\s\S]*?-->/g, "").replace(/^\s*<svg[\s\S]*?>/, "").replace(/<\/svg>\s*$/, "").replace(/\s*\n\s*/g, " ").trim();
    return `<symbol id="d-${d.key}" viewBox="0 0 24 24">${inner}</symbol>`;
  }).join("\n"));
  eleventyConfig.addShortcode("icon", name => {
    if (!name) return "";
    let svg;
    try { svg = readFileSync(`node_modules/lucide-static/icons/${name}.svg`, "utf8"); }
    catch { console.warn(`[icon] Unbekanntes Icon: ${name}`); return ""; }
    return svg
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/<svg[\s\S]*?>/, tag => tag.replace(/\s(width|height|class)="[^"]*"/g, "").replace("<svg", '<svg class="pic" aria-hidden="true" focusable="false"'))
      .replace(/\s*\n\s*/g, " ")
      .trim();
  });

  // Versionsnummer für CSS und JS aus dem Inhalt der Datei: {{ "assets/css/site.css" | v }} → ?v=1a2b3c4d.
  // Nach jedem Deploy, der die Datei ändert, laden Browser sie neu, statt eine alte Fassung aus dem Cache zu nehmen.
  eleventyConfig.addFilter("v", pfad => {
    try { return "?v=" + createHash("sha1").update(readFileSync(`src/${pfad}`)).digest("hex").slice(0, 8); }
    catch { return ""; }
  });

  eleventyConfig.addFilter("jsonld", obj => JSON.stringify(obj).replace(/</g, "\\u003c"));

  // Strukturierte Daten der Startseite: ProfilePage plus Person mit Stationen als Rollen (schema.org)
  eleventyConfig.addFilter("profilLd", (site, stationen, stand, l = "de") => {
    const home = site.url, base = l === "de" ? home : `${home}${l}/`, personId = `${home}#person`;
    const art = s => s.data.art || (s.data.bereich === "ich" ? "projekt" : "beruf");
    const ort = s => (s.data.place ? { address: { "@type": "PostalAddress", addressLocality: s.data.place } } : {});
    const rollen = (stationen || []).filter(s => art(s) === "beruf").map(s => ({
      "@type": "OrganizationRole",
      roleName: s.data.role,
      ...(s.data.start ? { startDate: String(s.data.start) } : {}),
      ...(s.data.end ? { endDate: String(s.data.end) } : {}),
      description: s.data.teaser,
      worksFor: { "@type": "Organization", name: s.data.title, ...ort(s) }
    }));
    const projekte = (stationen || []).filter(s => art(s) === "projekt").map(s => ({
      "@type": "CreativeWork",
      name: s.data.title,
      alternateName: s.data.role,
      description: s.data.teaser,
      author: { "@id": personId },
      ...(s.data.start ? { dateCreated: String(s.data.start) } : {}),
      ...((s.data.links || [])[0] ? { url: s.data.links[0].url } : {})
    }));
    const person = {
      "@type": "Person",
      "@id": personId,
      name: site.name,
      jobTitle: site.jobTitle,
      description: site.description,
      url: home,
      worksFor: rollen,
      alumniOf: { "@type": "CollegeOrUniversity", name: site.alumniOf },
      hasCredential: { "@type": "EducationalOccupationalCredential", credentialCategory: "degree", name: site.credential },
      address: { "@type": "PostalAddress", addressRegion: site.region, addressCountry: "DE" },
      knowsAbout: site.knowsAbout,
      knowsLanguage: ["de", "en"],
      sameAs: (site.links || []).map(l => l.url),
      subjectOf: { "@type": "DigitalDocument", name: site.cvName, encodingFormat: "application/pdf", inLanguage: l, url: home + site.cv }
    };
    // Die Adresse erscheint erst, wenn der Platzhalter-Hinweis in site.yml gelöscht ist
    if (!site.hinweis && site.email) person.email = site.email;
    return {
      "@context": "https://schema.org",
      "@graph": [
        { "@type": "ProfilePage", "@id": `${base}#seite`, url: base, name: `${site.name}: ${site.pageName}`, inLanguage: l, dateModified: stand, mainEntity: { "@id": personId } },
        person,
        ...projekte
      ]
    };
  });
  // Aufeinanderfolgende Stationen mit gleichem Bereich bilden eine Gruppe (ein Wechsel erzeugt eine Zwischenüberschrift)
  eleventyConfig.addFilter("gruppen", list => {
    const out = [];
    for (const s of list || []) {
      const b = s.data.bereich || "arbeit", last = out[out.length - 1];
      if (last && last.bereich === b) last.items.push(s); else out.push({ bereich: b, items: [s] });
    }
    return out;
  });
  // Text in Wörter zerlegen, jedes in einer Maske (für die wortweise Enthüllung der Aussage)
  const esc = t => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  eleventyConfig.addFilter("woerter", text => String(text || "").trim().split(/\s+/)
    .map((w, i) => `<span class="w"><span style="--i:${i}">${esc(w)}</span></span>`).join(" "));
  eleventyConfig.addFilter("pluck", (list, key) => (list || []).map(x => x[key]));
  eleventyConfig.addGlobalData("jahr", () => new Date().getFullYear());
  eleventyConfig.addGlobalData("stand", () => new Date().toISOString().slice(0, 10));
  eleventyConfig.addGlobalData("standLang", () => new Date().toLocaleDateString("de-DE", { month: "long", year: "numeric" }));
  eleventyConfig.addGlobalData("standLangEn", () => new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" }));

  return {
    dir: { input: "src", output: "_site" },
    markdownTemplateEngine: false,
    htmlTemplateEngine: "njk"
  };
}
