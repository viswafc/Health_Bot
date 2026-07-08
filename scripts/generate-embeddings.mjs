/**
 * Embedding Generation Script
 * 
 * Generates embeddings for all health documents using the
 * Xenova/all-MiniLM-L6-v2 model via @huggingface/transformers.
 * 
 * Usage: npm run generate-embeddings
 *   or:  node scripts/generate-embeddings.mjs
 * 
 * This reads data/health_docs.json and outputs data/embeddings.json
 */

import { pipeline } from "@huggingface/transformers";
import { readFileSync, writeFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT = join(__dirname, "..");

async function main() {
  console.log("📚 Loading health documents...");
  const docsPath = join(ROOT, "data", "health_docs.json");
  const docs = JSON.parse(readFileSync(docsPath, "utf-8"));
  console.log(`   Found ${docs.length} documents.`);

  console.log("🤖 Loading embedding model (Xenova/all-MiniLM-L6-v2)...");
  console.log("   (First run will download ~23MB model – subsequent runs use cache)");
  
  const extractor = await pipeline(
    "feature-extraction",
    "Xenova/all-MiniLM-L6-v2"
  );

  console.log("🔢 Generating embeddings...");
  const embeddings = [];

  for (const doc of docs) {
    process.stdout.write(`   Processing: ${doc.id}... `);
    
    // Generate embedding for the document text
    const output = await extractor(doc.text, {
      pooling: "mean",
      normalize: true,
    });

    // Convert to plain array
    const vector = Array.from(output.data);
    
    embeddings.push({
      id: doc.id,
      vector: vector,
    });

    console.log(`✓ (${vector.length} dims)`);
  }

  // Write embeddings to file
  const outputPath = join(ROOT, "data", "embeddings.json");
  writeFileSync(outputPath, JSON.stringify(embeddings, null, 2));
  
  console.log(`\n✅ Successfully generated ${embeddings.length} embeddings.`);
  console.log(`   Output: ${outputPath}`);
  console.log(`   Vector dimensions: ${embeddings[0]?.vector.length || 0}`);
}

main().catch((err) => {
  console.error("❌ Error generating embeddings:", err);
  process.exit(1);
});
