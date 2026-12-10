"use client";
import { useEffect, useRef, useState } from "react";
import { Drop, Seg } from "./ui";
import { EXT, baseName, canvasToBlob, download, kb, loadImage, type Fmt } from "./util";

const FORMATS = [
  ["image/jpeg", "JPG"],
  ["image/png", "PNG"],
  ["image/webp", "WEBP"],
] as const;

export function ToolRunner({ slug }: { slug: string }) {
  switch (slug) {
    case "gabung-gambar":
      return <Gabung />;
    case "kompres":
      return <Kompres />;
    case "konversi":
      return <Konversi />;
    case "teks-gambar":
      return <TeksGambar />;
    case "rasio":
      return <Rasio />;
    default:
      return null;
  }
}

function Preview({ canvas }: { canvas: HTMLCanvasElement | null }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.innerHTML = "";
    if (canvas) {
      canvas.style.maxWidth = "100%";
      canvas.style.maxHeight = "70vh";
      canvas.style.margin = "0 auto";
      canvas.style.display = "block";
      el.appendChild(canvas);
    }
  }, [canvas]);
  return <div ref={ref} className="card overflow-hidden bg-[repeating-conic-gradient(#1a2340_0_25%,#121a33_0_50%)] bg-[length:20px_20px] p-3" />;
}

/* ---------- Gabung Gambar ---------- */
function Gabung() {
  const [files, setFiles] = useState<File[]>([]);
  const [layout, setLayout] = useState<"h" | "v" | "grid">("h");
  const [gap, setGap] = useState(10);
  const [bg, setBg] = useState("#ffffff");
  const [fmt, setFmt] = useState<Fmt>("image/jpeg");
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!files.length) return setCanvas(null);
    let cancelled = false;
    (async () => {
      const imgs = await Promise.all(files.map(loadImage));
      const c = document.createElement("canvas");
      const ctx = c.getContext("2d")!;
      if (layout === "h") {
        const h = Math.min(...imgs.map((i) => i.naturalHeight), 2000);
        const ws = imgs.map((i) => Math.round((i.naturalWidth * h) / i.naturalHeight));
        c.width = ws.reduce((a, b) => a + b, 0) + gap * (imgs.length + 1);
        c.height = h + gap * 2;
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, c.width, c.height);
        let x = gap;
        imgs.forEach((im, k) => {
          ctx.drawImage(im, x, gap, ws[k], h);
          x += ws[k] + gap;
        });
      } else if (layout === "v") {
        const w = Math.min(...imgs.map((i) => i.naturalWidth), 2000);
        const hs = imgs.map((i) => Math.round((i.naturalHeight * w) / i.naturalWidth));
        c.width = w + gap * 2;
        c.height = hs.reduce((a, b) => a + b, 0) + gap * (imgs.length + 1);
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, c.width, c.height);
        let y = gap;
        imgs.forEach((im, k) => {
          ctx.drawImage(im, gap, y, w, hs[k]);
          y += hs[k] + gap;
        });
      } else {
        const cols = Math.ceil(Math.sqrt(imgs.length));
        const rows = Math.ceil(imgs.length / cols);
        const cell = Math.min(800, Math.min(...imgs.map((i) => Math.min(i.naturalWidth, i.naturalHeight))));
        c.width = cols * cell + gap * (cols + 1);
        c.height = rows * cell + gap * (rows + 1);
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, c.width, c.height);
        imgs.forEach((im, k) => {
          const s = Math.min(im.naturalWidth, im.naturalHeight);
          const sx = (im.naturalWidth - s) / 2;
          const sy = (im.naturalHeight - s) / 2;
          const x = gap + (k % cols) * (cell + gap);
          const y = gap + Math.floor(k / cols) * (cell + gap);
          ctx.drawImage(im, sx, sy, s, s, x, y, cell, cell);
        });
      }
      if (!cancelled) setCanvas(c);
    })();
    return () => {
      cancelled = true;
    };
  }, [files, layout, gap, bg]);

  return (
    <div className="space-y-5">
      <Drop multiple onFiles={(f) => setFiles((old) => [...old, ...f].slice(0, 12))} label="Pilih 2-12 foto" />
      {files.length > 0 && (
        <>
          <div className="card space-y-4 p-5">
            <div className="flex flex-wrap items-center gap-2 text-sm text-mute">
              {files.map((f, i) => (
                <span key={i} className="flex items-center gap-1 rounded-full bg-white/5 px-2.5 py-1">
                  {f.name.slice(0, 18)}
                  <button onClick={() => setFiles(files.filter((_, j) => j !== i))} className="hover:text-white">✕</button>
                </span>
              ))}
            </div>
            <Seg value={layout} onChange={setLayout} options={[["h", "Menyamping"], ["v", "Menurun"], ["grid", "Grid kotak"]] as const} />
            <div className="flex flex-wrap items-center gap-5 text-sm">
              <label className="flex items-center gap-2">Jarak <input type="range" min={0} max={60} value={gap} onChange={(e) => setGap(+e.target.value)} /> {gap}px</label>
              <label className="flex items-center gap-2">Latar <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} /></label>
              <Seg value={fmt} onChange={setFmt} options={FORMATS} />
            </div>
          </div>
          <Preview canvas={canvas} />
          <button disabled={!canvas} onClick={async () => canvas && download(await canvasToBlob(canvas, fmt), `gabungan-axelon.${EXT[fmt]}`)} className="btn-primary">
            Unduh Hasil
          </button>
        </>
      )}
    </div>
  );
}

