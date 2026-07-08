"use client";

/**
 * Chat Bubble Component
 * 
 * Renders individual chat messages with different styles for
 * user and assistant messages. Assistant messages include
 * a sources dropdown and TTS button.
 */

import SourcesDropdown from "./SourcesDropdown";

interface Source {
  id: string;
  text: string;
  source: string;
  score: number;
}

interface ChatBubbleProps {
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
  cached?: boolean;
  latency?: number;
  safetyBlocked?: boolean;
}

export default function ChatBubble({
  role,
  content,
  sources,
  cached,
  latency,
  safetyBlocked,
}: ChatBubbleProps) {
  const handleSpeak = () => {
    if ("speechSynthesis" in window) {
      // Cancel any ongoing speech
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(content);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: role === "user" ? "flex-end" : "flex-start",
        marginBottom: "1rem",
      }}
    >
      {/* Role label */}
      <div
        style={{
          fontSize: "0.7rem",
          color: "var(--color-text-muted)",
          marginBottom: "0.25rem",
          paddingLeft: role === "assistant" ? "0.25rem" : 0,
          paddingRight: role === "user" ? "0.25rem" : 0,
        }}
      >
        {role === "user" ? "You" : "🤖 Health Assistant"}
      </div>

      {/* Message bubble */}
      <div
        className={`chat-bubble ${
          role === "user" ? "chat-bubble-user" : "chat-bubble-assistant"
        }`}
      >
        {/* Render content with line breaks */}
        {content.split("\n").map((line, i) => (
          <span key={i}>
            {line.startsWith("**") && line.endsWith("**") ? (
              <strong>{line.replace(/\*\*/g, "")}</strong>
            ) : (
              line
            )}
            {i < content.split("\n").length - 1 && <br />}
          </span>
        ))}

        {/* Assistant-specific features */}
        {role === "assistant" && (
          <div>
            {/* Sources dropdown */}
            {sources && <SourcesDropdown sources={sources} />}

            {/* Meta info bar */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.75rem",
                marginTop: "0.75rem",
                paddingTop: "0.5rem",
                borderTop: "1px solid var(--color-glass-border)",
              }}
            >
              {/* TTS button */}
              <button
                onClick={handleSpeak}
                className="btn-icon"
                style={{ width: 32, height: 32, fontSize: "0.85rem" }}
                title="Read aloud"
                aria-label="Read response aloud"
              >
                🔊
              </button>

              {/* Meta info */}
              <div
                style={{
                  display: "flex",
                  gap: "0.5rem",
                  fontSize: "0.7rem",
                  color: "var(--color-text-muted)",
                }}
              >
                {cached && (
                  <span
                    style={{
                      color: "var(--color-accent)",
                      fontWeight: 500,
                    }}
                  >
                    ⚡ Cached
                  </span>
                )}
                {safetyBlocked && (
                  <span
                    style={{
                      color: "var(--color-warning)",
                      fontWeight: 500,
                    }}
                  >
                    🛡️ Safety
                  </span>
                )}
                {latency !== undefined && (
                  <span>{latency}ms</span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
