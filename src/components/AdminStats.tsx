"use client";

/**
 * Admin Stats Cards
 * 
 * Displays 4 key metrics as glassmorphism cards.
 */

interface AdminStatsProps {
  totalQueries: number;
  cacheHits: number;
  safetyBlocks: number;
  averageLatencyMs: number;
}

export default function AdminStats({
  totalQueries,
  cacheHits,
  safetyBlocks,
  averageLatencyMs,
}: AdminStatsProps) {
  const stats = [
    {
      label: "Total Queries",
      value: totalQueries.toLocaleString(),
      icon: "📊",
      color: "blue",
    },
    {
      label: "Cache Hits",
      value: cacheHits.toLocaleString(),
      icon: "⚡",
      color: "green",
    },
    {
      label: "Safety Blocks",
      value: safetyBlocks.toLocaleString(),
      icon: "🛡️",
      color: "amber",
    },
    {
      label: "Avg Latency",
      value: `${averageLatencyMs}ms`,
      icon: "⏱️",
      color: "purple",
    },
  ];

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
        gap: "1rem",
      }}
    >
      {stats.map((stat) => (
        <div key={stat.label} className={`glass-card stat-card ${stat.color}`}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "0.75rem",
            }}
          >
            <span
              style={{
                fontSize: "0.85rem",
                color: "var(--color-text-secondary)",
                fontWeight: 500,
              }}
            >
              {stat.label}
            </span>
            <span style={{ fontSize: "1.25rem" }}>{stat.icon}</span>
          </div>
          <div className="stat-value">{stat.value}</div>
        </div>
      ))}
    </div>
  );
}
