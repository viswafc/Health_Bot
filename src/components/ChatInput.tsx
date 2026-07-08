"use client";

/**
 * Chat Input Component
 * 
 * Text input with microphone button (Web Speech API for STT)
 * and send button. Supports language-aware voice input.
 */

import { useState, useRef, useEffect } from "react";

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: (message: string) => void;
  disabled: boolean;
  language: string;
}

// Language code mapping for Web Speech API
const SPEECH_LANG_MAP: Record<string, string> = {
  en: "en-US",
  es: "es-ES",
  fr: "fr-FR",
  hi: "hi-IN",
  ar: "ar-SA",
  zh: "zh-CN",
  pt: "pt-BR",
  de: "de-DE",
  ja: "ja-JP",
  ko: "ko-KR",
};

export default function ChatInput({ value, onChange, onSend, disabled, language }: ChatInputProps) {
  const [isRecording, setIsRecording] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = () => {
    const trimmed = value.trim();
    if (trimmed && !disabled) {
      onSend(trimmed);
      onChange("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const toggleRecording = () => {
    // Check browser support
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser. Please use Chrome or Edge.");
      return;
    }

    if (isRecording) {
      // Stop recording
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    // Start recording
    const recognition = new SpeechRecognition();
    recognition.lang = SPEECH_LANG_MAP[language] || "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      onChange(value ? value + " " + transcript : transcript);
      setIsRecording(false);
    };

    recognition.onerror = () => {
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsRecording(true);
  };

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "0.75rem",
        padding: "1rem 1.25rem",
        background: "var(--color-bg-secondary)",
        borderTop: "1px solid var(--color-glass-border)",
      }}
    >
      {/* Microphone button */}
      <button
        className={`btn-icon ${isRecording ? "recording" : ""}`}
        onClick={toggleRecording}
        disabled={disabled}
        title={isRecording ? "Stop recording" : "Start voice input"}
        aria-label={isRecording ? "Stop recording" : "Start voice input"}
      >
        🎤
      </button>

      {/* Text input */}
      <input
        ref={inputRef}
        type="text"
        className="chat-input"
        placeholder={
          disabled
            ? "Processing..."
            : "Ask a health question..."
        }
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        aria-label="Chat message input"
      />

      {/* Send button */}
      <button
        className="btn-icon"
        onClick={handleSubmit}
        disabled={disabled || !value.trim()}
        title="Send message"
        aria-label="Send message"
        style={{
          background: value.trim()
            ? "var(--gradient-primary)"
            : "var(--color-bg-tertiary)",
          color: value.trim() ? "white" : "var(--color-text-muted)",
          borderColor: value.trim()
            ? "transparent"
            : "var(--color-glass-border)",
        }}
      >
        ➤
      </button>
    </div>
  );
}
