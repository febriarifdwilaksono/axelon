"use client";
import { useState } from "react";

export function CopyButton({ text, label = "Salin", className = "btn-ghost text-xs" }: { text: string; label?: string; className?: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        navigator.clipboard.writeText(text);
        setOk(true);
        setTimeout(() => setOk(false), 1500);
      }}
    >
      {ok ? "Tersalin ✓" : label}
    </button>
  );
}