/* ---------- Kompres & Ubah Ukuran ---------- */
type Out = { name: string; before: number; blob: Blob; w: number; h: number };

function Kompres() {
  const [files, setFiles] = useState<File[]>([]);
  const [maxW, setMaxW] = useState(1600);
  const [q, setQ] = useState(75);
  const [fmt, setFmt] = useState<Fmt>("image/jpeg");
  const [outs, setOuts] = useState<Out[]>([]);
  const [busy, setBusy] = useState(false);

  async function run() {
    setBusy(true);
    const res: Out[] = [];
    for (const f of files) {
      const im = await loadImage(f);
      const scale = Math.min(1, maxW / im.naturalWidth);
      const c = document.createElement("canvas");
      c.width = Math.round(im.naturalWidth * scale);
      c.height = Math.round(im.naturalHeight * scale);
      const ctx = c.getContext("2d")!;
      if (fmt === "image/jpeg") {
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, c.width, c.height);
      }
      ctx.drawImage(im, 0, 0, c.width, c.height);
      res.push({ name: `${baseName(f.name)}-kecil.${EXT[fmt]}`, before: f.size, blob: await canvasToBlob(c, fmt, q / 100), w: c.width, h: c.height });
    }
    setOuts(res);
    setBusy(false);
  }

  return (
    <div className="space-y-5">
      <Drop multiple onFiles={(f) => { setFiles(f); setOuts([]); }} />
      {files.length > 0 && (
        <div className="card space-y-4 p-5 text-sm">
          <div>{files.length} foto dipilih</div>
          <label className="flex items-center gap-2">Lebar maksimal <input type="number" className="input w-28 py-1.5" value={maxW} min={100} max={8000} onChange={(e) => setMaxW(+e.target.value || 1600)} /> px</label>
          <label className="flex items-center gap-2">Kualitas <input type="range" min={30} max={95} value={q} onChange={(e) => setQ(+e.target.value)} /> {q}%</label>
          <Seg value={fmt} onChange={setFmt} options={FORMATS.filter(([v]) => v !== "image/png")} />
          <button onClick={run} disabled={busy} className="btn-primary">{busy ? "Memproses..." : "Kompres Sekarang"}</button>
        </div>
      )}
      <Results outs={outs} />
    </div>
  );
}

