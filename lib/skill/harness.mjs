/**
 * knut-skill Harness & AXDS Lowering Engine (Stufe 1 Build-Time & Stufe 2 EU-Edge-Worker).
 *
 * Architektur:
 *   1. validateIntent() prüft den fachlichen A2UI-Intent gegen 4 deterministische Laufzeit-Gates.
 *   2. lowerIntentToAxds() übersetzt den gesamten Antwortbaum – inklusive Vergleichstabelle
 *      (`comparison-table` + `comparison-row`) und aufklappbarem Harness-Inspektor
 *      (`disclosure` + `kv-list` + `split` + `code-sample`) – in EINE reine AXDS-Spec (v0.5.0).
 *   3. expand() aus lib/axds/expand.mjs erzeugt 100 % kanonisches, klassenfreies AXDS-Markup.
 */
import { expand, validate, escapeHtml } from "../axds/expand.mjs";

export const SKILL_CONTRACT_VERSION = "a2ui-knut-skill/1.1.0";

const MODES = new Set(["verified_profile", "architecture_sparring", "out_of_scope"]);
const LANGS = new Set(["de", "en"]);
const BLOCK_TYPES = new Set(["comparison", "harness-flow", "station-evidence", "spec-preview", "scope-boundary"]);
const BOUNDARY_KINDS = new Set(["nda", "commercial", "availability", "off_topic"]);
const AXDS_ICONS = new Set([
  "eye", "browser", "server", "model", "spec", "shield", "lock",
  "arrow", "code", "layers", "target", "puzzle", "check", "bolt"
]);

const HTML_TAG_RE = /<[a-z!/][\s\S]*?>/i;
const MD_LINK_RE = /\[[^\]]+\]\([^)]+\)/;
const RAW_URL_RE = /\b(?:https?:\/\/|javascript:|data:\S|mailto:\S)/i;
const DANGLING_QUERY_RE = /^(?:und\s+(?:wie|was|wo|warum)|wie\s+(?:ist|sieht|funktioniert)\s+(?:das|dies|es)\b|was\s+bedeutet\s+das\b|and\s+(?:how|what|where|why)|how\s+does\s+(?:that|this|it)\b|what\s+about\s+(?:that|this|it)\b)/i;

const LABELS = {
  de: {
    gatePrefix: "Gate",
    failPrefix: "Bei Verstoß",
    openStation: short => `Beleg öffnen: ${short}`,
    verifiedArtifact: origin => `Verifiziertes Repo-Artefakt (${origin})`,
    transferSketch: "Beispiel-Skizze (Transfer)",
    directContact: "Direktkontakt öffnen",
    readLlms: "llms-full.txt lesen",
    nextHeading: "Vertiefende Anschlussfragen",
    inspectorSummary: "Harness & AXDS-Spec inspizieren",
    boundaries: {
      nda: "Vertraulichkeits- & Mandatsgrenze (NDA)",
      commercial: "Konditionen & Rahmenbedingungen",
      availability: "Verfügbarkeit & Mandatsanfrage",
      off_topic: "Wissensgrenze dieses Architektur-Skills"
    },
    gateLabels: {
      registry: "AXDS-Registry",
      schema: "Gate 1 · Schema & Dichte",
      refs: "Gate 2 · Referenz-Integrität",
      text: "Gate 3 · Reintext-Hygiene",
      expander: "Gate 4 · AXDS-Expander",
      intentCaption: "A2UI Domain-Intent (Modell-Vertrag)",
      axdsCaption: "Kompilierte AXDS-Spec (Expander-Input)"
    },
    noRefs: "keine externen IDs angefordert",
    cleanText: "0 HTML-Tags · 0 Fremd-URLs"
  },
  en: {
    gatePrefix: "Gate",
    failPrefix: "On violation",
    openStation: short => `Open evidence: ${short}`,
    verifiedArtifact: origin => `Verified repo artifact (${origin})`,
    transferSketch: "Transfer sketch (example)",
    directContact: "Open direct contact",
    readLlms: "Read llms-full.txt",
    nextHeading: "Follow-up architecture questions",
    inspectorSummary: "Inspect harness & AXDS spec",
    boundaries: {
      nda: "Confidentiality & NDA boundary",
      commercial: "Commercial terms & rates",
      availability: "Availability & engagement inquiry",
      off_topic: "Scope boundary of this architecture skill"
    },
    gateLabels: {
      registry: "AXDS registry",
      schema: "Gate 1 · Schema & density",
      refs: "Gate 2 · Reference integrity",
      text: "Gate 3 · Plaintext hygiene",
      expander: "Gate 4 · AXDS expander",
      intentCaption: "A2UI domain intent (model contract)",
      axdsCaption: "Compiled AXDS spec (expander input)"
    },
    noRefs: "no external IDs requested",
    cleanText: "0 HTML tags · 0 external URLs"
  }
};

