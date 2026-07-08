"use client";

/**
 * Disclaimer Banner
 * 
 * Sticky warning banner reminding users this is not medical advice.
 * Can be dismissed for the session.
 */

import { useState } from "react";

export default function DisclaimerBanner() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="disclaimer-banner">
      <span style={{ fontSize: "1.1rem" }}>⚕️</span>
      <span style={{ flex: 1 }}>
        <strong>Disclaimer:</strong> This chatbot provides general health
        information, not medical diagnosis. Always consult a qualified
        healthcare professional.
      </span>
      <button
        onClick={() => setDismissed(true)}
        style={{
          background: "none",
          border: "none",
          color: "var(--color-text-muted)",
          cursor: "pointer",
          fontSize: "1.1rem",
          padding: "0 0.25rem",
          lineHeight: 1,
        }}
        aria-label="Dismiss disclaimer"
      >
        ✕
      </button>
    </div>
  );
}
