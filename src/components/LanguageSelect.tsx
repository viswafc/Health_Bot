"use client";

/**
 * Language Selector
 * 
 * Dropdown to select input/output language.
 * Persists selection in localStorage.
 */

import { useState, useEffect } from "react";

const LANGUAGES: Record<string, string> = {
  en: "🇬🇧 English",
  es: "🇪🇸 Spanish",
  fr: "🇫🇷 French",
  hi: "🇮🇳 Hindi",
  ar: "🇸🇦 Arabic",
  zh: "🇨🇳 Chinese",
  pt: "🇧🇷 Portuguese",
  de: "🇩🇪 German",
  ja: "🇯🇵 Japanese",
  ko: "🇰🇷 Korean",
};

interface LanguageSelectProps {
  value: string;
  onChange: (lang: string) => void;
}

export default function LanguageSelect({ value, onChange }: LanguageSelectProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Load from localStorage
    const saved = localStorage.getItem("health-chatbot-lang");
    if (saved && LANGUAGES[saved]) {
      onChange(saved);
    }
  }, [onChange]);

  const handleChange = (lang: string) => {
    onChange(lang);
    localStorage.setItem("health-chatbot-lang", lang);
  };

  if (!mounted) return null;

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
      <span style={{ fontSize: "0.8rem", color: "var(--color-text-muted)" }}>
        🌐
      </span>
      <select
        className="lang-select"
        value={value}
        onChange={(e) => handleChange(e.target.value)}
        aria-label="Select language"
      >
        {Object.entries(LANGUAGES).map(([code, label]) => (
          <option key={code} value={code}>
            {label}
          </option>
        ))}
      </select>
    </div>
  );
}