function checkPlainString(val, path, min, max, errors, stats, allowCodeChars = false) {
  if (typeof val !== "string") {
    errors.push({ code: "gate1.type", path, message: `String erwartet, bekam ${typeof val}.` });
    return;
  }
  const trimmed = val.trim();
  stats.totalChars += trimmed.length;
  if (trimmed.length < min) {
    errors.push({ code: "gate4.minLength", path, message: `Mindestens ${min} Zeichen erforderlich (aktuell ${trimmed.length}).` });
  }
  if (trimmed.length > max) {
    errors.push({ code: "gate4.maxLength", path, message: `Maximal ${max} Zeichen erlaubt (aktuell ${trimmed.length}).` });
  }
  if (!allowCodeChars) {
    if (HTML_TAG_RE.test(trimmed)) {
      errors.push({ code: "gate3.htmlInjection", path, message: "Eingebettetes HTML im Textfeld ist unzulässig." });
    }
    if (MD_LINK_RE.test(trimmed)) {
      errors.push({ code: "gate3.markdownLink", path, message: "Markdown-Links in Textfeldern sind unzulässig." });
    }
    if (RAW_URL_RE.test(trimmed)) {
      errors.push({ code: "gate3.rawUrl", path, message: "URLs dürfen nicht im Modell-Freitext stehen." });
    }
  }
}

function checkAllowedKeys(obj, allowed, path, errors) {
  for (const k of Object.keys(obj)) {
    if (!allowed.includes(k)) {
      errors.push({ code: "gate1.unknownKey", path: `${path}.${k}`, message: `Unbekanntes Feld "${k}".` });
    }
  }
}

/**
 * Prüft einen A2UI-Intent gegen die 4 deterministischen Gates.
 */
