"use client";

/**
 * Sources Dropdown
 * 
 * Expandable panel showing the retrieved document excerpts
 * that the chatbot used to generate its answer.
 */

import { useState } from "react";

interface Source {
  id: string;
  text: string;
  source: string;
  score: number;
}

interface SourcesDropdownProps {
  sources: Source[];
}

export default function SourcesDropdown({ sources }: SourcesDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);

  if (!sources || sources.length === 0) return null;

  return (
    <div>
      <button
        className="sources-toggle"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
      >
        <span>📄</span>
        <span>
          {sources.length} Source{sources.length !== 1 ? "s" : ""}
        </span>
        <span
          style={{
            transform: isOpen ? "rotate(180deg)" : "rotate(0)",
            transition: "transform 0.2s ease",
            fontSize: "0.7rem",
          }}
        >
          ▼
        </span>
      </button>

      {isOpen && (
        <div className="sources-panel">
          {sources.map((src, idx) => (
            <div key={src.id} className="source-item">
              <div className="source-label">
                [{idx + 1}] {src.source}
              </div>
              <div className="source-text">{src.text}</div>
              <div className="source-score">
                Relevance: {(src.score * 100).toFixed(1)}%
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
