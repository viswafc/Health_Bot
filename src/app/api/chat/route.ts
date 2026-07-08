/**
 * Chat API Route — 8-Step Pipeline
 * 
 * POST /api/chat
 * Accepts { query: string, language?: string } and JWT token.
 * 
 * Pipeline:
 * 1. Translation (if non-English)
 * 2. Safety filter
 * 3. Cache check
 * 4. Vector retrieval (cosine similarity)
 * 5. LLM generation (Gemini Flash or fallback)
 * 6. Post-processing (safety verification)
 * 7. Translation back (if non-English)
 * 8. Cache & log
 */

import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { checkInputSafety, verifyAnswerSafety, getDefaultDisclaimer } from "@/lib/safety";
import { getCached, setCache, type CachedResponse } from "@/lib/cache";
import { searchSimilar, buildContext, getQueryEmbedding } from "@/lib/embeddings";
import { generateWithGemini, isGeminiConfigured } from "@/lib/gemini";
import { translateText } from "@/lib/translate";
import { checkRateLimit, getRemainingTokens } from "@/lib/rate-limiter";
import { logQuery } from "@/lib/logger";

// Removed simpleQueryVector in favor of real embeddings from Transformers.js

export async function POST(request: NextRequest) {
  const startTime = Date.now();

  try {
    // ── Auth Check ──────────────────────────────────
    const authHeader = request.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const token = authHeader.split(" ")[1];
    const payload = verifyToken(token);

    if (!payload) {
      return NextResponse.json(
        { error: "Invalid or expired token." },
        { status: 401 }
      );
    }

    // ── Rate Limiting ───────────────────────────────
    if (!checkRateLimit(payload.userId)) {
      const remaining = getRemainingTokens(payload.userId);
      return NextResponse.json(
        {
          error: "Rate limit exceeded. Please wait before sending more queries.",
          retryAfter: 60,
        },
        {
          status: 429,
          headers: { "X-RateLimit-Remaining": String(remaining) },
        }
      );
    }

    // ── Parse Request ───────────────────────────────
    const body = await request.json();
    const { query, language = "en" } = body;

    if (!query || typeof query !== "string" || query.trim().length === 0) {
      return NextResponse.json(
        { error: "Query is required." },
        { status: 400 }
      );
    }

    const trimmedQuery = query.trim();

    // ── Step 1: Translation ─────────────────────────
    let englishQuery = trimmedQuery;
    if (language !== "en") {
      englishQuery = await translateText(trimmedQuery, language, "en");
    }

    // ── Step 1.5: Quick Greetings Check ─────────────
    const lowerQuery = englishQuery.toLowerCase().replace(/[^a-z\s]/g, "").trim();
    const greetings = ["hi", "hello", "hey", "good morning", "good afternoon", "good evening"];
    const thanks = ["thanks", "thank you", "ok thanks", "okay thanks", "thanks a lot", "ok", "okay", "alright", "got it"];
    
    if (greetings.includes(lowerQuery)) {
      let answer = "Hello! I am your Public Health Assistant. How can I help you today?";
      if (language !== "en") answer = await translateText(answer, "en", language);
      return NextResponse.json({ answer, sources: [], cached: false, safetyBlocked: false, latency: Date.now() - startTime });
    }
    
    if (thanks.includes(lowerQuery)) {
      let answer = "You're very welcome! If you have any other questions about health, diseases, or prevention, feel free to ask.";
      if (language !== "en") answer = await translateText(answer, "en", language);
      return NextResponse.json({ answer, sources: [], cached: false, safetyBlocked: false, latency: Date.now() - startTime });
    }

    // ── Step 2: Safety Filter ───────────────────────
    const safetyResult = checkInputSafety(englishQuery);
    if (safetyResult.blocked) {
      const latency = Date.now() - startTime;

      logQuery({
        query: trimmedQuery,
        cached: false,
        safetyBlocked: true,
        latencyMs: latency,
        userId: payload.userId,
      });

      let disclaimerResponse = safetyResult.disclaimer || getDefaultDisclaimer();

      // Translate disclaimer back if needed
      if (language !== "en") {
        disclaimerResponse = await translateText(disclaimerResponse, "en", language);
      }

      return NextResponse.json({
        answer: disclaimerResponse,
        sources: [],
        cached: false,
        safetyBlocked: true,
        latency,
      });
    }

    // ── Step 3: Cache Check ─────────────────────────
    const cached = getCached(englishQuery);
    if (cached) {
      const latency = Date.now() - startTime;

      logQuery({
        query: trimmedQuery,
        cached: true,
        safetyBlocked: false,
        latencyMs: latency,
        userId: payload.userId,
      });

      let answer = cached.answer;
      if (language !== "en") {
        answer = await translateText(answer, "en", language);
      }

      return NextResponse.json({
        answer,
        sources: cached.sources,
        cached: true,
        safetyBlocked: false,
        latency,
      });
    }

    // ── Step 4: Vector Retrieval ─────────────────────
    const queryVector = await getQueryEmbedding(englishQuery);
    const searchResults = searchSimilar(queryVector, 3);
    const context = buildContext(searchResults);

    const sources = searchResults.map((r) => ({
      id: r.id,
      text: r.text,
      source: r.source,
      score: Math.round(r.score * 1000) / 1000,
    }));

    // ── Step 5: Generation ──────────────────────────
    let answer: string;

    if (isGeminiConfigured()) {
      const geminiAnswer = await generateWithGemini(englishQuery, context);
      if (geminiAnswer) {
        answer = geminiAnswer;
      } else {
        // Gemini failed — fall back to top chunk
        answer = formatFallbackAnswer(searchResults);
      }
    } else {
      // No Gemini API key — use retrieval-only answer
      answer = formatFallbackAnswer(searchResults);
    }

    // ── Step 6: Post-processing ─────────────────────
    const postCheck = verifyAnswerSafety(answer, englishQuery);
    if (postCheck.blocked && postCheck.disclaimer) {
      // The disclaimer contains the answer + appended warning
      answer = postCheck.disclaimer;
    }

    // ── Step 7: Translate Back ──────────────────────
    let finalAnswer = answer;
    if (language !== "en") {
      finalAnswer = await translateText(answer, "en", language);
    }

    // ── Step 8: Cache & Log ─────────────────────────
    const latency = Date.now() - startTime;

    const cacheEntry: CachedResponse = {
      answer,
      sources,
      latency,
    };
    setCache(englishQuery, cacheEntry);

    logQuery({
      query: trimmedQuery,
      cached: false,
      safetyBlocked: false,
      latencyMs: latency,
      userId: payload.userId,
    });

    return NextResponse.json({
      answer: finalAnswer,
      sources,
      cached: false,
      safetyBlocked: false,
      latency,
    });
  } catch (err) {
    console.error("Chat API error:", err);
    const latency = Date.now() - startTime;

    return NextResponse.json(
      {
        error: "An error occurred while processing your query. Please try again.",
        latency,
      },
      { status: 500 }
    );
  }
}

// ────────────────────────────────────────────────────
// Helpers
// ────────────────────────────────────────────────────

function formatFallbackAnswer(
  results: Array<{ id: string; text: string; source: string; score: number }>
): string {
  if (results.length === 0) {
    return "I don't have enough information in my knowledge base to answer this question. Please consult a healthcare professional for accurate medical advice.";
  }

  const topResult = results[0];
  
  // If the similarity score is too low, it's likely chit-chat or unrelated
  if (topResult.score < 0.25) {
    return "I am a public health chatbot. I can answer questions about diseases, symptoms, and prevention, but I might not understand general conversation. How can I help you with your health questions today?";
  }

  let answer = topResult.text;

  // Add source citation
  answer += `\n\n**Source:** ${topResult.source}`;

  // Add disclaimer
  answer += `\n\n${getDefaultDisclaimer()}`;

  return answer;
}
