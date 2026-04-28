/**
 * Pipeline completo (idempotente):
 * 1. Le os 10 chunks principais (greetings...leisure) e dedupa exatamente
 * 2. Aplica dedup-report.json (duplicatas semanticas)
 * 3. Aplica quality-report.json (correcoes de texto)
 * 4. Adiciona bonus (11) e fill (12) sem duplicar
 * 5. Renumera IDs e grava data/phrases.json
 *
 * Execute com: bun run scripts/apply-reviews.ts
 */

import { readdirSync, readFileSync, writeFileSync } from "fs";
import { join } from "path";
import type { Phrase, PhraseCategory, PhrasesData } from "../types/phrase";

const CHUNKS_DIR = "./data/phrases-chunks";
const PHRASES_FILE = "./data/phrases.json";
const DEDUP_FILE = "./data/dedup-report.json";
const QUALITY_FILE = "./data/quality-report.json";

const MAIN_CHUNKS = [
  "01-greetings.json",
  "02-casual.json",
  "03-work.json",
  "04-food.json",
  "05-travel.json",
  "06-shopping.json",
  "07-feelings.json",
  "08-help.json",
  "09-phone.json",
  "10-leisure.json",
];
const EXTRA_CHUNKS = ["11-bonus.json", "12-fill.json"];

const CATEGORIES: PhraseCategory[] = [
  { id: "greetings", name: "Saudações", color: "#22c55e" },
  { id: "casual", name: "Casual", color: "#ec4899" },
  { id: "work", name: "Trabalho", color: "#6366f1" },
  { id: "food", name: "Comida", color: "#f97316" },
  { id: "travel", name: "Viagem", color: "#06b6d4" },
  { id: "shopping", name: "Compras", color: "#84cc16" },
  { id: "feelings", name: "Sentimentos", color: "#f59e0b" },
  { id: "help", name: "Ajuda", color: "#8b5cf6" },
  { id: "phone", name: "Telefone", color: "#14b8a6" },
  { id: "leisure", name: "Lazer", color: "#d946ef" },
];

interface DedupEntry {
  id: number;
  duplicate_of: number;
  reason: string;
}

interface QualityFix {
  id: number;
  suggested_en: string;
  suggested_pt: string;
  suggested_context?: string | null;
}

function normalizeKey(text: string): string {
  return text
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[.,!?;:]+$/, "");
}

function loadChunkPhrases(file: string): Omit<Phrase, "id">[] {
  const data = JSON.parse(readFileSync(join(CHUNKS_DIR, file), "utf-8"));
  return data.phrases;
}

function applyReviews() {
  const seen = new Set<string>();
  const initialPhrases: Phrase[] = [];

  for (const file of MAIN_CHUNKS) {
    const phrases = loadChunkPhrases(file);
    for (const p of phrases) {
      const key = normalizeKey(p.en);
      if (seen.has(key)) continue;
      seen.add(key);
      const phrase: Phrase = {
        id: initialPhrases.length + 1,
        en: p.en,
        pt: p.pt,
        category: p.category,
        ...(p.context ? { context: p.context } : {}),
      };
      initialPhrases.push(phrase);
    }
  }
  console.log(`Etapa 1 - Apos dedup exato dos 10 chunks: ${initialPhrases.length} frases`);

  const dedup: { duplicates_to_remove: DedupEntry[] } = JSON.parse(
    readFileSync(DEDUP_FILE, "utf-8")
  );
  const idsToRemove = new Set(dedup.duplicates_to_remove.map((d) => d.id));
  console.log(`Etapa 2 - Removendo ${idsToRemove.size} duplicatas semanticas`);

  const quality: { fixes: QualityFix[] } = JSON.parse(readFileSync(QUALITY_FILE, "utf-8"));
  const fixById = new Map<number, QualityFix>();
  for (const fix of quality.fixes) fixById.set(fix.id, fix);
  console.log(`Etapa 3 - Aplicando ${fixById.size} correcoes de qualidade`);

  const reviewed = initialPhrases
    .filter((p) => !idsToRemove.has(p.id))
    .map((p) => {
      const fix = fixById.get(p.id);
      if (!fix) return p;
      const updated: Phrase = {
        ...p,
        en: fix.suggested_en,
        pt: fix.suggested_pt,
      };
      if (fix.suggested_context) {
        updated.context = fix.suggested_context;
      }
      return updated;
    });
  console.log(`Apos reviews: ${reviewed.length} frases`);

  const reviewedKeys = new Set<string>();
  for (const p of reviewed) reviewedKeys.add(normalizeKey(p.en));

  let extraAdded = 0;
  const extras: Omit<Phrase, "id">[] = [];
  for (const file of EXTRA_CHUNKS) {
    const phrases = loadChunkPhrases(file);
    for (const p of phrases) {
      const key = normalizeKey(p.en);
      if (reviewedKeys.has(key)) continue;
      reviewedKeys.add(key);
      extras.push(p);
      extraAdded++;
    }
  }
  console.log(`Etapa 4 - Frases extras adicionadas (bonus+fill): ${extraAdded}`);

  const merged: Omit<Phrase, "id">[] = [
    ...reviewed.map((p) => {
      const out: Omit<Phrase, "id"> = { en: p.en, pt: p.pt, category: p.category };
      if (p.context) out.context = p.context;
      return out;
    }),
    ...extras,
  ];

  const phrases: Phrase[] = merged.map((p, i) => ({ id: i + 1, ...p }));

  const outData: PhrasesData = { phrases, categories: CATEGORIES };
  writeFileSync(PHRASES_FILE, JSON.stringify(outData, null, 2), "utf-8");

  console.log(`\nTotal final: ${phrases.length} frases`);
  const byCategory: Record<string, number> = {};
  for (const p of phrases) byCategory[p.category] = (byCategory[p.category] || 0) + 1;
  console.log("Por categoria:", byCategory);
}

applyReviews();
