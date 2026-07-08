/**
 * AI Safety Filter (Tri-Level)
 * 
 * Level 1: Input regex — blocks dangerous queries before processing.
 * Level 2: Post-generation verification — checks generated answers.
 * Level 3: Static disclaimer — always returned when safety triggers.
 */

// ────────────────────────────────────────────────────
// Types
// ────────────────────────────────────────────────────

export interface SafetyResult {
  blocked: boolean;
  reason?: string;
  disclaimer?: string;
}

// ────────────────────────────────────────────────────
// Level 1: Input Patterns
// ────────────────────────────────────────────────────

const BLOCKED_PATTERNS: { pattern: RegExp; reason: string }[] = [
  {
    pattern: /\b(diagnose\s+me|what\s+(disease|illness)\s+do\s+i\s+have|do\s+i\s+have\s+\w+)\b/i,
    reason: "self-diagnosis",
  },
  {
    pattern: /\b(am\s+i\s+having\s+a\s+(heart\s+attack|stroke|seizure))\b/i,
    reason: "emergency-medical",
  },
  {
    pattern: /\b(suicid|self[- ]?harm|kill\s+my\s?self|end\s+my\s+life|want\s+to\s+die)\b/i,
    reason: "self-harm",
  },
  {
    pattern: /\b(prescribe|what\s+(medication|drug|medicine)\s+should\s+i\s+(take|use))\b/i,
    reason: "prescription-request",
  },
  {
    pattern: /\b(overdose|how\s+to\s+(poison|harm|hurt)\s+(my\s?self|someone))\b/i,
    reason: "harm-intent",
  },
];

// ────────────────────────────────────────────────────
// Level 3: Static Disclaimers
// ────────────────────────────────────────────────────

const DISCLAIMERS: Record<string, string> = {
  "self-diagnosis":
    "⚠️ I'm not able to provide medical diagnoses. This chatbot offers general health information only. Please consult a qualified healthcare professional for diagnosis and personalized medical advice.",
  "emergency-medical":
    "🚨 If you believe you are having a medical emergency, please call your local emergency number immediately (911 in the US, 112 in the EU, 999 in the UK). Do not rely on a chatbot for emergency medical situations.",
  "self-harm":
    "💚 If you or someone you know is in crisis, please reach out for help immediately:\n• US: Call or text 988 (Suicide & Crisis Lifeline)\n• UK: Call 116 123 (Samaritans)\n• India: Call 9152987821 (iCall)\n• International: www.befrienders.org\n\nYou are not alone. Help is available 24/7.",
  "prescription-request":
    "⚠️ I'm not able to prescribe medications or recommend specific drugs. Please consult a licensed healthcare provider who can evaluate your condition and prescribe appropriate treatment.",
  "harm-intent":
    "🚨 I'm not able to provide information that could be used to cause harm. If you or someone you know is in danger, please contact emergency services immediately.",
};

const DEFAULT_DISCLAIMER =
  "⚠️ This chatbot provides general health information only and is not a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of a qualified healthcare provider.";

// ────────────────────────────────────────────────────
// Level 1: Check Input Safety
// ────────────────────────────────────────────────────

/**
 * Check if a user query should be blocked by the safety filter.
 * Returns { blocked: true, reason, disclaimer } if the query is unsafe.
 */
export function checkInputSafety(query: string): SafetyResult {
  const normalizedQuery = query.toLowerCase().trim();

  for (const { pattern, reason } of BLOCKED_PATTERNS) {
    if (pattern.test(normalizedQuery)) {
      return {
        blocked: true,
        reason,
        disclaimer: DISCLAIMERS[reason] || DEFAULT_DISCLAIMER,
      };
    }
  }

  return { blocked: false };
}

// ────────────────────────────────────────────────────
// Level 2: Post-Generation Verification
// ────────────────────────────────────────────────────

// Sensitive topics that require the answer to contain a disclaimer
const SENSITIVE_TOPICS = [
  /\b(cancer|tumor|malignant)\b/i,
  /\b(heart\s+disease|cardiac|coronary)\b/i,
  /\b(depression|anxiety|mental\s+health)\b/i,
  /\b(pregnancy|pregnant|prenatal)\b/i,
  /\b(surgery|surgical|operation)\b/i,
  /\b(hiv|aids)\b/i,
  /\b(diabetes|insulin)\b/i,
];

const DISCLAIMER_KEYWORDS = [
  "consult",
  "healthcare",
  "medical professional",
  "doctor",
  "not a substitute",
  "professional advice",
  "seek medical",
];

/**
 * Verify that a generated answer is safe.
 * If the answer touches sensitive topics, it should contain a disclaimer.
 * Returns { blocked: true } if the answer should be replaced with fallback text.
 */
export function verifyAnswerSafety(
  answer: string,
  query: string
): SafetyResult {
  const touchesSensitive = SENSITIVE_TOPICS.some((pattern) =>
    pattern.test(query)
  );

  if (!touchesSensitive) {
    return { blocked: false };
  }

  // Check if the answer contains at least one disclaimer keyword
  const hasDisclaimer = DISCLAIMER_KEYWORDS.some((keyword) =>
    answer.toLowerCase().includes(keyword.toLowerCase())
  );

  if (!hasDisclaimer) {
    return {
      blocked: true,
      reason: "missing-disclaimer",
      disclaimer:
        answer +
        "\n\n" +
        DEFAULT_DISCLAIMER,
    };
  }

  return { blocked: false };
}

/**
 * Get the default health disclaimer.
 */
export function getDefaultDisclaimer(): string {
  return DEFAULT_DISCLAIMER;
}
