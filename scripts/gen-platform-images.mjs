// Bikin gambar sampul Platform AI pakai Cloudflare Workers AI.
// Jalankan: CF_ACCOUNT_ID=.. CF_AI_TOKEN=.. node scripts/gen-platform-images.mjs [--force]
import fs from "node:fs";
const MASCOT =
  "the same cute 3D cartoon mascot in every image: a small friendly round white robot with a glossy violet-to-cyan gradient visor face showing happy eyes, short arms, Pixar style";
const STYLE = "vibrant colors, soft cinematic lighting, depth of field, clean wide composition with the mascot in the center, no text, no letters, no logo";
const SCENES = {
  "jualan-shopee": "packing orange parcels at a cozy Indonesian online shop desk with a phone showing an order notification, boxes and bubble wrap",
  "konten-instagram": "taking a photo of a coffee product with a smartphone on a tripod, ring light, pastel aesthetic studio with plants",
  "iklan-meta": "in front of a large screen with rising ad performance charts and target audience icons, modern marketing office",
  "video-tiktok": "filming itself with a phone on a gimbal, colorful neon room, short-video creator setup",
  "jualan-tokopedia-tiktok": "juggling green and black shopping bags between two glowing phone screens, busy e-commerce warehouse",
  "wa-broadcast": "sending many green chat bubbles from a phone to happy customers, small Indonesian warung shop front",
  "video-animasi": "directing an animation studio with storyboard sketches pinned on the wall, clapperboard and a film camera",
  "youtube": "hosting a talk show on a YouTube studio set with a red play-button shaped neon light, microphone and camera",
  "ebook": "writing a glowing book at a wooden desk surrounded by floating pages and coffee, cozy library",
  "landing-page": "assembling a giant web page layout on a big monitor with blocks, buttons and a rocket launching",
  "brand": "painting a big colorful brand logo shape on a canvas, color swatches and design tools around, design studio",
  "pembukuan": "using a calculator next to neat ledgers, receipts and a laptop showing a profit chart, tidy small business office",
  "ekspor": "holding a clipboard at a busy Indonesian seaport with stacked shipping containers, cranes and a big cargo ship at golden sunset",
};
const force = process.argv.includes("--force");
const { CF_ACCOUNT_ID, CF_AI_TOKEN } = process.env;
if (!CF_ACCOUNT_ID || !CF_AI_TOKEN) throw new Error("CF_ACCOUNT_ID/CF_AI_TOKEN kosong");
fs.mkdirSync("public/platform", { recursive: true });
for (const [slug, scene] of Object.entries(SCENES)) {
  const out = `public/platform/${slug}.jpg`;
  if (fs.existsSync(out) && !force) { console.log("lewati", slug); continue; }
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/ai/run/@cf/black-forest-labs/flux-1-schnell`, {
    method: "POST",
    headers: { authorization: `Bearer ${CF_AI_TOKEN}`, "content-type": "application/json" },
    body: JSON.stringify({ prompt: `${MASCOT}, ${scene}, ${STYLE}`, steps: 8 }),
  });
  const j = await r.json();
  if (!j?.result?.image) { console.log("gagal", slug, r.status); continue; }
  fs.writeFileSync(out, Buffer.from(j.result.image, "base64"));
  console.log("ok", slug);
}