export function validateIntent(intent, ctx) {
  const errors = [];
  const stats = { totalChars: 0, stationsVerified: [], artifactsVerified: [] };

  if (!intent || typeof intent !== "object" || Array.isArray(intent)) {
    return { ok: false, errors: [{ code: "gate1.shape", path: "$", message: "Intent muss ein JSON-Objekt sein." }], stats };
  }

  checkAllowedKeys(intent, ["id", "query", "meta", "verdict", "blocks", "nextQueries"], "$", errors);

  if (intent.id !== undefined) checkPlainString(intent.id, "$.id", 2, 64, errors, stats);
  if (intent.query !== undefined) checkPlainString(intent.query, "$.query", 8, 450, errors, stats);

  const meta = intent.meta;
  if (!meta || typeof meta !== "object" || Array.isArray(meta)) {
    errors.push({ code: "gate1.required", path: "$.meta", message: "meta fehlt." });
  } else {
    checkAllowedKeys(meta, ["lang", "mode", "screenreaderSummary"], "$.meta", errors);
    if (!LANGS.has(meta.lang)) errors.push({ code: "gate1.enum", path: "$.meta.lang", message: "lang muss de oder en sein." });
    if (!MODES.has(meta.mode)) errors.push({ code: "gate1.enum", path: "$.meta.mode", message: "Ungültiger mode." });
    checkPlainString(meta.screenreaderSummary, "$.meta.screenreaderSummary", 12, 180, errors, stats);
  }

  const verdict = intent.verdict;
  if (!verdict || typeof verdict !== "object" || Array.isArray(verdict)) {
    errors.push({ code: "gate1.required", path: "$.verdict", message: "Pflicht-Kopf verdict fehlt." });
  } else {
    checkAllowedKeys(verdict, ["eyebrow", "headline", "rationale"], "$.verdict", errors);
    checkPlainString(verdict.eyebrow, "$.verdict.eyebrow", 3, 75, errors, stats);
    checkPlainString(verdict.headline, "$.verdict.headline", 10, 145, errors, stats);
    checkPlainString(verdict.rationale, "$.verdict.rationale", 20, 380, errors, stats);
  }

  const blocks = intent.blocks;
  if (!Array.isArray(blocks)) {
    errors.push({ code: "gate1.type", path: "$.blocks", message: "blocks muss ein Array sein." });
  } else {
    if (blocks.length > 2) {
      errors.push({ code: "gate4.blockBudget", path: "$.blocks", message: `Maximal 2 Beweis-Bausteine erlaubt (aktuell ${blocks.length}).` });
    }
    blocks.forEach((b, i) => {
      const bp = `$.blocks[${i}]`;
      if (!b || typeof b !== "object" || Array.isArray(b)) {
        errors.push({ code: "gate1.shape", path: bp, message: "Block muss ein Objekt sein." });
        return;
      }
      if (!BLOCK_TYPES.has(b.type)) {
        errors.push({ code: "gate1.blockType", path: `${bp}.type`, message: `Unbekannter Block-Typ "${b.type}".` });
        return;
      }

      if (b.type === "comparison") {
        checkAllowedKeys(b, ["type", "caption", "criterionHeader", "baselineHeader", "targetHeader", "rows"], bp, errors);
        checkPlainString(b.caption, `${bp}.caption`, 8, 160, errors, stats);
        checkPlainString(b.criterionHeader, `${bp}.criterionHeader`, 2, 50, errors, stats);
        checkPlainString(b.baselineHeader, `${bp}.baselineHeader`, 2, 60, errors, stats);
        checkPlainString(b.targetHeader, `${bp}.targetHeader`, 2, 60, errors, stats);
        if (!Array.isArray(b.rows) || b.rows.length < 2 || b.rows.length > 4) {
          errors.push({ code: "gate4.rowsCount", path: `${bp}.rows`, message: "comparison erfordert 2 bis 4 Vergleichszeilen." });
        } else {
          b.rows.forEach((row, j) => {
            const rp = `${bp}.rows[${j}]`;
            checkAllowedKeys(row, ["criterion", "baseline", "target"], rp, errors);
            checkPlainString(row.criterion, `${rp}.criterion`, 3, 75, errors, stats);
            checkPlainString(row.baseline, `${rp}.baseline`, 6, 190, errors, stats);
            checkPlainString(row.target, `${rp}.target`, 6, 190, errors, stats);
          });
        }
      } else if (b.type === "harness-flow") {
        checkAllowedKeys(b, ["type", "steps"], bp, errors);
        if (!Array.isArray(b.steps) || b.steps.length < 2 || b.steps.length > 4) {
          errors.push({ code: "gate4.stepsCount", path: `${bp}.steps`, message: "harness-flow erfordert 2 bis 4 Prüfschritte." });
        } else {
          b.steps.forEach((s, j) => {
            const sp = `${bp}.steps[${j}]`;
            checkAllowedKeys(s, ["step", "gate", "onFail", "icon"], sp, errors);
            checkPlainString(s.step, `${sp}.step`, 4, 85, errors, stats);
            checkPlainString(s.gate, `${sp}.gate`, 6, 150, errors, stats);
            checkPlainString(s.onFail, `${sp}.onFail`, 6, 150, errors, stats);
            if (s.icon !== undefined && !AXDS_ICONS.has(s.icon)) {
              errors.push({ code: "gate1.iconEnum", path: `${sp}.icon`, message: `Unbekanntes AXDS-Icon "${s.icon}".` });
            }
          });
        }
      } else if (b.type === "station-evidence") {
        checkAllowedKeys(b, ["type", "items"], bp, errors);
        if (!Array.isArray(b.items) || b.items.length < 1 || b.items.length > 3) {
          errors.push({ code: "gate4.stationsCount", path: `${bp}.items`, message: "station-evidence erfordert 1 bis 3 Beleg-Stationen." });
        } else {
          b.items.forEach((it, j) => {
            const ip = `${bp}.items[${j}]`;
            checkAllowedKeys(it, ["stationId", "relevance"], ip, errors);
            if (typeof it.stationId !== "string" || !ctx.stations.has(it.stationId)) {
              errors.push({ code: "gate2.unknownStation", path: `${ip}.stationId`, message: `Unbekannte Station "${it.stationId}".` });
            } else if (!stats.stationsVerified.includes(`#${it.stationId}`)) {
              stats.stationsVerified.push(`#${it.stationId}`);
            }
            checkPlainString(it.relevance, `${ip}.relevance`, 10, 190, errors, stats);
          });
        }
      } else if (b.type === "spec-preview") {
        if (b.source === "artifact") {
          checkAllowedKeys(b, ["type", "source", "artifactId", "caption"], bp, errors);
          if (typeof b.artifactId !== "string" || !ctx.artifacts.has(b.artifactId)) {
            errors.push({ code: "gate2.unknownArtifact", path: `${bp}.artifactId`, message: `Unbekanntes Repo-Artefakt "${b.artifactId}".` });
          } else {
            stats.artifactsVerified.push(b.artifactId);
          }
          checkPlainString(b.caption, `${bp}.caption`, 8, 160, errors, stats);
        } else if (b.source === "sketch") {
          checkAllowedKeys(b, ["type", "source", "code", "caption"], bp, errors);
          checkPlainString(b.caption, `${bp}.caption`, 8, 160, errors, stats);
          checkPlainString(b.code, `${bp}.code`, 10, 900, errors, stats, true);
        } else {
          errors.push({ code: "gate1.enum", path: `${bp}.source`, message: 'source muss "artifact" oder "sketch" sein.' });
        }
      } else if (b.type === "scope-boundary") {
        checkAllowedKeys(b, ["type", "boundaryKind", "reason"], bp, errors);
        if (!BOUNDARY_KINDS.has(b.boundaryKind)) {
          errors.push({ code: "gate1.enum", path: `${bp}.boundaryKind`, message: `Ungültige boundaryKind "${b.boundaryKind}".` });
        }
        checkPlainString(b.reason, `${bp}.reason`, 15, 320, errors, stats);
      }
    });
  }

  const next = intent.nextQueries ?? [];
  if (!Array.isArray(next) || next.length > 2) {
    errors.push({ code: "gate4.nextQueriesCount", path: "$.nextQueries", message: "Maximal 2 Anschlussfragen erlaubt." });
  } else {
    next.forEach((nq, i) => {
      const np = `$.nextQueries[${i}]`;
      if (typeof nq === "string") {
        checkPlainString(nq, np, 15, 130, errors, stats);
        if (!nq.trim().endsWith("?")) {
          errors.push({ code: "gate4.queryQuestionMark", path: np, message: "Anschlussfrage muss als vollständige Frage mit '?' enden." });
        }
        if (DANGLING_QUERY_RE.test(nq.trim())) {
          errors.push({ code: "gate4.notSelfContained", path: np, message: "Anschlussfrage muss ohne Chat-Verlauf selbsttragend formuliert sein." });
        }
      } else if (nq && typeof nq === "object" && !Array.isArray(nq)) {
        checkAllowedKeys(nq, ["label", "targetId"], np, errors);
        checkPlainString(nq.label, `${np}.label`, 15, 130, errors, stats);
        if (!nq.label.trim().endsWith("?")) {
          errors.push({ code: "gate4.queryQuestionMark", path: `${np}.label`, message: "Anschlussfrage muss mit '?' enden." });
        }
        if (DANGLING_QUERY_RE.test(nq.label.trim())) {
          errors.push({ code: "gate4.notSelfContained", path: `${np}.label`, message: "Anschlussfrage muss selbsttragend formuliert sein." });
        }
        if (ctx.presetIds && !ctx.presetIds.has(nq.targetId)) {
          errors.push({ code: "gate2.unknownPresetTarget", path: `${np}.targetId`, message: `Unbekanntes Preset-Ziel "${nq.targetId}".` });
        }
      } else {
        errors.push({ code: "gate1.shape", path: np, message: "Ungültiges nextQuery-Format." });
      }
    });
  }

  return { ok: errors.length === 0, errors, stats };
}

