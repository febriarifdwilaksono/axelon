import { getUser } from "@/lib/session";
import { getProject } from "@/lib/projects";
import { chapters, getDoc } from "@/lib/docs";
import { buildEbookDocx } from "@/lib/ebook-docx";
import { BASE_URL } from "@/lib/auth";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  const { id } = await params;
  if (!user) return Response.redirect(`${BASE_URL}/masuk?next=/app/proyek/${encodeURIComponent(id)}`, 303);
  const p = await getProject(user.id, Number(id));
  if (!p) return new Response("Proyek tidak ditemukan", { status: 404 });
  const bab = await chapters(p.id);
  if (!bab.length) return new Response("Belum ada bab naskah", { status: 404 });
  const judulDoc = (await getDoc(p.id, "outline/judul.md")) ?? "";
  const title = judulDoc.match(/^FINAL:\s*(.+)$/m)?.[1]?.trim() || p.title;
  const subtitle = judulDoc.match(/^SUBJUDUL:\s*(.+)$/m)?.[1]?.trim();
  const cover64 = await getDoc(p.id, "cover.jpg");
  const buf = await buildEbookDocx({ title, subtitle, author: user.name, cover: cover64 ? Buffer.from(cover64, "base64") : null, chapters: bab });
  const name = title.replace(/[^\w\s\-–]/g, "").trim().slice(0, 80) || `ebook-${p.id}`;
  return new Response(new Uint8Array(buf), {
    headers: {
      "content-type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "content-disposition": `attachment; filename="${name}.docx"; filename*=UTF-8''${encodeURIComponent(name)}.docx`,
    },
  });
}
