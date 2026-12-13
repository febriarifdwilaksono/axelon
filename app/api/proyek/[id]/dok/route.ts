import { getUser } from "@/lib/session";
import { getProject } from "@/lib/projects";
import { cleanPath, getDoc } from "@/lib/docs";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return new Response("Harus masuk", { status: 401 });
  const { id } = await params;
  const p = await getProject(user.id, Number(id));
  const path = cleanPath(new URL(req.url).searchParams.get("path") ?? "");
  if (!p || !path) return new Response("Tidak ditemukan", { status: 404 });
  const c = await getDoc(p.id, path);
  if (c === null) return new Response("Tidak ditemukan", { status: 404 });
  if (path === "cover.jpg" || /^media\/[a-z0-9-]+\.jpg$/.test(path)) return new Response(new Uint8Array(Buffer.from(c, "base64")), { headers: { "content-type": "image/jpeg", "cache-control": "private, max-age=60", "x-content-type-options": "nosniff" } });
  if (/^(unggahan|brand)\/[\w-]+\.(jpg|png|webp)$/.test(path) || /^media\/[a-z0-9-]+\.(png|webp)$/.test(path)) {
    const buf = Buffer.from(c, "base64");
    const mime = buf[0] === 0xff ? "image/jpeg" : buf[0] === 0x89 ? "image/png" : "image/webp";
    return new Response(new Uint8Array(buf), { headers: { "content-type": mime, "cache-control": "private, max-age=60", "x-content-type-options": "nosniff" } });
  }
  if (/^(video|media)\/[\w-]+\.mp4$/.test(path)) {
    const nama = `${p.title.replace(/[^\w-]+/g, "-").slice(0, 40)}-${path.split("/").pop()}`;
    return new Response(new Uint8Array(Buffer.from(c, "base64")), { headers: { "content-type": "video/mp4", "content-disposition": `${new URL(req.url).searchParams.get("lihat") ? "inline" : "attachment"}; filename="${nama}"`, "cache-control": "private, max-age=60", "x-content-type-options": "nosniff" } });
  }
  if (/^audio\/[\w-]+\.(mp3|wav)$/.test(path)) return new Response(new Uint8Array(Buffer.from(c, "base64")), { headers: { "content-type": path.endsWith(".wav") ? "audio/wav" : "audio/mpeg", "cache-control": "private, max-age=60", "x-content-type-options": "nosniff" } });
  return new Response(c, { headers: { "content-type": "text/plain; charset=utf-8", "x-content-type-options": "nosniff" } });
}