function collectPatterns(node, out = []) {
  if (!node || typeof node !== "object") return out;
  if (node.pattern && !out.includes(node.pattern)) out.push(node.pattern);
  for (const c of node.children ?? []) collectPatterns(c, out);
  return out;
}

/**
 * Übersetzt einen validierten A2UI-Intent deterministisch in eine reine AXDS-v0.5.0-Spec
 * (inklusive comparison-table, disclosure und kv-list aus der öffentlichen AXDS-Registry).
 */
export function lowerIntentToAxds(intent, ctx, gateStats = null) {
  const lang = intent.meta.lang;
  const L = LABELS[lang] || LABELS.de;
  const children = [];

  for (const b of intent.blocks) {
    if (b.type === "comparison") {
      children.push({
        pattern: "comparison-table",
        slots: {
          caption: b.caption,
          criterionHeader: b.criterionHeader,
          baselineHeader: b.baselineHeader,
          targetHeader: b.targetHeader
        },
        children: b.rows.map(r => ({
          pattern: "comparison-row",
          slots: {
            criterion: r.criterion,
            baseline: r.baseline,
            target: r.target
          }
        }))
      });
    } else if (b.type === "harness-flow") {
      children.push({
        pattern: "step-flow",
        children: b.steps.map(s => ({
          pattern: "step",
          slots: {
            title: s.step,
            text: `${L.gatePrefix}: ${s.gate} · ${L.failPrefix}: ${s.onFail}`
          },
          children: [{ pattern: "icon", attrs: { name: s.icon || "shield" } }]
        }))
      });
    } else if (b.type === "station-evidence") {
      const features = [];
      const links = [];
      for (const it of b.items) {
        const st = ctx.stations.get(it.stationId);
        features.push({
          pattern: "feature",
          slots: {
            title: `${st.title} (${st.years}) · ${st.role}`,
            text: it.relevance
          },
          children: [{ pattern: "icon", attrs: { name: st.bereich === "ich" ? "spec" : "layers" } }]
        });
        links.push({
          pattern: "link",
          attrs: { href: `#${it.stationId}`, variant: "secondary" },
          slots: { label: L.openStation(st.short) }
        });
      }
      children.push({
        pattern: "stack",
        attrs: { gap: "control" },
        children: [
          { pattern: "feature-grid", attrs: { columns: "2" }, children: features },
          { pattern: "actions", children: links }
        ]
      });
    } else if (b.type === "spec-preview") {
      const isArtifact = b.source === "artifact";
      const art = isArtifact ? ctx.artifacts.get(b.artifactId) : null;
      children.push({
        pattern: "code-sample",
        attrs: { tone: "dark" },
        slots: {
          caption: `${isArtifact ? L.verifiedArtifact(art.origin) : L.transferSketch} · ${b.caption}`,
          code: isArtifact ? art.code : b.code
        }
      });
    } else if (b.type === "scope-boundary") {
      children.push({
        pattern: "aside",
        slots: { title: L.boundaries[b.boundaryKind] },
        children: [{ pattern: "prose", slots: { text: b.reason } }]
      });
      children.push({
        pattern: "actions",
        children: [
          {
            pattern: "link",
            attrs: { href: "#kontakt", variant: "primary" },
            slots: { label: L.directContact }
          },
          {
            pattern: "link",
            attrs: { href: ctx.llmsFullHref || "./llms-full.txt", variant: "secondary" },
            slots: { label: L.readLlms }
          }
        ]
      });
    }
  }

  const contentSpec = {
    pattern: "section",
    attrs: { tone: "plain" },
    slots: {
      eyebrow: intent.verdict.eyebrow,
      title: intent.verdict.headline,
      lede: intent.verdict.rationale
    },
    ...(children.length ? { children: [...children] } : {}),
    provenance: {
      producer: ctx.producer || "tool",
      schemaVersion: ctx.registry.version,
      promptVersion: SKILL_CONTRACT_VERSION,
      repairRounds: 0,
      createdAt: ctx.createdAt || "2027-01-02T12:00"
    }
  };

  if (gateStats) {
    const publicIntent = {
      meta: intent.meta,
      verdict: intent.verdict,
      blocks: intent.blocks,
      nextQueries: (intent.nextQueries ?? []).map(q => (typeof q === "string" ? q : q.label))
    };
    const refs = [
      ...gateStats.stationsVerified,
      ...gateStats.artifactsVerified.map(a => `artifact:${a}`)
    ];
    const basePatterns = collectPatterns(contentSpec);
    for (const p of ["disclosure", "kv-list", "split", "code-sample"]) {
      if (!basePatterns.includes(p)) basePatterns.push(p);
    }

    // Auch der Harness-Inspektor selbst ist ein echtes AXDS-Pattern (disclosure + kv-list + split + code-sample)
    children.push({
      pattern: "disclosure",
      slots: { summary: L.inspectorSummary },
      children: [
        {
          pattern: "kv-list",
          slots: {
            items: [
              { label: L.gateLabels.registry, value: `v${ctx.registry.version} · hash ${ctx.registry.contentHash}` },
              { label: L.gateLabels.schema, value: `OK · verdict + ${intent.blocks.length}/2 blocks · ${gateStats.totalChars} chars` },
              { label: L.gateLabels.refs, value: refs.length ? `OK · ${refs.join(", ")}` : L.noRefs },
              { label: L.gateLabels.text, value: `OK · ${L.cleanText}` },
              { label: L.gateLabels.expander, value: `0 errors · [${basePatterns.join(", ")}]` }
            ]
          }
        },
        {
          pattern: "split",
          children: [
            {
              pattern: "code-sample",
              attrs: { tone: "dark" },
              slots: {
                caption: L.gateLabels.intentCaption,
                code: JSON.stringify(publicIntent, null, 2)
              }
            },
            {
              pattern: "code-sample",
              attrs: { tone: "dark" },
              slots: {
                caption: L.gateLabels.axdsCaption,
                code: JSON.stringify(contentSpec, null, 2)
              }
            }
          ]
        }
      ]
    });
  }

  return {
    ...contentSpec,
    ...(children.length ? { children } : {})
  };
}