function Results({ outs }: { outs: Out[] }) {
  if (!outs.length) return null;
  return (
    <div className="card divide-y divide-line">
      {outs.map((o) => (
        <div key={o.name} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
          <div>
            <div className="font-medium">{o.name}</div>
            <div className="text-mute">
              {o.w}×{o.h} · {kb(o.before)} → <span className="text-lime">{kb(o.blob.size)}</span>
              {o.blob.size < o.before && ` (hemat ${Math.round((1 - o.blob.size / o.before) * 100)}%)`}
            </div>
          </div>
          <button onClick={() => download(o.blob, o.name)} className="btn-ghost py-1.5">Unduh</button>
        </div>
      ))}
      {outs.length > 1 && (
        <div className="p-4">
          <button onClick={() => outs.forEach((o, i) => setTimeout(() => download(o.blob, o.name), i * 300))} className="btn-primary">Unduh Semua</button>
        </div>
      )}
    </div>
  );
}

/* ---------- Ubah Format ---------- */
function Konversi() {
  const [files, setFiles] = useState<File[]>([]);
  const [fmt, setFmt] = useState<Fmt>("image/png");
  const [outs, setOuts] = useState<Out[]>([]);
  async function run() {
    const res: Out[] = [];
    for (const f of files) {
      const im = await loadImage(f);
      const c = document.createElement("canvas");
      c.width = im.naturalWidth;
      c.height = im.naturalHeight;
      const ctx = c.getContext("2d")!;
      if (fmt === "image/jpeg") {
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, c.width, c.height);
      }
      ctx.drawImage(im, 0, 0);
      res.push({ name: `${baseName(f.name)}.${EXT[fmt]}`, before: f.size, blob: await canvasToBlob(c, fmt, 0.92), w: c.width, h: c.height });
    }
    setOuts(res);
  }
  return (
    <div className="space-y-5">
      <Drop multiple onFiles={(f) => { setFiles(f); setOuts([]); }} />
      {files.length > 0 && (
        <div className="card space-y-4 p-5 text-sm">
          <div>{files.length} foto dipilih. Ubah ke:</div>
          <Seg value={fmt} onChange={setFmt} options={FORMATS} />
          <button onClick={run} className="btn-primary">Ubah Format</button>
        </div>
      )}
      <Results outs={outs} />
    </div>
  );
}

