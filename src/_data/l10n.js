// Beide Sprachfassungen an einem Ort: {% set L = l10n[lang] %} in jeder Vorlage.
// Deutsch kommt aus site.yml, skala.yml und spec.yml. Englisch überschreibt daraus nur, was in en.yml steht.
// Die Texte der Oberfläche (Knöpfe, Tabellenköpfe, Hinweise) stehen in ui.yml.
import { readFileSync } from "node:fs";
import { load } from "js-yaml";

const y = f => load(readFileSync(new URL(f, import.meta.url), "utf8"));
const obj = v => v && typeof v === "object" && !Array.isArray(v);

// Tief zusammenführen. Listen mit "key" (Dimensionen der Skala) werden pro Eintrag ergänzt, andere Listen ersetzt.
function mix(a, b) {
  if (b === undefined) return a;
  if (Array.isArray(a) && Array.isArray(b) && a.every(x => obj(x) && "key" in x)) {
    return a.map(x => mix(x, b.find(z => z.key === x.key)));
  }
  if (obj(a) && obj(b)) {
    const out = { ...a };
    for (const k of Object.keys(b)) out[k] = mix(a[k], b[k]);
    return out;
  }
  return b;
}

export default function () {
  const site = y("site.yml"), skala = y("skala.yml"), spec = y("spec.yml"), ui = y("ui.yml"), en = y("en.yml");
  const siteEn = mix(site, en.site);
  // Der Platzhalter-Hinweis gilt nur, solange er auch im Deutschen steht
  if (!site.hinweis) siteEn.hinweis = null;
  return {
    de: { lang: "de", locale: "de_DE", rel: "", path: "", og: "assets/og.png", coll: "stationen", site, skala, spec, t: ui.de, other: { lang: "en", href: "en/", label: "EN", name: "English version" } },
    en: { lang: "en", locale: "en_GB", rel: "../", path: "en/", og: "assets/og-en.png", coll: "stationen_en", site: siteEn, skala: mix(skala, en.skala), spec: en.spec || spec, t: ui.en, other: { lang: "de", href: "../", label: "DE", name: "Deutsche Fassung" } }
  };
}
