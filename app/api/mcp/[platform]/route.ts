import { platformResource } from "@/lib/auth";
import { mcpRoute } from "@/lib/mcp-server";
import { AKTIF, getTeam } from "@/lib/teams";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

// Konektor MCP khusus satu platform: /api/mcp/<platform>
export async function POST(req: Request, { params }: { params: Promise<{ platform: string }> }) {
  const { platform } = await params;
  const t = AKTIF.has(platform) ? getTeam(platform) : undefined;
  if (!t) return Response.json({ error: "platform tidak ditemukan" }, { status: 404 });
  return mcpRoute(platformResource(t.slug), t.slug)(req);
}
