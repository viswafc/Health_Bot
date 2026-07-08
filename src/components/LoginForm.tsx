"use client";

/**
 * Login Form Component
 * 
 * Email + password form with error display.
 * Handles JWT storage in localStorage.
 */

import { useState, FormEvent } from "react";

interface LoginFormProps {
  onLogin: (token: string, user: { id: string; email: string; role: string }) => void;
  onError: (message: string) => void;
}

export default function LoginForm({ onLogin, onError }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Login failed.");
        onError(data.error || "Login failed.");
        return;
      }

      // Store token
      localStorage.setItem("health-chatbot-token", data.token);
      localStorage.setItem("health-chatbot-user", JSON.stringify(data.user));

      onLogin(data.token, data.user);
    } catch {
      setError("Network error. Please try again.");
      onError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      {/* Email */}
      <div>
        <label htmlFor="login-email" className="form-label">
          Email Address
        </label>
        <input
          id="login-email"
          type="email"
          className="form-input"
          placeholder="admin@health.org"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
        />
      </div>

      {/* Password */}
      <div>
        <label htmlFor="login-password" className="form-label">
          Password
        </label>
        <input
          id="login-password"
          type="password"
          className="form-input"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
        />
      </div>

      {/* Error */}
      {error && (
        <div
          style={{
            color: "var(--color-danger)",
            fontSize: "0.85rem",
            padding: "0.5rem 0.75rem",
            background: "rgba(239, 68, 68, 0.1)",
            borderRadius: "var(--radius-sm)",
            border: "1px solid rgba(239, 68, 68, 0.2)",
          }}
        >
          {error}
        </div>
      )}

      {/* Submit */}
      <button
        type="submit"
        className="btn-primary"
        disabled={loading}
        style={{ width: "100%", padding: "0.875rem", fontSize: "1rem" }}
      >
        {loading ? "Signing in..." : "Sign In"}
      </button>

      {/* Demo credentials hint */}
      <div
        style={{
          fontSize: "0.78rem",
          color: "var(--color-text-muted)",
          textAlign: "center",
          lineHeight: 1.6,
        }}
      >
        Demo accounts:<br />
        <code style={{ color: "var(--color-primary-light)" }}>admin@health.org</code> / <code style={{ color: "var(--color-primary-light)" }}>admin123</code> (admin)<br />
        <code style={{ color: "var(--color-primary-light)" }}>user@health.org</code> / <code style={{ color: "var(--color-primary-light)" }}>user123</code> (user)
      </div>
    </form>
  );
}
