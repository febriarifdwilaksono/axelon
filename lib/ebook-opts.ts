import { chapters, getDoc } from "@/lib/docs";

type Proj = { id: number; title: string };

/** Susun bahan ebook (judul, bab, lampiran, cover, metadata) dari dokumen proyek. Dipakai unduhan & QC rakit_ebook. */
export async function ebookOpts(p: Proj, fallbackAuthor: string, dok?: string | null) {
  const judulDoc = (await getDoc(p.id, "outline/judul.md")) ?? "";
  let title = judulDoc.match(/^FINAL:\s*(.+)$/m)?.[1]?.trim() || p.title;
  let subtitle = judulDoc.match(/^SUBJUDUL:\s*(.+)$/m)?.[1]?.trim();
  let bab: { path?: string; content: string }[];
  let cover: Buffer | null = null;
  if (dok) {
    if (!/^(final|kursus)\/[a-z0-9._-]+\.md$/i.test(dok)) return { error: "Dokumen tidak diizinkan", status: 400 } as const;
    const isi = await getDoc(p.id, dok);
    if (!isi) return { error: "Dokumen tidak ditemukan", status: 404 } as const;
    const h = isi.match(/^# (.*)$/m)?.[1]?.trim();
    subtitle = h ? title : subtitle;
    title = h || title;
    bab = [{ path: dok, content: isi }];
  } else {
    bab = await chapters(p.id);
    if (!bab.length) return { error: "Belum ada bab naskah", status: 404 } as const;
    // Lampiran belakang (dirakit otomatis bila ada)
    for (const lp of ["final/cheatsheet.md", "final/glosarium.md", "final/kunci-jawaban.md", "final/pustaka.md", "final/penulis.md", "final/cta.md"]) {
      const isi = await getDoc(p.id, lp);
      if (isi?.trim()) bab.push({ path: lp, content: /^#\s/.test(isi.trim()) ? isi : `# ${lp.replace(/^final\/|\.md$/g, "")}\n\n${isi}` });
    }
    const cover64 = await getDoc(p.id, "cover.jpg");
    cover = cover64 ? Buffer.from(cover64, "base64") : null;
  }
  const author = judulDoc.match(/^PENULIS:\s*(.+)$/m)?.[1]?.trim() || fallbackAuthor;
  const color = judulDoc.match(/^WARNA:\s*(#[0-9a-f]{6})/im)?.[1];
  const blurb = dok ? undefined : (await getDoc(p.id, "naskah/blurb.md"))?.replace(/^#.*$/gm, "").trim();
  const edition = judulDoc.match(/^EDISI:\s*(.+)$/m)?.[1]?.trim();
  const keywords = judulDoc.match(/^(?:KATA KUNCI|KEYWORDS):\s*(.+)$/im)?.[1]?.split(/[,;]/).map((s) => s.trim()).filter(Boolean);
  return { opts: { title, subtitle, author, cover, chapters: bab, blurb, color, edition, keywords }, mode: (dok ? "workbook" : "ebook") as "workbook" | "ebook" };
}

/** Nama file jual: judul-singkat_v1.0_YYYY-MM-DD */
export function ebookFileName(title: string, edition?: string) {
  const slug = title.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().split(/\s+/).slice(0, 5).join("-").slice(0, 50) || "ebook";
  const d = new Date().toISOString().slice(0, 10);
  return `${slug}_v${(edition ?? "1.0").replace(/^v/i, "")}_${d}`;
}
