"use client";

/**
 * Login Page
 * 
 * Centered login form with glassmorphism card.
 * Redirects to chat on successful authentication.
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import LoginForm from "@/components/LoginForm";
import Toast from "@/components/Toast";

export default function LoginPage() {
  const router = useRouter();
  const [toast, setToast] = useState<{
    message: string;
    type: "error" | "success";
  } | null>(null);

  const handleLogin = () => {
    setToast({ message: "Login successful! Redirecting...", type: "success" });
    setTimeout(() => {
      router.push("/");
    }, 500);
  };

  const handleError = (message: string) => {
    setToast({ message, type: "error" });
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem",
      }}
    >
      <div
        className="glass-card"
        style={{
          width: "100%",
          maxWidth: "420px",
          padding: "2.5rem",
        }}
      >
        {/* Logo & Title */}
        <div
          style={{
            textAlign: "center",
            marginBottom: "2rem",
          }}
        >
          <div
            style={{
              fontSize: "3rem",
              marginBottom: "0.75rem",
            }}
          >
            🏥
          </div>
          <h1
            style={{
              fontSize: "1.5rem",
              fontWeight: 700,
              background: "var(--gradient-primary)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              marginBottom: "0.5rem",
            }}
          >
            Health Assistant
          </h1>
          <p
            style={{
              fontSize: "0.875rem",
              color: "var(--color-text-secondary)",
            }}
          >
            Sign in to access the health chatbot
          </p>
        </div>

        <LoginForm onLogin={handleLogin} onError={handleError} />

        {/* Back link */}
        <div
          style={{
            textAlign: "center",
            marginTop: "1.5rem",
          }}
        >
          <a
            href="/"
            style={{
              fontSize: "0.8rem",
              color: "var(--color-text-muted)",
              textDecoration: "none",
            }}
          >
            ← Back to Home
          </a>
        </div>
      </div>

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
