type Doc = { path: string; size: number };
type Node = { name: string; path: string; files: (Doc & { name: string })[]; dirs: Map<string, Node> };

const IKON: Record<string, string> = {
  riset: "🔎", strategi: "🧭", ide: "💡", konten: "🎬", akun: "👤", docs: "🗂️", outline: "🗺️", naskah: "✍️",
  final: "✅", kursus: "🎓", arsip: "📦", media: "🖼️", video: "🎞️", audio: "🎧", workbook: "📓", landing: "🌐", unggahan: "⬆️",
};
const NAMA: Record<string, string> = {
  riset: "Riset", strategi: "Strategi", ide: "Ide", konten: "Konten", akun: "Akun", docs: "Dokumen pendukung",
  outline: "Outline", naskah: "Naskah", final: "Hasil akhir", kursus: "Kursus", arsip: "Arsip", workbook: "Workbook", landing: "Landing page", unggahan: "Unggahan kamu",
};

function build(docs: Doc[]) {
  const root: Node = { name: "", path: "", files: [], dirs: new Map() };
  for (const d of docs) {
    const parts = d.path.split("/");
    let n = root;
    parts.slice(0, -1).forEach((seg, i) => {
      if (!n.dirs.has(seg)) n.dirs.set(seg, { name: seg, path: parts.slice(0, i + 1).join("/"), files: [], dirs: new Map() });
      n = n.dirs.get(seg)!;
    });
    n.files.push({ ...d, name: parts[parts.length - 1] });
  }
  return root;
}

const count = (n: Node): number => n.files.length + [...n.dirs.values()].reduce((a, c) => a + count(c), 0);
const kb = (b: number) => (b < 1024 ? `${b} B` : `${Math.round(b / 102.4) / 10} KB`);

function Isi({ n, id, depth, pdfRe }: { n: Node; id: number; depth: number; pdfRe: RegExp }) {
  const dirs = [...n.dirs.values()].sort((a, b) => a.name.localeCompare(b.name, "id", { numeric: true }));
  const files = [...n.files].sort((a, b) => a.name.localeCompare(b.name, "id", { numeric: true }));
  return (
    <ul className={depth ? "ml-3 border-l border-line/60 pl-3" : ""}>
      {dirs.map((d) => (
        <li key={d.path} className="py-0.5">
          <details open={depth === 0 && dirs.length + files.length <= 3}>
            <summary className="flex cursor-pointer select-none items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-white/5">
              <span>{depth === 0 ? IKON[d.name] ?? "📁" : "📁"}</span>
              <span className="font-medium">{depth === 0 ? NAMA[d.name] ?? d.name : d.name}</span>
              <span className="ml-auto rounded-full bg-white/10 px-2 py-0.5 text-[11px] text-mute">{count(d)}</span>
            </summary>
            <Isi n={d} id={id} depth={depth + 1} pdfRe={pdfRe} />
          </details>
        </li>
      ))}
      {files.map((f) => (
        <li key={f.path} className="flex items-center gap-2 rounded-md px-2 py-1 text-sm hover:bg-white/5">
          <span>📄</span>
          <a href={`/api/proyek/${id}/dok?path=${encodeURIComponent(f.path)}`} target="_blank" className="min-w-0 flex-1 truncate text-mute hover:text-white" title={f.path}>{f.name}</a>
          <span className="shrink-0 text-[11px] text-mute/60">{kb(f.size)}</span>
          {pdfRe.test(f.path) && !/listing|laporan|gaya/.test(f.path) && (
            <a href={`/api/proyek/${id}/ebook?format=pdf&dok=${encodeURIComponent(f.path)}`} className="shrink-0 text-xs text-lime hover:underline">PDF</a>
          )}
        </li>
      ))}
    </ul>
  );
}

export function FolderTree({ docs, id }: { docs: Doc[]; id: number }) {
  const root = build(docs);
  return (
    <div className="rounded-xl border border-line/60 bg-ink/40 p-2">
      <Isi n={root} id={id} depth={0} pdfRe={/^(final|kursus)\/[a-z0-9._-]+\.md$/i} />
    </div>
  );
}
