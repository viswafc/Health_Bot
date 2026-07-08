"use client";

/**
 * Toast Notification Component
 * 
 * Displays error or success messages that auto-dismiss after 4 seconds.
 */

import { useEffect } from "react";

interface ToastProps {
  message: string;
  type: "error" | "success";
  onClose: () => void;
}

export default function Toast({ message, type, onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`toast ${type}`}>
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
        <span>{type === "error" ? "❌" : "✅"}</span>
        <span>{message}</span>
        <button
          onClick={onClose}
          style={{
            background: "none",
            border: "none",
            color: "inherit",
            cursor: "pointer",
            marginLeft: "auto",
            fontSize: "1rem",
            opacity: 0.7,
          }}
        >
          ✕
        </button>
      </div>
    </div>
  );
}
