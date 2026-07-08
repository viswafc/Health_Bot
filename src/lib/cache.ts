/**
 * Cache Module
 * 
 * In-memory cache using node-cache with TTL of 10 minutes
 * and a maximum of 100 entries.
 */

import NodeCache from "node-cache";

// TTL: 10 minutes (600 seconds), check period: 120 seconds
const cache = new NodeCache({
  stdTTL: 600,
  checkperiod: 120,
  maxKeys: 100,
  useClones: false,
});

export interface CachedResponse {
  answer: string;
  sources: Array<{
    id: string;
    text: string;
    source: string;
    score: number;
  }>;
  latency: number;
}

/**
 * Normalize a query string for use as a cache key.
 * Lowercases, trims, and removes extra whitespace.
 */
function normalizeKey(query: string): string {
  return query.toLowerCase().trim().replace(/\s+/g, " ");
}

/**
 * Get a cached response for a query.
 */
export function getCached(query: string): CachedResponse | undefined {
  const key = normalizeKey(query);
  return cache.get<CachedResponse>(key);
}

/**
 * Store a response in the cache.
 */
export function setCache(query: string, response: CachedResponse): void {
  const key = normalizeKey(query);
  cache.set(key, response);
}

/**
 * Get cache statistics.
 */
export function getCacheStats() {
  return cache.getStats();
}
