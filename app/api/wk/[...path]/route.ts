// Discovery OAuth/MCP di root domain (RFC 8414 & RFC 9728). next.config me-rewrite
// /.well-known/* ke sini, lalu kita kembalikan path aslinya untuk Better Auth.
// Fallback: klien lama yang mencari /.well-known/<doc> di root dilayani dokumen issuer /api/auth.
import { auth, platformResource } from "@/lib/auth";
import { getTeam } from "@/lib/teams";

export const dynamic = "force-dynamic";

async function forward(req: Request) {
  const u = new URL(req.url);
  // req.url bisa berisi path asli (/.well-known/...) atau hasil rewrite (/api/wk/...).
  const rest = u.pathname.replace(/^\/(api\/wk|\.well-known)\/?/, "");
  u.pathname = `/.well-known/${rest}`;
  const init = { method: req.method, headers: req.headers };
  // Metadata resource untuk konektor per platform: /.well-known/oauth-protected-resource/api/mcp/<platform>
  const pm = rest.match(/^oauth-protected-resource\/api\/mcp\/([a-z0-9-]+)\/?$/);
  if (pm && getTeam(pm[1])) {
    const base = await auth.handler(new Request(new URL("/.well-known/oauth-protected-resource", u), init));
    if (base.ok) {
      const meta = (await base.json()) as Record<string, unknown>;
      return Response.json({ ...meta, resource: platformResource(pm[1]) }, { headers: { "cache-control": "public, max-age=300" } });
    }
  }
  const res = await auth.handler(new Request(u, init));
  if (res.status !== 404) return res;
  const doc = rest.split("/")[0];
  if (doc === "oauth-authorization-server" || doc === "openid-configuration") {
    u.pathname = `/api/auth/.well-known/${doc}`;
    return auth.handler(new Request(u, init));
  }
  return res;
}

export const GET = forward;
export const HEAD = forward;
