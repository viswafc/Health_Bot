/**
 * Query Logger (In-Memory)
 * 
 * Tracks query statistics for the admin dashboard.
 * Resets on server restart.
 */

// ────────────────────────────────────────────────────
// Types
// ────────────────────────────────────────────────────

interface QueryLog {
  timestamp: number;
  query: string;
  cached: boolean;
  safetyBlocked: boolean;
  latencyMs: number;
  userId?: string;
}

interface DayCount {
  date: string;  // YYYY-MM-DD
  count: number;
}

export interface AdminStats {
  totalQueries: number;
  cacheHits: number;
  safetyBlocks: number;
  averageLatencyMs: number;
  queriesByDay: DayCount[];
  safeVsBlocked: {
    safe: number;
    blocked: number;
  };
}

// ────────────────────────────────────────────────────
// Storage
// ────────────────────────────────────────────────────

const logs: QueryLog[] = [];

// ────────────────────────────────────────────────────
// Logging
// ────────────────────────────────────────────────────

/**
 * Log a query event.
 */
export function logQuery(entry: {
  query: string;
  cached: boolean;
  safetyBlocked: boolean;
  latencyMs: number;
  userId?: string;
}): void {
  logs.push({
    ...entry,
    timestamp: Date.now(),
  });

  // Keep only last 10,000 entries to prevent memory growth
  if (logs.length > 10000) {
    logs.splice(0, logs.length - 10000);
  }
}

// ────────────────────────────────────────────────────
// Aggregation
// ────────────────────────────────────────────────────

/**
 * Get aggregated stats for the admin dashboard.
 */
export function getStats(): AdminStats {
  const totalQueries = logs.length;
  const cacheHits = logs.filter((l) => l.cached).length;
  const safetyBlocks = logs.filter((l) => l.safetyBlocked).length;

  const totalLatency = logs.reduce((sum, l) => sum + l.latencyMs, 0);
  const averageLatencyMs =
    totalQueries > 0 ? Math.round(totalLatency / totalQueries) : 0;

  // Queries by day (last 7 days)
  const now = new Date();
  const queriesByDay: DayCount[] = [];

  for (let i = 6; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split("T")[0];

    const count = logs.filter((l) => {
      const logDate = new Date(l.timestamp).toISOString().split("T")[0];
      return logDate === dateStr;
    }).length;

    queriesByDay.push({ date: dateStr, count });
  }

  return {
    totalQueries,
    cacheHits,
    safetyBlocks,
    averageLatencyMs,
    queriesByDay,
    safeVsBlocked: {
      safe: totalQueries - safetyBlocks,
      blocked: safetyBlocks,
    },
  };
}
