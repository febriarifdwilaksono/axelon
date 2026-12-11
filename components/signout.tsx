"use client";
import { authClient } from "@/lib/auth-client";

export function SignOut({ compact }: { compact?: boolean } = {}) {
  return (
    <button
      className={compact ? "shrink-0 rounded-lg border border-line px-2.5 py-1.5 text-xs text-mute hover:text-white" : "btn-ghost"}
      onClick={async () => {
        await authClient.signOut();
        window.location.href = "/";
      }}
    >
      Keluar
    </button>
  );
}
