"use client";

/**
 * Admin Charts Component
 * 
 * Bar chart: queries over the last 7 days.
 * Pie chart: safe vs. blocked prompts.
 * Uses Recharts for data visualization.
 */

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

interface DayCount {
  date: string;
  count: number;
}

interface AdminChartsProps {
  queriesByDay: DayCount[];
  safeVsBlocked: {
    safe: number;
    blocked: number;
  };
}

const PIE_COLORS = ["#10b981", "#ef4444"];

export default function AdminCharts({
  queriesByDay,
  safeVsBlocked,
}: AdminChartsProps) {
  // Format dates for display
  const barData = queriesByDay.map((d) => ({
    date: new Date(d.date).toLocaleDateString("en", {
      month: "short",
      day: "numeric",
    }),
    queries: d.count,
  }));

  const pieData = [
    { name: "Safe", value: safeVsBlocked.safe },
    { name: "Blocked", value: safeVsBlocked.blocked },
  ];

  const hasPieData = safeVsBlocked.safe + safeVsBlocked.blocked > 0;

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(350px, 1fr))",
        gap: "1.5rem",
      }}
    >
      {/* Bar Chart — Queries per Day */}
      <div className="glass-card" style={{ padding: "1.5rem" }}>
        <h3
          style={{
            fontSize: "1rem",
            fontWeight: 600,
            color: "var(--color-text-secondary)",
            marginBottom: "1.25rem",
          }}
        >
          📈 Queries — Last 7 Days
        </h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={barData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
            <XAxis
              dataKey="date"
              stroke="var(--color-text-muted)"
              fontSize={12}
              tickLine={false}
            />
            <YAxis
              stroke="var(--color-text-muted)"
              fontSize={12}
              tickLine={false}
              allowDecimals={false}
            />
            <Tooltip
              contentStyle={{
                background: "var(--color-bg-tertiary)",
                border: "1px solid var(--color-glass-border)",
                borderRadius: "8px",
                color: "var(--color-text-primary)",
                fontSize: "0.85rem",
              }}
            />
            <Bar
              dataKey="queries"
              fill="url(#barGradient)"
              radius={[6, 6, 0, 0]}
              maxBarSize={50}
            />
            <defs>
              <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0ea5e9" />
                <stop offset="100%" stopColor="#8b5cf6" />
              </linearGradient>
            </defs>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Pie Chart — Safe vs Blocked */}
      <div className="glass-card" style={{ padding: "1.5rem" }}>
        <h3
          style={{
            fontSize: "1rem",
            fontWeight: 600,
            color: "var(--color-text-secondary)",
            marginBottom: "1.25rem",
          }}
        >
          🛡️ Safe vs. Blocked Prompts
        </h3>
        {hasPieData ? (
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={5}
                dataKey="value"
                label={({ name, percent }) =>
                  `${name}: ${(percent * 100).toFixed(0)}%`
                }
                labelLine={false}
              >
                {pieData.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={PIE_COLORS[index % PIE_COLORS.length]}
                    stroke="transparent"
                  />
                ))}
              </Pie>
              <Legend
                wrapperStyle={{
                  color: "var(--color-text-secondary)",
                  fontSize: "0.85rem",
                }}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--color-bg-tertiary)",
                  border: "1px solid var(--color-glass-border)",
                  borderRadius: "8px",
                  color: "var(--color-text-primary)",
                  fontSize: "0.85rem",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div
            style={{
              height: 250,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--color-text-muted)",
              fontSize: "0.9rem",
            }}
          >
            No data yet — send some queries first!
          </div>
        )}
      </div>
    </div>
  );
}
