"use client";

/**
 * Main Chat Page
 * 
 * The primary interface for the health chatbot.
 * Handles authentication state, chat messaging, language selection,
 * and navigation to login/admin pages.
 */

import { useState, useEffect, useCallback } from "react";
import ChatWindow, { type Message } from "@/components/ChatWindow";
import ChatInput from "@/components/ChatInput";
import DisclaimerBanner from "@/components/DisclaimerBanner";
import LanguageSelect from "@/components/LanguageSelect";
import Toast from "@/components/Toast";

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [language, setLanguage] = useState("en");
  const [inputValue, setInputValue] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<{ id: string; email: string; role: string } | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "error" | "success" } | null>(null);

  // Check for existing auth on mount
  useEffect(() => {
    const savedToken = localStorage.getItem("health-chatbot-token");
    const savedUser = localStorage.getItem("health-chatbot-user");

    if (savedToken && savedUser) {
      setToken(savedToken);
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        // Invalid stored user — clear auth
        localStorage.removeItem("health-chatbot-token");
        localStorage.removeItem("health-chatbot-user");
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("health-chatbot-token");
    localStorage.removeItem("health-chatbot-user");
    setToken(null);
    setUser(null);
    setMessages([]);
  };

  const handleLanguageChange = useCallback((lang: string) => {
    setLanguage(lang);
  }, []);

  const handleSend = async (query: string) => {
    if (!token) {
      setToast({ message: "Please log in to use the chatbot.", type: "error" });
      return;
    }

    // Add user message
    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      content: query,
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ query, language }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          handleLogout();
          setToast({ message: "Session expired. Please log in again.", type: "error" });
          return;
        }
        if (response.status === 429) {
          setToast({ message: "Rate limit exceeded. Please wait a moment.", type: "error" });
          return;
        }
        throw new Error(data.error || "Request failed");
      }

      // Add assistant message
      const assistantMsg: Message = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: data.answer,
        sources: data.sources,
        cached: data.cached,
        latency: data.latency,
        safetyBlocked: data.safetyBlocked,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      setToast({
        message: err.message || "Failed to get response. Please try again.",
        type: "error",
      });
      // Add error message to chat
      const errorMsg: Message = {
        id: `error-${Date.now()}`,
        role: "assistant",
        content: "Sorry, I encountered an error processing your request. Please try again.",
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  // Not logged in — show redirect
  if (!token) {
    return (
      <div
        style={{
          height: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: "1.5rem",
          padding: "2rem",
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: "4rem" }}>🏥</div>
        <h1
          style={{
            fontSize: "2rem",
            fontWeight: 700,
            background: "var(--gradient-primary)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          Health Assistant
        </h1>
        <p style={{ color: "var(--color-text-secondary)", maxWidth: 400 }}>
          AI-powered public health chatbot with verified medical knowledge base.
          Please sign in to continue.
        </p>
        <a
          href="/login"
          className="btn-primary"
          style={{ textDecoration: "none", marginTop: "0.5rem" }}
        >
          Sign In →
        </a>
      </div>
    );
  }

  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        maxWidth: "900px",
        margin: "0 auto",
      }}
    >
      {/* Header */}
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0.875rem 1.25rem",
          borderBottom: "1px solid var(--color-glass-border)",
          background: "rgba(10, 15, 28, 0.8)",
          backdropFilter: "blur(20px)",
          flexWrap: "wrap",
          gap: "0.5rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <span style={{ fontSize: "1.5rem" }}>🏥</span>
          <div>
            <h1
              style={{
                fontSize: "1.1rem",
                fontWeight: 700,
                background: "var(--gradient-primary)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Health Assistant
            </h1>
            <span
              style={{
                fontSize: "0.7rem",
                color: "var(--color-text-muted)",
              }}
            >
              {user?.email}
            </span>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <LanguageSelect value={language} onChange={handleLanguageChange} />

          {user?.role === "admin" && (
            <a
              href="/admin"
              style={{
                fontSize: "0.8rem",
                color: "var(--color-primary-light)",
                textDecoration: "none",
                padding: "0.375rem 0.75rem",
                border: "1px solid var(--color-glass-border)",
                borderRadius: "var(--radius-sm)",
              }}
            >
              📊 Dashboard
            </a>
          )}

          <button
            onClick={handleLogout}
            style={{
              fontSize: "0.8rem",
              color: "var(--color-text-muted)",
              background: "none",
              border: "1px solid var(--color-glass-border)",
              borderRadius: "var(--radius-sm)",
              padding: "0.375rem 0.75rem",
              cursor: "pointer",
            }}
          >
            Sign Out
          </button>
        </div>
      </header>

      {/* Disclaimer */}
      <div style={{ padding: "0.75rem 1.25rem 0" }}>
        <DisclaimerBanner />
      </div>

      {/* Chat Window */}
      <ChatWindow 
        messages={messages} 
        isLoading={isLoading} 
        onSuggestionClick={(q) => setInputValue(q)}
      />

      {/* Chat Input */}
      <ChatInput
        value={inputValue}
        onChange={setInputValue}
        onSend={handleSend}
        disabled={isLoading}
        language={language}
      />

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
