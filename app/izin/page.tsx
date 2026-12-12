import { redirect } from "next/navigation";
import { getUser } from "@/lib/session";
import { pool } from "@/lib/db";
import { Consent } from "@/components/consent";

export const metadata = { title: "Izinkan akses" };
export const dynamic = "force-dynamic";

const TRUSTED_HOSTS = ["claude.ai", "claude.com", "chatgpt.com"];
const LOOPBACK = ["localhost", "127.0.0.1", "[::1]"];

function hostOf(u?: string | null) {
  try {
    return u ? new URL(u).hostname.toLowerCase() : "";
  } catch {
    return "";
  }
}

export default async function Izin({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const sp = await searchParams;
  const user = await getUser().catch(() => null);
  if (!user) redirect(`/masuk?${new URLSearchParams(sp).toString()}`);

  const clientId = sp.client_id ?? "";
  const r = await pool.query<{ name: string | null; redirectUris: string[] }>(
    `select name, "redirectUris" from "oauthClient" where "clientId" = $1 limit 1`,
    [clientId],
  );
  const client = r.rows[0];
  // Keputusan "terpercaya" hanya dari data klien tersimpan: SEMUA redirect_uri terdaftar harus
  // ke claude.ai/claude.com/chatgpt.com atau loopback. Parameter URL tidak dipakai untuk keputusan ini.
  const hosts = [...new Set((client?.redirectUris ?? []).map(hostOf).filter(Boolean))];
  const isLoop = (h: string) => LOOPBACK.includes(h);
  const isTrusted = (h: string) => isLoop(h) || TRUSTED_HOSTS.some((t) => h === t || h.endsWith(`.${t}`));
  const trusted = !!client && hosts.length > 0 && hosts.every(isTrusted);
  const redirectHost = hosts.length
    ? hosts.map((h) => (isLoop(h) ? "aplikasi di komputer ini (mis. Claude Code)" : h)).join(", ")
    : "tidak diketahui";

  return (
    <Consent
      email={user.email}
      appName={(client?.name ?? "").slice(0, 80) || "Aplikasi tanpa nama"}
      redirectHost={redirectHost}
      trusted={trusted}
      scope={sp.scope ?? ""}
    />
  );
}
