import { halamanPublik } from "@/lib/workspace";

// Halaman publik buatan pengguna (landing page). Disajikan dalam sandbox: tanpa skrip, tanpa form,
// dan tanpa akses ke cookie/halaman Axelon, supaya tidak bisa dipakai menyerang pengunjung atau akun.
export async function GET(_req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const h = await halamanPublik(token).catch(() => null);
  if (!h) return new Response("Halaman tidak ditemukan atau sudah ditarik.", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
  return new Response(h.content, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "content-security-policy": "sandbox; default-src 'none'; img-src https: data:; style-src 'unsafe-inline' https:; font-src https: data:; media-src https:; form-action 'none'; base-uri 'none'",
      "x-content-type-options": "nosniff",
      "x-robots-tag": "noindex",
      "referrer-policy": "no-referrer",
      "cache-control": "public, max-age=60",
    },
  });
}
