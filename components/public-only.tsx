"use client";
import { usePathname } from "next/navigation";

// Sembunyikan header/footer situs publik di dalam dashboard /app.
export function PublicOnly({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  if (path === "/app" || path.startsWith("/app/")) return null;
  return <>{children}</>;
}
