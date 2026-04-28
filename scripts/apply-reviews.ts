/**
 * Pipeline de consolidacao das frases (idempotente):
 * 1. Le os 10 chunks principais e dedupa exatamente
 * 2. Aplica dedup-report.json se existir (duplicatas semanticas)
 * 3. Aplica quality-report.json se existir (correcoes de texto)
 * 4. Renumera IDs e grava data/phrases.json
 *
 * Execute com: bun run scripts/apply-reviews.ts
 */

import { existsSync, readdirSync, readFileSync, writeFileSync } from "fs";
import { join } from "path";
import type { Phrase, PhraseCategory, PhrasesData } from "../types/phrase";

const CHUNKS_DIR = "./data/phrases-chunks";
const PHRASES_FILE = "./data/phrases.json";
const DEDUP_FILE = "./data/dedup-report.json";
const QUALITY_FILE = "./data/quality-report.json";

const CATEGORIES: PhraseCategory[] = [
  { id: "airport", name: "Aeroporto", color: "#06b6d4" },
  { id: "hotel", name: "Hotel", color: "#8b5cf6" },
  { id: "restaurant", name: "Restaurante", color: "#f97316" },
  { id: "transport", name: "Transporte", color: "#22c55e" },
  { id: "shopping", name: "Compras", color: "#84cc16" },
  { id: "small_talk", name: "Conversa", color: "#ec4899" },
  { id: "directions", name: "Direções", color: "#6366f1" },
  { id: "emergency", name: "Emergência", color: "#ef4444" },
  { id: "daily", name: "Dia a dia", color: "#14b8a6" },
  { id: "attractions", name: "Atrações", color: "#f59e0b" },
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
  const chunkFiles = readdirSync(CHUNKS_DIR)
    .filter((f) => f.endsWith(".json"))
    .sort();

  const seen = new Set<string>();
  const initialPhrases: Phrase[] = [];

  for (const file of chunkFiles) {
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
  console.log(`Etapa 1 - Chunks: ${chunkFiles.length}`);
  console.log(`Etapa 1 - Apos dedup exato: ${initialPhrases.length} frases`);

  let reviewed: Phrase[] = initialPhrases;

  if (existsSync(DEDUP_FILE)) {
    const dedup: { duplicates_to_remove: DedupEntry[] } = JSON.parse(
      readFileSync(DEDUP_FILE, "utf-8")
    );
    const idsToRemove = new Set(dedup.duplicates_to_remove.map((d) => d.id));
    console.log(`Etapa 2 - Removendo ${idsToRemove.size} duplicatas semanticas`);
    reviewed = reviewed.filter((p) => !idsToRemove.has(p.id));
  } else {
    console.log("Etapa 2 - dedup-report.json nao existe, pulando");
  }

  if (existsSync(QUALITY_FILE)) {
    const quality: { fixes: QualityFix[] } = JSON.parse(readFileSync(QUALITY_FILE, "utf-8"));
    const fixById = new Map<number, QualityFix>();
    for (const fix of quality.fixes) fixById.set(fix.id, fix);
    console.log(`Etapa 3 - Aplicando ${fixById.size} correcoes de qualidade`);
    reviewed = reviewed.map((p) => {
      const fix = fixById.get(p.id);
      if (!fix) return p;
      const updated: Phrase = {
        ...p,
        en: fix.suggested_en,
        pt: fix.suggested_pt,
      };
      if (fix.suggested_context) updated.context = fix.suggested_context;
      return updated;
    });
  } else {
    console.log("Etapa 3 - quality-report.json nao existe, pulando");
  }

  const phrases: Phrase[] = reviewed.map((p, i) => ({
    id: i + 1,
    en: p.en,
    pt: p.pt,
    category: p.category,
    ...(p.context ? { context: p.context } : {}),
  }));

  const outData: PhrasesData = { phrases, categories: CATEGORIES };
  writeFileSync(PHRASES_FILE, JSON.stringify(outData, null, 2), "utf-8");

  console.log(`\nTotal final: ${phrases.length} frases`);
  const byCategory: Record<string, number> = {};
  for (const p of phrases) byCategory[p.category] = (byCategory[p.category] || 0) + 1;
  console.log("Por categoria:", byCategory);
}

applyReviews();
