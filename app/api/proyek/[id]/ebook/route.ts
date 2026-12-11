import { getUser } from "@/lib/session";
import { getProject } from "@/lib/projects";
import { chapters, getDoc } from "@/lib/docs";
import { buildEbookDocx } from "@/lib/ebook-docx";
import { buildEbookEpub, buildEbookPdf } from "@/lib/ebook-formats";
import { BASE_URL } from "@/lib/auth";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  const { id } = await params;
  if (!user) return Response.redirect(`${BASE_URL}/masuk?next=/app/proyek/${encodeURIComponent(id)}`, 303);
  const p = await getProject(user.id, Number(id));
  if (!p) return new Response("Proyek tidak ditemukan", { status: 404 });
  const url = new URL(req.url);
  const format = (url.searchParams.get("format") ?? "docx").toLowerCase();
  const dok = url.searchParams.get("dok");
  if (!["docx", "epub", "pdf"].includes(format)) return new Response("Format: docx, epub, atau pdf", { status: 400 });
  const judulDoc = (await getDoc(p.id, "outline/judul.md")) ?? "";
  let title = judulDoc.match(/^FINAL:\s*(.+)$/m)?.[1]?.trim() || p.title;
  let subtitle = judulDoc.match(/^SUBJUDUL:\s*(.+)$/m)?.[1]?.trim();
  let bab: { path?: string; content: string }[];
  let cover: Buffer | null = null;
  if (dok) {
    // Dokumen pendamping (workbook, kurikulum, kuis, sertifikat) dirakit sendiri.
    if (!/^(final|kursus)\/[a-z0-9._-]+\.md$/i.test(dok)) return new Response("Dokumen tidak diizinkan", { status: 400 });
    const isi = await getDoc(p.id, dok);
    if (!isi) return new Response("Dokumen tidak ditemukan", { status: 404 });
    const h = isi.match(/^# (.*)$/m)?.[1]?.trim();
    subtitle = h ? title : subtitle;
    title = h || title;
    bab = [{ path: dok, content: isi }];
  } else {
    bab = await chapters(p.id);
    if (!bab.length) return new Response("Belum ada bab naskah", { status: 404 });
    // Lampiran belakang (dirakit otomatis bila ada): ringkasan 1 halaman, glosarium, kunci jawaban, pustaka, tentang penulis, langkah berikutnya.
    for (const lp of ["final/cheatsheet.md", "final/glosarium.md", "final/kunci-jawaban.md", "final/pustaka.md", "final/penulis.md", "final/cta.md"]) {
      const isi = await getDoc(p.id, lp);
      if (isi?.trim()) bab.push({ path: lp, content: /^#\s/.test(isi.trim()) ? isi : `# ${lp.replace(/^final\/|\.md$/g, "")}\n\n${isi}` });
    }
    const cover64 = await getDoc(p.id, "cover.jpg");
    cover = cover64 ? Buffer.from(cover64, "base64") : null;
  }
  const penulis = judulDoc.match(/^PENULIS:\s*(.+)$/m)?.[1]?.trim() || user.name;
  const color = judulDoc.match(/^WARNA:\s*(#[0-9a-f]{6})/im)?.[1];
  const blurb = dok ? undefined : (await getDoc(p.id, "naskah/blurb.md"))?.replace(/^#.*$/gm, "").trim();
  const edition = judulDoc.match(/^EDISI:\s*(.+)$/m)?.[1]?.trim();
  const opts = { title, subtitle, author: penulis, cover, chapters: bab, blurb, color, edition };
  const buf = format === "epub" ? await buildEbookEpub(opts) : format === "pdf" ? await buildEbookPdf({ ...opts, mode: dok ? "workbook" : "ebook" }) : await buildEbookDocx(opts);
  const name = title.replace(/[^\w\s\-–]/g, "").trim().slice(0, 80) || `ebook-${p.id}`;
  const TYPES: Record<string, string> = { docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", epub: "application/epub+zip", pdf: "application/pdf" };
  return new Response(new Uint8Array(buf), {
    headers: {
      "content-type": TYPES[format],
      "content-disposition": `attachment; filename="${name}.${format}"; filename*=UTF-8''${encodeURIComponent(name)}.${format}`,
    },
  });
}