/* ---------- Teks di Gambar ---------- */
function TeksGambar() {
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("PROMO 50%");
  const [sub, setSub] = useState("Hanya hari ini");
  const [pos, setPos] = useState<"top" | "mid" | "bot">("bot");
  const [size, setSize] = useState(8);
  const [color, setColor] = useState("#ffffff");
  const [band, setBand] = useState(true);
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!file) return setCanvas(null);
    let cancelled = false;
    (async () => {
      const im = await loadImage(file);
      const c = document.createElement("canvas");
      c.width = im.naturalWidth;
      c.height = im.naturalHeight;
      const ctx = c.getContext("2d")!;
      ctx.drawImage(im, 0, 0);
      const fs = Math.round((c.width * size) / 100);
      const ss = Math.round(fs * 0.45);
      const blockH = fs + (sub ? ss * 1.4 : 0) + fs * 0.8;
      const y0 = pos === "top" ? 0 : pos === "mid" ? (c.height - blockH) / 2 : c.height - blockH;
      if (band) {
        const g = ctx.createLinearGradient(0, y0, 0, y0 + blockH);
        g.addColorStop(0, "rgba(0,0,0,0.55)");
        g.addColorStop(1, "rgba(0,0,0,0.55)");
        ctx.fillStyle = g;
        ctx.fillRect(0, y0, c.width, blockH);
      }
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillStyle = color;
      ctx.shadowColor = "rgba(0,0,0,.5)";
      ctx.shadowBlur = fs * 0.15;
      ctx.font = `800 ${fs}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(text, c.width / 2, y0 + fs * 0.4, c.width * 0.94);
      if (sub) {
        ctx.font = `600 ${ss}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillText(sub, c.width / 2, y0 + fs * 0.4 + fs * 1.05, c.width * 0.94);
      }
      if (!cancelled) setCanvas(c);
    })();
    return () => {
      cancelled = true;
    };
  }, [file, text, sub, pos, size, color, band]);

  return (
    <div className="space-y-5">
      <Drop onFiles={(f) => setFile(f[0])} />
      {file && (
        <>
          <div className="card grid gap-4 p-5 text-sm md:grid-cols-2">
            <div><label className="label">Teks utama</label><input className="input" value={text} onChange={(e) => setText(e.target.value)} /></div>
            <div><label className="label">Teks kecil</label><input className="input" value={sub} onChange={(e) => setSub(e.target.value)} /></div>
            <Seg value={pos} onChange={setPos} options={[["top", "Atas"], ["mid", "Tengah"], ["bot", "Bawah"]] as const} />
            <div className="flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2">Ukuran <input type="range" min={3} max={16} value={size} onChange={(e) => setSize(+e.target.value)} /></label>
              <label className="flex items-center gap-2">Warna <input type="color" value={color} onChange={(e) => setColor(e.target.value)} /></label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={band} onChange={(e) => setBand(e.target.checked)} /> Latar gelap</label>
            </div>
          </div>
          <Preview canvas={canvas} />
          <button disabled={!canvas} onClick={async () => canvas && download(await canvasToBlob(canvas, "image/jpeg", 0.92), `${baseName(file.name)}-teks.jpg`)} className="btn-primary">
            Unduh Hasil
          </button>
        </>
      )}
    </div>
  );
}

/* ---------- Potong Rasio ---------- */
const RATIOS = [
  ["1:1", "1:1 Feed"],
  ["4:5", "4:5 Feed IG"],
  ["9:16", "9:16 Story/Reels"],
  ["16:9", "16:9 YouTube"],
  ["3:4", "3:4 Marketplace"],
] as const;

function Rasio() {
  const [file, setFile] = useState<File | null>(null);
  const [ratio, setRatio] = useState<(typeof RATIOS)[number][0]>("1:1");
  const [offset, setOffset] = useState(50);
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!file) return setCanvas(null);
    let cancelled = false;
    (async () => {
      const im = await loadImage(file);
      const [rw, rh] = ratio.split(":").map(Number);
      const W = im.naturalWidth;
      const H = im.naturalHeight;
      let cw = W;
      let ch = Math.round((W * rh) / rw);
      if (ch > H) {
        ch = H;
        cw = Math.round((H * rw) / rh);
      }
      const sx = ((W - cw) * offset) / 100;
      const sy = ((H - ch) * offset) / 100;
      const c = document.createElement("canvas");
      c.width = cw;
      c.height = ch;
      c.getContext("2d")!.drawImage(im, sx, sy, cw, ch, 0, 0, cw, ch);
      if (!cancelled) setCanvas(c);
    })();
    return () => {
      cancelled = true;
    };
  }, [file, ratio, offset]);

  return (
    <div className="space-y-5">
      <Drop onFiles={(f) => setFile(f[0])} />
      {file && (
        <>
          <div className="card space-y-4 p-5 text-sm">
            <Seg value={ratio} onChange={setRatio} options={RATIOS} />
            <label className="flex items-center gap-2">Geser posisi <input type="range" min={0} max={100} value={offset} onChange={(e) => setOffset(+e.target.value)} /></label>
          </div>
          <Preview canvas={canvas} />
          <button disabled={!canvas} onClick={async () => canvas && download(await canvasToBlob(canvas, "image/jpeg", 0.92), `${baseName(file.name)}-${ratio.replace(":", "x")}.jpg`)} className="btn-primary">
            Unduh Hasil
          </button>
        </>
      )}
    </div>
  );
}
