"use client";
import { useEffect, useState } from "react";

// Kata yang berganti di judul (teks pertama tetap ada di HTML untuk SEO).
export function RotatingWord({ words, className = "" }: { words: string[]; className?: string }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((x) => (x + 1) % words.length), 2400);
    return () => clearInterval(id);
  }, [words.length]);
  return <span key={i} className={`word-in inline-block ${className}`}>{words[i]}</span>;
}
