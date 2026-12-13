// Penyedia gambar AI (internal; jangan tampilkan nama penyedia ke pelanggan). Default: Cloudflare Workers AI (FLUX.1 schnell) karena paling murah
// dan ada jatah gratis 10.000 neuron/hari (~170 gambar). Alternatif: kie.ai (bisa pilih rasio).

import { deepinfraAktif, gambarDeepinfra } from "./deepinfra";

export type ImageResult = { url: string } | { error: string; status?: number };

export const RATIOS = ["1:1", "3:4", "9:16", "16:9"] as const;
export type Ratio = (typeof RATIOS)[number];

export function imageProvider(): "cloudflare" | "kie" | "deepinfra" | null {
  const want = (process.env.IMAGE_PROVIDER || "cloudflare").toLowerCase();
  if (want === "kie" && process.env.KIE_API_KEY) return "kie";
  if (want === "deepinfra" && deepinfraAktif()) return "deepinfra";
  if (process.env.CF_ACCOUNT_ID && process.env.CF_AI_TOKEN) return "cloudflare";
  if (deepinfraAktif()) return "deepinfra";
  if (process.env.KIE_API_KEY) return "kie";
  return null;
}

export function providerSupportsRatio() {
  const p = imageProvider();
  return p === "kie" || p === "deepinfra";
}

export async function generateImage(prompt: string, ratio: Ratio): Promise<ImageResult> {
  const p = imageProvider();
  if (p === "cloudflare") {
    // Jaringan putus / waktu habis juga dianggap gagal supaya pindah ke cadangan.
    const r: ImageResult = await cloudflare(prompt).catch((e) => {
      console.error("cloudflare image exception", (e as Error).message);
      return { error: "Gagal membuat gambar, coba lagi.", status: 502 };
    });
    // Jatah harian gratis habis / server sibuk -> pindah otomatis ke penyedia cadangan (pelanggan tidak perlu tahu).
    // Urutan cadangan: DeepInfra (lebih murah) lalu kie.
    if ("error" in r && r.status !== 422) {
      if (deepinfraAktif()) {
        console.warn("gambar: cloudflare gagal, pakai cadangan deepinfra");
        const d = await gambarDeepinfra(prompt, ratio);
        if (!("error" in d) || !process.env.KIE_API_KEY) return d;
      }
      if (process.env.KIE_API_KEY) {
        console.warn("gambar: pakai cadangan kie");
        return kie(prompt, ratio);
      }
    }
    return r;
  }
  if (p === "deepinfra") {
    const d = await gambarDeepinfra(prompt, ratio);
    if ("error" in d && process.env.KIE_API_KEY) return kie(prompt, ratio);
    return d;
  }
  if (p === "kie") return kie(prompt, ratio);
  return { error: "Gambar AI belum diaktifkan oleh admin.", status: 503 };
}

async function cloudflare(prompt: string): Promise<ImageResult> {
  const model = process.env.CF_IMAGE_MODEL || "@cf/black-forest-labs/flux-1-schnell";
  const res = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${process.env.CF_ACCOUNT_ID}/ai/run/${model}`,
    {
      method: "POST",
      headers: { authorization: `Bearer ${process.env.CF_AI_TOKEN}`, "content-type": "application/json" },
      body: JSON.stringify({ prompt, steps: 4 }),
      signal: AbortSignal.timeout(90_000),
    },
  );
  const j = (await res.json().catch(() => null)) as { success?: boolean; result?: { image?: string }; errors?: unknown } | null;
  if (!res.ok || !j?.result?.image) {
    console.error("cloudflare image error", res.status, JSON.stringify(j?.errors ?? j).slice(0, 500));
    return { error: res.status === 429 ? "Server gambar sedang ramai, coba sebentar lagi." : "Gagal membuat gambar, coba lagi.", status: 502 };
  }
  return { url: `data:image/jpeg;base64,${j.result.image}` };
}

async function kie(prompt: string, ratio: Ratio): Promise<ImageResult> {
  const headers = { authorization: `Bearer ${process.env.KIE_API_KEY}`, "content-type": "application/json" };
  const create = await fetch("https://api.kie.ai/api/v1/jobs/createTask", {
    method: "POST",
    headers,
    body: JSON.stringify({
      model: process.env.KIE_IMAGE_MODEL || "z-image",
      input: { prompt, aspect_ratio: ratio, nsfw_checker: true },
    }),
    signal: AbortSignal.timeout(30_000),
  });
  const cj = (await create.json().catch(() => null)) as { code?: number; msg?: string; data?: { taskId?: string } } | null;
  const taskId = cj?.data?.taskId;
  if (!create.ok || !taskId) {
    console.error("kie create error", create.status, JSON.stringify(cj).slice(0, 500));
    return { error: "Gagal membuat gambar, coba lagi.", status: 502 };
  }
  const deadline = Date.now() + 110_000;
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 2500));
    const r = await fetch(`https://api.kie.ai/api/v1/jobs/recordInfo?taskId=${encodeURIComponent(taskId)}`, {
      headers,
      signal: AbortSignal.timeout(15_000),
    }).catch(() => null);
    if (!r) continue;
    const rj = (await r.json().catch(() => null)) as {
      data?: { state?: string; resultJson?: string; failMsg?: string };
    } | null;
    const d = rj?.data;
    if (d?.state === "success") {
      try {
        const url = (JSON.parse(d.resultJson ?? "{}") as { resultUrls?: string[] }).resultUrls?.[0];
        // Unduh lalu kirim sebagai data URL supaya alamat penyedia tidak terlihat pelanggan.
        if (url) {
          const img = await fetch(url, { signal: AbortSignal.timeout(30_000) });
          if (img.ok) {
            const type = img.headers.get("content-type") || "image/png";
            const b64 = Buffer.from(await img.arrayBuffer()).toString("base64");
            return { url: `data:${type};base64,${b64}` };
          }
        }
      } catch {}
      return { error: "Gagal membaca hasil gambar.", status: 502 };
    }
    if (d?.state === "fail") {
      console.error("kie task failed", d.failMsg);
      return { error: "Gambar tidak bisa dibuat untuk deskripsi ini.", status: 422 };
    }
  }
  return { error: "Pembuatan gambar terlalu lama, coba lagi.", status: 504 };
}
