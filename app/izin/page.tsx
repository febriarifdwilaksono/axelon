import { redirect } from "next/navigation";
import { getUser } from "@/lib/session";
import { pool } from "@/lib/db";
import { Consent } from "@/components/consent";

export const metadata = { title: "Izinkan akses" };
export const dynamic = "force-dynamic";

const TRUSTED_HOSTS = ["claude.ai", "claude.com"];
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
  // Host tujuan diambil dari redirect_uri yang diminta (sudah divalidasi Better Auth terhadap data klien).
  const redirectHost = hostOf(sp.redirect_uri) || hostOf(client?.redirectUris?.[0]) || hostOf(clientId);
  const loopback = LOOPBACK.includes(redirectHost);
  const trusted = loopback || TRUSTED_HOSTS.some((h) => redirectHost === h || redirectHost.endsWith(`.${h}`));

  return (
    <Consent
      email={user.email}
      appName={(client?.name ?? "").slice(0, 80) || "Aplikasi tanpa nama"}
      redirectHost={loopback ? "aplikasi di komputer ini (mis. Claude Code)" : redirectHost || "tidak diketahui"}
      trusted={trusted}
      scope={sp.scope ?? ""}
    />
  );
}
