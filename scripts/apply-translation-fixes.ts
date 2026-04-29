/**
 * Aplica correcoes de traducao DIRETAMENTE em data/phrases.json.
 * Le data/fixes-1.json, fixes-2.json, fixes-3.json e mescla.
 *
 * Execute com: bun run scripts/apply-translation-fixes.ts
 */

import { existsSync, readFileSync, writeFileSync } from "fs";
import type { PhrasesData } from "../types/phrase";

const PHRASES_FILE = "./data/phrases.json";
const FIX_FILES = [
  "./data/fixes-1.json",
  "./data/fixes-2.json",
  "./data/fixes-3.json",
  "./data/fixes-4.json",
];

interface Fix {
  id: number;
  suggested_pt: string;
  suggested_en?: string;
  suggested_context?: string | null;
  reason?: string;
}

function applyFixes() {
  const data: PhrasesData = JSON.parse(readFileSync(PHRASES_FILE, "utf-8"));

  const allFixes = new Map<number, Fix>();
  for (const file of FIX_FILES) {
    if (!existsSync(file)) {
      console.log(`Pulando ${file} (nao existe)`);
      continue;
    }
    const report: { fixes: Fix[] } = JSON.parse(readFileSync(file, "utf-8"));
    for (const fix of report.fixes) {
      allFixes.set(fix.id, fix);
    }
    console.log(`${file}: ${report.fixes.length} fixes`);
  }
  console.log(`\nTotal unique fixes: ${allFixes.size}`);

  let applied = 0;
  let notFound = 0;
  for (const phrase of data.phrases) {
    const fix = allFixes.get(phrase.id);
    if (!fix) continue;
    phrase.pt = fix.suggested_pt;
    if (fix.suggested_en) phrase.en = fix.suggested_en;
    if (fix.suggested_context !== undefined && fix.suggested_context !== null) {
      phrase.context = fix.suggested_context;
    }
    applied++;
  }

  for (const id of allFixes.keys()) {
    if (!data.phrases.find((p) => p.id === id)) notFound++;
  }

  writeFileSync(PHRASES_FILE, JSON.stringify(data, null, 2), "utf-8");
  console.log(`\nAplicados: ${applied}`);
  if (notFound > 0) console.log(`IDs nao encontrados: ${notFound}`);
}

applyFixes();
