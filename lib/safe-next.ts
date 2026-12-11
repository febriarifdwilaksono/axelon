// Hanya izinkan tujuan "next" di situs sendiri (cegah open redirect).
export function safeNext(n: string | undefined | null, fallback = "/app"): string {
  if (!n || typeof n !== "string" || !n.startsWith("/") || /[\x00-\x1f\x7f\\]/.test(n)) return fallback;
  try {
    const base = "https://axelon.invalid";
    const u = new URL(n, base);
    if (u.origin !== base) return fallback;
    const out = u.pathname + u.search + u.hash;
    return out.startsWith("//") ? fallback : out;
  } catch {
    return fallback;
  }
}
