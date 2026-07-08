"use client";

/**
 * Admin Dashboard Page
 * 
 * Protected route showing real-time stats and charts.
 * Requires admin role — redirects to login if unauthorized.
 */

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import AdminStats from "@/components/AdminStats";
import AdminCharts from "@/components/AdminCharts";
import Toast from "@/components/Toast";

interface Stats {
  totalQueries: number;
  cacheHits: number;
  safetyBlocks: number;
  averageLatencyMs: number;
  queriesByDay: Array<{ date: string; count: number }>;
  safeVsBlocked: { safe: number; blocked: number };
}

export default function AdminPage() {
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{
    message: string;
    type: "error" | "success";
  } | null>(null);

  const fetchStats = useCallback(async () => {
    const token = localStorage.getItem("health-chatbot-token");
    if (!token) {
      router.push("/login");
      return;
    }

    try {
      const response = await fetch("/api/admin/stats", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401 || response.status === 403) {
        setToast({
          message: "Admin access required. Redirecting...",
          type: "error",
        });
        setTimeout(() => router.push("/login"), 1500);
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to fetch stats");
      }

      const data = await response.json();
      setStats(data);
    } catch {
      setToast({ message: "Failed to load dashboard data.", type: "error" });
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchStats();

    // Auto-refresh every 10 seconds
    const interval = setInterval(fetchStats, 10000);
    return () => clearInterval(interval);
  }, [fetchStats]);

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            textAlign: "center",
            color: "var(--color-text-secondary)",
          }}
        >
          <div
            style={{ fontSize: "2rem", marginBottom: "1rem" }}
            className="loading-dots"
          >
            <span />
            <span />
            <span />
          </div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        maxWidth: "1100px",
        margin: "0 auto",
        padding: "1.5rem",
      }}
    >
      {/* Header */}
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "2rem",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <div>
          <h1
            style={{
              fontSize: "1.75rem",
              fontWeight: 700,
              background: "var(--gradient-primary)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              marginBottom: "0.25rem",
            }}
          >
            📊 Admin Dashboard
          </h1>
          <p
            style={{
              fontSize: "0.85rem",
              color: "var(--color-text-muted)",
            }}
          >
            Real-time chatbot analytics • Auto-refreshes every 10s
          </p>
        </div>

        <div style={{ display: "flex", gap: "0.75rem" }}>
          <a
            href="/"
            style={{
              fontSize: "0.85rem",
              color: "var(--color-primary-light)",
              textDecoration: "none",
              padding: "0.5rem 1rem",
              border: "1px solid var(--color-glass-border)",
              borderRadius: "var(--radius-sm)",
            }}
          >
            💬 Back to Chat
          </a>
          <button
            onClick={fetchStats}
            style={{
              fontSize: "0.85rem",
              color: "var(--color-text-secondary)",
              background: "var(--color-bg-tertiary)",
              border: "1px solid var(--color-glass-border)",
              borderRadius: "var(--radius-sm)",
              padding: "0.5rem 1rem",
              cursor: "pointer",
            }}
          >
            🔄 Refresh
          </button>
        </div>
      </header>

      {stats ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {/* Stats Cards */}
          <AdminStats
            totalQueries={stats.totalQueries}
            cacheHits={stats.cacheHits}
            safetyBlocks={stats.safetyBlocks}
            averageLatencyMs={stats.averageLatencyMs}
          />

          {/* Charts */}
          <AdminCharts
            queriesByDay={stats.queriesByDay}
            safeVsBlocked={stats.safeVsBlocked}
          />
        </div>
      ) : (
        <div
          className="glass-card"
          style={{
            padding: "3rem",
            textAlign: "center",
            color: "var(--color-text-secondary)",
          }}
        >
          <p style={{ fontSize: "1.25rem", marginBottom: "0.5rem" }}>📭</p>
          <p>No data available yet. Start chatting to see analytics here!</p>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
