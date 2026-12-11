import { MCP_RESOURCE } from "@/lib/auth";
import { mcpRoute } from "@/lib/mcp-server";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

const handler = mcpRoute(MCP_RESOURCE);
export async function POST(req: Request) {
  return handler(req);
}