/**
 * Führt die komplette Prüf- & Expansionsstrecke aus und liefert das fertige HTML-Fragment.
 */
export function compileSkillSurface(intent, ctx) {
  const gateCheck = validateIntent(intent, ctx);
  if (!gateCheck.ok) {
    const details = gateCheck.errors.map(e => `[${e.code}] ${e.path}: ${e.message}`).join("\n");
    throw new Error(`knut-skill Domain-Gate (${intent?.id || "live"}) fehlgeschlagen:\n${details}`);
  }

  const axdsSpec = lowerIntentToAxds(intent, ctx, gateCheck.stats);
  const axdsErrors = validate(axdsSpec, ctx.registry);
  if (axdsErrors.length) {
    const details = axdsErrors.map(e => `[${e.code}] ${e.path}: ${e.message}`).join("\n");
    throw new Error(`AXDS-Expander-Validierung (${intent?.id || "live"}) fehlgeschlagen:\n${details}`);
  }

  const axdsHtml = expand(axdsSpec, ctx.registry);
  const patternsUsed = collectPatterns(axdsSpec);
  const lang = intent.meta.lang;
  const L = LABELS[lang] || LABELS.de;

  const nextItems = (intent.nextQueries ?? []).map(q => {
    const label = typeof q === "string" ? q : q.label;
    const targetAttr = typeof q === "object" && q.targetId
      ? ` data-skill-target="${escapeHtml(q.targetId)}"`
      : ` data-skill-prompt="${escapeHtml(label)}"`;
    return `<li><button type="button" class="skill-chip"${targetAttr}>${escapeHtml(label)}</button></li>`;
  }).join("");

  const nextHtml = nextItems
    ? `<nav class="skill-next" aria-label="${escapeHtml(L.nextHeading)}"><p class="skill-next-h">${escapeHtml(L.nextHeading)}</p><ul class="skill-chips">${nextItems}</ul></nav>`
    : "";

  const html = [
    `<article class="skill-ans" data-skill-id="${escapeHtml(intent.id || "live")}" data-summary="${escapeHtml(intent.meta.screenreaderSummary)}">`,
    intent.query ? `<p class="skill-q">${escapeHtml(intent.query)}</p>` : "",
    `<div class="skill-axds">`,
    axdsHtml,
    `</div>`,
    nextHtml,
    `</article>`
  ].filter(Boolean).join("\n");

  return {
    html,
    axdsHtml,
    axdsSpec,
    patternsUsed,
    stats: gateCheck.stats,
    summary: intent.meta.screenreaderSummary
  };
}
