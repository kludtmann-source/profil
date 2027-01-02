// Synchronisiert den abhängigkeitsfreien AXDS-Kern (Expander, Schema-Compiler, gebaute Registry)
// byte-identisch in lib/axds/, damit GitHub Actions ohne externes Nachbar-Repo deterministisch baut.
import { copyFileSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sourceDir = process.env.AXDS_DIR || resolve(root, "../../Design System alle/knut/axds");
const targetDir = resolve(root, "lib/axds");

const files = [
  ["src/expander/expand.mjs", "expand.mjs"],
  ["src/schema/schema.mjs", "schema.mjs"],
  ["dist/registry.json", "registry.json"]
];

if (!existsSync(sourceDir)) {
  console.error(`[axds:sync] Quellverzeichnis nicht gefunden: ${sourceDir}`);
  process.exit(1);
}

mkdirSync(targetDir, { recursive: true });
for (const [srcRel, dstRel] of files) {
  const from = resolve(sourceDir, srcRel);
  const to = resolve(targetDir, dstRel);
  copyFileSync(from, to);
}

const reg = JSON.parse(readFileSync(resolve(targetDir, "registry.json"), "utf8"));
console.log(`[axds:sync] AXDS v${reg.version} (${Object.keys(reg.patterns).length} Patterns, Hash ${reg.contentHash}) synchronisiert.`);
