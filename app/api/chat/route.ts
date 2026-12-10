import Anthropic from "@anthropic-ai/sdk";
import { getUser, userPlan } from "@/lib/session";
import { getAgent } from "@/lib/agents";
import { refundQuota, takeQuota } from "@/lib/quota";

export const dynamic = "force-dynamic";

const MODEL = process.env.AXELON_CHAT_MODEL || "claude-haiku-5-5";
const MAX_HISTORY = 20;
const MAX_CHARS = 6000;

type Msg = { role: "user" | "assistant"; content: string };

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Silakan masuk dulu." }, { status: 401 });
  if (!process.env.ANTHROPIC_API_KEY)
    return Response.json({ error: "Karyawan AI belum diaktifkan oleh admin." }, { status: 503 });

  const body = (await req.json().catch(() => null)) as { agent?: string; messages?: Msg[] } | null;
  const agent = body?.agent ? getAgent(body.agent) : undefined;
  if (!agent) return Response.json({ error: "Karyawan tidak ditemukan." }, { status: 400 });

  const plan = userPlan(user);
  if (!agent.free && !plan.allAgents)
    return Response.json({ error: `${agent.name} khusus paket Hemat ke atas.` }, { status: 403 });

  const messages = (body?.messages ?? [])
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-MAX_HISTORY)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }));
  while (messages.length && messages[0].role !== "user") messages.shift();
  if (!messages.length || messages[messages.length - 1].role !== "user")
    return Response.json({ error: "Pesan kosong." }, { status: 400 });

  if (!(await takeQuota(user.id, "chat", plan.chatPerDay)))
    return Response.json(
      { error: `Kuota ${plan.chatPerDay} pesan hari ini sudah habis. Reset jam 00.00 WIB, atau upgrade paket.` },
      { status: 429 },
    );

  const client = new Anthropic();
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let sent = false;
      try {
        const s = client.messages.stream({
          model: MODEL,
          max_tokens: 4000,
          output_config: { effort: "low" },
          system: [{ type: "text", text: agent.system, cache_control: { type: "ephemeral" } }],
          messages,
        });
        s.on("text", (t) => {
          sent = true;
          controller.enqueue(encoder.encode(t));
        });
        const final = await s.finalMessage();
        if (final.stop_reason === "refusal") {
          controller.enqueue(encoder.encode(sent ? "\n\n[Permintaan ini tidak bisa diproses.]" : "Maaf, permintaan ini tidak bisa diproses."));
        } else if (final.stop_reason === "max_tokens") {
          controller.enqueue(encoder.encode("\n\n[Jawaban terpotong. Ketik \"lanjutkan\" untuk meneruskan.]"));
        }
      } catch (e) {
        console.error("chat error", e);
        if (!sent) await refundQuota(user.id, "chat");
        controller.enqueue(encoder.encode(sent ? "\n\n[Koneksi terputus, coba lagi.]" : "Maaf, karyawan AI sedang sibuk. Coba lagi sebentar lagi."));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "x-accel-buffering": "no" },
  });
}
