/**
 * Rate Limiter (Token Bucket)
 * 
 * In-memory per-user rate limiting.
 * Max 10 requests per minute per user.
 */

interface Bucket {
  tokens: number;
  lastRefill: number;
}

const buckets = new Map<string, Bucket>();

// Configuration
const MAX_TOKENS = 10;       // Max requests per window
const REFILL_RATE = 10;      // Tokens restored per minute
const REFILL_INTERVAL = 60000; // 1 minute in ms

/**
 * Check if a user is rate-limited. Consumes one token if allowed.
 * 
 * @param userId - Unique user identifier
 * @returns true if the request is allowed, false if rate-limited
 */
export function checkRateLimit(userId: string): boolean {
  const now = Date.now();
  let bucket = buckets.get(userId);

  if (!bucket) {
    // New user — give full bucket
    bucket = { tokens: MAX_TOKENS, lastRefill: now };
    buckets.set(userId, bucket);
  }

  // Refill tokens based on elapsed time
  const elapsed = now - bucket.lastRefill;
  const refillAmount = Math.floor((elapsed / REFILL_INTERVAL) * REFILL_RATE);

  if (refillAmount > 0) {
    bucket.tokens = Math.min(MAX_TOKENS, bucket.tokens + refillAmount);
    bucket.lastRefill = now;
  }

  // Check if user has tokens remaining
  if (bucket.tokens <= 0) {
    return false;
  }

  // Consume one token
  bucket.tokens -= 1;
  return true;
}

/**
 * Get remaining tokens for a user (for response headers).
 */
export function getRemainingTokens(userId: string): number {
  const bucket = buckets.get(userId);
  return bucket?.tokens ?? MAX_TOKENS;
}
