"use client";

import { useState } from "react";

export function ShareButton() {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      prompt("Copy this link:", window.location.href);
    }
  };

  return (
    <button type="button" className="btn-secondary" onClick={handleShare} aria-live="polite">
      {copied ? "Link copied" : "Share bracket"}
    </button>
  );
}
