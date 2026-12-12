import { getUser } from "@/lib/session";
import { getProject } from "@/lib/projects";
import { ebookOpts, ebookFileName } from "@/lib/ebook-opts";
import { buildEbookDocx } from "@/lib/ebook-docx";
import { buildEbookEpub, buildEbookPdf } from "@/lib/ebook-formats";
import { BASE_URL } from "@/lib/auth";
import { batasCepat } from "@/lib/batas";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  const { id } = await params;
  if (!user) return Response.redirect(`${BASE_URL}/masuk?next=/app/proyek/${encodeURIComponent(id)}`, 303);
  const p = await getProject(user.id, Number(id));
  if (!p) return new Response("Proyek tidak ditemukan", { status: 404 });
  if (!batasCepat(`unduh:${user.id}`, 30, 600)) return new Response("Terlalu sering mengunduh. Tunggu beberapa menit lalu coba lagi.", { status: 429 });
  const url = new URL(req.url);
  const format = (url.searchParams.get("format") ?? "docx").toLowerCase();
  const dok = url.searchParams.get("dok");
  if (!["docx", "epub", "pdf"].includes(format)) return new Response("Format: docx, epub, atau pdf", { status: 400 });
  const r = await ebookOpts(p, "[NAMA PENULIS]", dok);
  if ("error" in r) return new Response(r.error, { status: r.status });
  const opts = r.opts;
  const buf = format === "epub" ? await buildEbookEpub(opts) : format === "pdf" ? await buildEbookPdf({ ...opts, mode: r.mode }) : await buildEbookDocx(opts);
  const title = opts.title;
  const name = ebookFileName(title, opts.edition);
  const TYPES: Record<string, string> = { docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", epub: "application/epub+zip", pdf: "application/pdf" };
  return new Response(new Uint8Array(buf), {
    headers: {
      "content-type": TYPES[format],
      "content-disposition": `attachment; filename="${name}.${format}"; filename*=UTF-8''${encodeURIComponent(name)}.${format}`,
    },
  });
}
