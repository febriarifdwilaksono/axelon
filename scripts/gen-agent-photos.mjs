// Foto profil agen (potret realistis, latar putih) pakai Cloudflare Workers AI, gaya sama dengan foto agen Ebook.
// Jalankan: CF_ACCOUNT_ID=.. CF_AI_TOKEN=.. node scripts/gen-agent-photos.mjs tiktok [--force]
// Hasil: public/agen/<platform>/<nama>.jpg (640×800) + kecil/<nama>.webp (96px) bila ffmpeg tersedia.
import fs from "node:fs";
import { execFileSync } from "node:child_process";
const ORANG = {
  tiktok: {
    satya: "a confident Indonesian man in his mid 30s, short neat black hair, light stubble, wearing a black crew-neck t-shirt under an olive bomber jacket, warm smile",
    arya: "a young Indonesian man in his late 20s, wavy black hair, round glasses, wearing a denim shirt, curious friendly expression",
    sinta: "an Indonesian woman in her early 30s, shoulder-length straight black hair, wearing a cream blazer over a white top, calm confident smile",
    intan: "a young Indonesian woman in her mid 20s wearing a soft pastel pink hijab and a white blouse, cheerful smile",
    bagas: "an Indonesian man in his late 20s, short undercut black hair, wearing a grey hoodie, expressive friendly grin",
    putri: "a young Indonesian woman in her mid 20s, long black hair in a low ponytail, wearing a mustard knit sweater, bright smile",
    reza: "an Indonesian man in his early 30s, medium length black hair tied back, wearing a black turtleneck, creative relaxed smile",
    rendra: "an Indonesian man in his early 30s, short curly black hair, wearing a navy overshirt with headphones around his neck, focused friendly smile",
  },
};
const STYLE = "professional studio headshot portrait photo, upper body, facing camera, plain soft white background, soft even lighting, natural skin texture, sharp focus, 85mm, no text, no logo";
const [platform = "tiktok", ...rest] = process.argv.slice(2);
const force = rest.includes("--force");
const { CF_ACCOUNT_ID, CF_AI_TOKEN } = process.env;
if (!CF_ACCOUNT_ID || !CF_AI_TOKEN) throw new Error("CF_ACCOUNT_ID/CF_AI_TOKEN kosong");
const list = ORANG[platform];
if (!list) throw new Error("platform tidak dikenal");
const dir = `public/agen/${platform}`;
fs.mkdirSync(`${dir}/kecil`, { recursive: true });
let ff = true;
try { execFileSync("ffmpeg", ["-version"], { stdio: "ignore" }); } catch { ff = false; }
for (const [nama, orang] of Object.entries(list)) {
  const out = `${dir}/${nama}.jpg`;
  if (fs.existsSync(out) && !force) { console.log("lewati", nama); continue; }
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/ai/run/@cf/black-forest-labs/flux-1-schnell`, {
    method: "POST",
    headers: { authorization: `Bearer ${CF_AI_TOKEN}`, "content-type": "application/json" },
    body: JSON.stringify({ prompt: `${orang}, ${STYLE}`, steps: 8 }),
  });
  const j = await r.json();
  if (!j?.result?.image) { console.log("gagal", nama, r.status); continue; }
  const raw = `${dir}/${nama}.raw.jpg`;
  fs.writeFileSync(raw, Buffer.from(j.result.image, "base64"));
  if (ff) {
    execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", raw, "-vf", "scale=640:800:force_original_aspect_ratio=increase,crop=640:800", "-q:v", "3", out]);
    execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", out, "-vf", "scale=96:120,crop=96:96:0:4", `${dir}/kecil/${nama}.webp`]);
    fs.unlinkSync(raw);
  } else fs.renameSync(raw, out);
  console.log("ok", nama);
}
