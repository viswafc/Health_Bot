/**
 * Translation Module
 * 
 * Supports LibreTranslate (free, default) and Google Translate (optional).
 * Gracefully falls back to returning original text if translation fails
 * or if running offline.
 */

const LIBRETRANSLATE_URL =
  process.env.LIBRETRANSLATE_URL || "https://libretranslate.com";
const GOOGLE_TRANSLATE_KEY = process.env.GOOGLE_TRANSLATE_API_KEY;

// Supported languages with their codes
export const SUPPORTED_LANGUAGES: Record<string, string> = {
  en: "English",
  es: "Spanish",
  fr: "French",
  hi: "Hindi",
  ar: "Arabic",
  zh: "Chinese",
  pt: "Portuguese",
  de: "German",
  ja: "Japanese",
  ko: "Korean",
};

/**
 * Translate text between languages.
 * Returns the original text if translation fails or is unavailable.
 */
export async function translateText(
  text: string,
  sourceLang: string,
  targetLang: string
): Promise<string> {
  // No translation needed if source and target are the same
  if (sourceLang === targetLang) return text;

  // Try Google Translate first if configured
  if (GOOGLE_TRANSLATE_KEY) {
    const result = await tryGoogleTranslate(text, sourceLang, targetLang);
    if (result) return result;
  }

  // Try LibreTranslate
  const result = await tryLibreTranslate(text, sourceLang, targetLang);
  if (result) return result;

  // Fallback: return original text
  console.warn(
    `⚠️  Translation unavailable (${sourceLang} → ${targetLang}). Returning original text.`
  );
  return text;
}

/**
 * Attempt translation using LibreTranslate.
 */
async function tryLibreTranslate(
  text: string,
  source: string,
  target: string
): Promise<string | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000); // 5s timeout

    const response = await fetch(`${LIBRETRANSLATE_URL}/translate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        q: text,
        source,
        target,
        format: "text",
      }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!response.ok) return null;

    const data = await response.json();
    return data.translatedText || null;
  } catch {
    // Network error or timeout — likely offline
    return null;
  }
}

/**
 * Attempt translation using Google Cloud Translation API.
 */
async function tryGoogleTranslate(
  text: string,
  source: string,
  target: string
): Promise<string | null> {
  try {
    const url = `https://translation.googleapis.com/language/translate/v2?key=${GOOGLE_TRANSLATE_KEY}`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        q: text,
        source,
        target,
        format: "text",
      }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!response.ok) return null;

    const data = await response.json();
    return data.data?.translations?.[0]?.translatedText || null;
  } catch {
    return null;
  }
}
