/**
 * Embeddings Search Module
 * 
 * Loads pre-computed embeddings and health documents from JSON files.
 * Provides vector similarity search using cosine similarity.
 */

import { readFileSync } from "fs";
import path from "path";
import { cosineSimilarity } from "./cosine";
import { pipeline } from "@huggingface/transformers";

// ────────────────────────────────────────────────────
// Types
// ────────────────────────────────────────────────────

interface HealthDoc {
  id: string;
  text: string;
  source: string;
}

interface EmbeddingEntry {
  id: string;
  vector: number[];
}

export interface SearchResult {
  id: string;
  text: string;
  source: string;
  score: number;
}

// ────────────────────────────────────────────────────
// Data Loading (lazy singleton)
// ────────────────────────────────────────────────────

let healthDocs: HealthDoc[] | null = null;
let embeddings: EmbeddingEntry[] | null = null;

function loadData(): { docs: HealthDoc[]; embeds: EmbeddingEntry[] } {
  if (healthDocs && embeddings) {
    return { docs: healthDocs, embeds: embeddings };
  }

  const docsPath = path.join(process.cwd(), "data", "health_docs.json");
  const embedPath = path.join(process.cwd(), "data", "embeddings.json");

  try {
    healthDocs = JSON.parse(readFileSync(docsPath, "utf-8")) as HealthDoc[];
    console.log(`📚 Loaded ${healthDocs.length} health documents.`);
  } catch (err) {
    console.error("❌ Failed to load health_docs.json:", err);
    healthDocs = [];
  }

  try {
    embeddings = JSON.parse(readFileSync(embedPath, "utf-8")) as EmbeddingEntry[];
    console.log(`🔢 Loaded ${embeddings.length} embeddings.`);
  } catch (err) {
    console.warn("⚠️  No embeddings.json found. Run: npm run generate-embeddings");
    embeddings = [];
  }

  return { docs: healthDocs, embeds: embeddings };
}

// ────────────────────────────────────────────────────
// Search
// ────────────────────────────────────────────────────

let extractorPipeline: any = null;

/**
 * Generate a real semantic embedding vector for a query using Xenova/all-MiniLM-L6-v2.
 */
export async function getQueryEmbedding(text: string): Promise<number[]> {
  if (!extractorPipeline) {
    extractorPipeline = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2");
  }
  const output = await extractorPipeline(text, { pooling: "mean", normalize: true });
  return Array.from(output.data);
}

/**
 * Search for the top-K most similar health documents given a query embedding vector.
 */
export function searchSimilar(
  queryVector: number[],
  topK: number = 3
): SearchResult[] {
  const { docs, embeds } = loadData();

  if (embeds.length === 0) {
    // No embeddings available — return first K docs as fallback
    console.warn("⚠️  No embeddings loaded — returning first documents as fallback.");
    return docs.slice(0, topK).map((doc) => ({
      ...doc,
      score: 0,
    }));
  }

  // Compute similarity scores
  const scored = embeds
    .map((entry) => {
      const doc = docs.find((d) => d.id === entry.id);
      if (!doc) return null;

      const score = cosineSimilarity(queryVector, entry.vector);
      return { ...doc, score };
    })
    .filter((item): item is SearchResult => item !== null);

  // Sort by score (descending) and return top-K
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topK);
}

/**
 * Get all health documents (for display/reference).
 */
export function getAllDocs(): HealthDoc[] {
  const { docs } = loadData();
  return docs;
}

/**
 * Build a context string from search results for LLM prompting.
 */
export function buildContext(results: SearchResult[]): string {
  return results
    .map(
      (r, i) =>
        `[Source ${i + 1}: ${r.source}]\n${r.text}`
    )
    .join("\n\n---\n\n");
}
