"use client";

/**
 * Chat Window Component
 * 
 * Scrollable message list with auto-scroll and typing indicator.
 */

import { useRef, useEffect } from "react";
import ChatBubble from "./ChatBubble";
import LoadingDots from "./LoadingDots";

interface Source {
  id: string;
  text: string;
  source: string;
  score: number;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
  cached?: boolean;
  latency?: number;
  safetyBlocked?: boolean;
}

interface ChatWindowProps {
  messages: Message[];
  isLoading: boolean;
  onSuggestionClick?: (suggestion: string) => void;
}

export default function ChatWindow({ messages, isLoading, onSuggestionClick }: ChatWindowProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  return (
    <div
      style={{
        flex: 1,
        overflowY: "auto",
        padding: "1.5rem",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Welcome message if no messages */}
      {messages.length === 0 && !isLoading && (
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "1rem",
            textAlign: "center",
            padding: "2rem",
          }}
        >
          <div style={{ fontSize: "3.5rem" }}>🏥</div>
          <h2
            style={{
              fontSize: "1.5rem",
              fontWeight: 700,
              background: "var(--gradient-primary)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Health Information Assistant
          </h2>
          <p
            style={{
              color: "var(--color-text-secondary)",
              maxWidth: "450px",
              lineHeight: 1.6,
              fontSize: "0.95rem",
            }}
          >
            Ask me about diseases, symptoms, prevention, first aid, or general
            health guidelines. I'll search my verified medical knowledge base to
            give you accurate, cited answers.
          </p>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "0.5rem",
              justifyContent: "center",
              marginTop: "0.5rem",
            }}
          >
            {[
              "What are dengue symptoms?",
              "How to prevent malaria?",
              "Heatstroke first aid",
              "COVID-19 prevention",
            ].map((q) => (
              <span
                key={q}
                onClick={() => onSuggestionClick?.(q)}
                style={{
                  padding: "0.5rem 0.875rem",
                  background: "var(--color-bg-tertiary)",
                  border: "1px solid var(--color-glass-border)",
                  borderRadius: "var(--radius-full)",
                  fontSize: "0.8rem",
                  color: "var(--color-text-secondary)",
                  cursor: "pointer",
                  transition: "background 0.2s, color 0.2s",
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.background = "var(--color-bg-hover)";
                  e.currentTarget.style.color = "var(--color-text-primary)";
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.background = "var(--color-bg-tertiary)";
                  e.currentTarget.style.color = "var(--color-text-secondary)";
                }}
              >
                {q}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Message list */}
      {messages.map((msg) => (
        <ChatBubble
          key={msg.id}
          role={msg.role}
          content={msg.content}
          sources={msg.sources}
          cached={msg.cached}
          latency={msg.latency}
          safetyBlocked={msg.safetyBlocked}
        />
      ))}

      {/* Typing indicator */}
      {isLoading && (
        <div style={{ display: "flex", alignItems: "flex-start", marginBottom: "1rem" }}>
          <div
            className="chat-bubble chat-bubble-assistant"
            style={{ padding: "0.75rem 1.25rem" }}
          >
            <LoadingDots />
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
