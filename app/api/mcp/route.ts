import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
import { requireMcpAuth } from "@better-auth/mcp";
import { z } from "zod";
import { auth, BASE_URL, MCP_RESOURCE } from "@/lib/auth";
import { AGENTS, getAgent } from "@/lib/agents";
import { getUserById } from "@/lib/account";
import { refundQuota, takeQuota, usedToday } from "@/lib/quota";
import { RATIOS, generateImage, imageProvider, type Ratio } from "@/lib/image";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

const text = (t: string) => ({ content: [{ type: "text" as const, text: t }] });

function buildServer(userId: string) {
  const server = new McpServer(
    { name: "axelon", version: "1.0.0" },
    {
      instructions:
        "Axelon menyediakan karyawan AI untuk UMKM Indonesia. Kalau pengguna minta bantuan konten/jualan, panggil `daftar_karyawan`, lalu `panggil_karyawan` untuk mengambil instruksi peran yang cocok, kemudian kerjakan permintaan pengguna sesuai instruksi itu. Gunakan `buat_gambar` untuk membuat gambar.",
    },
  );

  server.registerTool(
    "daftar_karyawan",
    {
      title: "Daftar karyawan AI",
      description: "Lihat semua karyawan AI Axelon beserta keahliannya dan mana yang bisa dipakai di paket pengguna.",
      annotations: { readOnlyHint: true },
    },
    async () => {
      const u = await getUserById(userId);
      if (!u) return text("Akun Axelon tidak ditemukan.");
      const lines = AGENTS.map((a) => {
        const ok = a.free || u.planInfo.allAgents;
        return `- ${a.emoji} ${a.name} (${a.slug}): ${a.role}. ${a.intro}${ok ? "" : " [Terkunci: perlu paket Hemat/Pro]"}`;
      });
      return text(`Paket: ${u.planInfo.name}\n\n${lines.join("\n")}\n\nPanggil dengan panggil_karyawan(slug).`);
    },
  );

  server.registerTool(
    "panggil_karyawan",
    {
      title: "Panggil karyawan AI",
      description:
        "Ambil instruksi peran seorang karyawan AI Axelon (mis. caption, cs, deskripsi, iklan, konten, naskah). Setelah dipanggil, kerjakan permintaan pengguna dengan mengikuti instruksi peran yang dikembalikan.",
      inputSchema: z.object({
        slug: z.enum(AGENTS.map((a) => a.slug) as [string, ...string[]]).describe("Kode karyawan"),
      }),
      annotations: { readOnlyHint: true },
    },
    async ({ slug }) => {
      const u = await getUserById(userId);
      const a = getAgent(slug);
      if (!u || !a) return text("Karyawan tidak ditemukan.");
      if (!a.free && !u.planInfo.allAgents)
        return text(
          `${a.name} (${a.role}) khusus paket Hemat atau Pro. Beri tahu pengguna untuk upgrade di ${BASE_URL}/harga, lalu tawarkan karyawan gratis yang paling mendekati.`,
        );
      return text(
        `Mulai sekarang kamu berperan sebagai ${a.name}, ${a.role} dari Axelon. Perkenalkan diri singkat bila ini awal obrolan.\n\nINSTRUKSI PERAN:\n${a.system}\n\nContoh permintaan: ${a.starters.join(" | ")}`,
      );
    },
  );

  server.registerTool(
    "buat_gambar",
    {
      title: "Buat gambar AI",
      description:
        "Buat gambar dari deskripsi teks (foto produk, ilustrasi, konten sosmed). Tulis prompt dalam bahasa Inggris yang detail untuk hasil terbaik. Memakai kuota gambar harian pengguna.",
      inputSchema: z.object({
        prompt: z.string().min(3).max(1500).describe("Deskripsi gambar, sebaiknya bahasa Inggris"),
        rasio: z.enum(RATIOS).optional().describe("Rasio gambar (hanya didukung sebagian penyedia)"),
      }),
    },
    async ({ prompt, rasio }) => {
      const u = await getUserById(userId);
      if (!u) return text("Akun Axelon tidak ditemukan.");
      if (!imageProvider()) return text("Gambar AI Axelon belum diaktifkan oleh admin.");
      const limit = u.planInfo.imagePerDay;
      if (!(await takeQuota(userId, "image", limit)))
        return text(`Kuota ${limit} gambar hari ini sudah habis (reset 00.00 WIB). Upgrade di ${BASE_URL}/harga.`);
      const r = await generateImage(prompt, (rasio ?? "1:1") as Ratio).catch(() => ({ error: "Gagal membuat gambar." }));
      if ("error" in r) {
        await refundQuota(userId, "image");
        return { ...text(r.error), isError: true };
      }
      const used = await usedToday(userId);
      const note = `Sisa kuota gambar hari ini: ${Math.max(limit - used.image, 0)} dari ${limit}.`;
      if (r.url.startsWith("data:")) {
        const [meta, data] = r.url.split(",");
        const mimeType = meta.slice(5, meta.indexOf(";"));
        return { content: [{ type: "image" as const, data, mimeType }, { type: "text" as const, text: note }] };
      }
      return text(`Gambar jadi: ${r.url}\n${note}`);
    },
  );

  server.registerTool(
    "cek_akun",
    {
      title: "Cek akun Axelon",
      description: "Lihat paket, masa aktif, dan sisa kuota gambar hari ini.",
      annotations: { readOnlyHint: true },
    },
    async () => {
      const u = await getUserById(userId);
      if (!u) return text("Akun Axelon tidak ditemukan.");
      const used = await usedToday(userId);
      const until =
        u.planInfo.id !== "gratis" && u.planUntil
          ? ` (aktif sampai ${new Date(u.planUntil).toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta" })})`
          : "";
      return text(
        `Akun: ${u.name} <${u.email}>\nPaket: ${u.planInfo.name}${until}\nGambar AI hari ini: ${used.image}/${u.planInfo.imagePerDay}\nKaryawan: ${u.planInfo.allAgents ? "semua" : "3 karyawan gratis"}\nUpgrade: ${BASE_URL}/harga`,
      );
    },
  );

  return server;
}

const protectedHandler = requireMcpAuth(
  auth,
  async (request, claims) => {
    const userId = typeof claims.sub === "string" ? claims.sub : "";
    if (!userId) return Response.json({ error: "token tanpa pengguna" }, { status: 401 });
    const handler = createMcpHandler(() => buildServer(userId));
    return handler.fetch(request);
  },
  { resource: MCP_RESOURCE },
);

export async function POST(req: Request) {
  return protectedHandler(req);
}
