// Baut zur Eleventy-Build-Zeit alle A2UI-Preset-Antworten (DE & EN) über die echte
// 4-Gate- & AXDS-v0.4.0-Expander-Strecke. Jeder Fehler in einer Spec bricht den Build hart ab.
import { readFileSync, readdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { load } from "js-yaml";
import { compileSkillSurface, SKILL_CONTRACT_VERSION } from "../../lib/skill/harness.mjs";
import { ARTIFACTS } from "../../lib/skill/artifacts.mjs";
import { PRESETS } from "../../lib/skill/presets.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const registry = JSON.parse(readFileSync(resolve(root, "lib/axds/registry.json"), "utf8"));

function parseFrontMatter(filePath) {
  const raw = readFileSync(filePath, "utf8");
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return match ? (load(match[1]) || {}) : {};
}

function formatYears(start, end, lang) {
  const y = v => (v !== undefined && v !== null && v !== "" ? Number(String(v).split("-")[0]) : null);
  const a = y(start), b = y(end);
  if (a && b) return a === b ? `${a}` : `${a}–${b}`;
  if (a) return lang === "en" ? `since ${a}` : `seit ${a}`;
  return b ? `${b}` : "";
}

function loadStations(lang) {
  const dirDe = resolve(root, "src/stationen");
  const dirEn = resolve(root, "src/en/stationen");
  const enFiles = new Set(readdirSync(dirEn).filter(f => f.endsWith(".md")));
  const map = new Map();

  for (const file of readdirSync(dirDe).sort().reverse()) {
    if (!file.endsWith(".md") || file.startsWith("_")) continue;
    const slug = file.replace(/\.md$/, "");
    const deData = parseFrontMatter(resolve(dirDe, file));
    const enData = lang === "en" && enFiles.has(file) ? parseFrontMatter(resolve(dirEn, file)) : {};
    const merged = { ...deData, ...enData };
    const id = deData.id || slug.replace(/^\d{4}-/, "");
    map.set(id, {
      id,
      title: merged.title,
      short: merged.short || merged.title,
      role: merged.role,
      bereich: deData.bereich || "arbeit",
      years: formatYears(deData.start, deData.end, lang)
    });
  }
  return map;
}

export default function () {
  const createdAt = new Date().toISOString().slice(0, 16);
  const fragments = [];
  const byLang = {};

  for (const lang of ["de", "en"]) {
    const stations = loadStations(lang);
    const list = PRESETS[lang];
    const presetIds = new Set(list.map(p => p.id));
    const ctx = {
      registry,
      stations,
      artifacts: ARTIFACTS,
      presetIds,
      producer: "tool",
      createdAt,
      llmsFullHref: "./llms-full.txt"
    };

    const compiled = list.map(preset => {
      const { featured, tag, ...intent } = preset;
      const result = compileSkillSurface(intent, ctx);
      const relPrefix = lang === "en" ? "en/" : "";
      const permalink = `${relPrefix}assets/skill/${preset.id}.html`;
      fragments.push({
        lang,
        id: preset.id,
        permalink,
        html: result.html
      });
      return {
        id: preset.id,
        featured: Boolean(featured),
        tag,
        query: preset.query,
        href: `assets/skill/${preset.id}.html`,
        summary: result.summary,
        patternsUsed: result.patternsUsed
      };
    });

    byLang[lang] = {
      featured: compiled.filter(p => p.featured),
      all: compiled,
      stations: [...stations.values()]
    };
  }

  return {
    contractVersion: SKILL_CONTRACT_VERSION,
    axdsVersion: registry.version,
    axdsHash: registry.contentHash,
    fragments,
    de: byLang.de,
    en: byLang.en
  };
}
