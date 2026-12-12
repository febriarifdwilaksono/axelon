// Enkripsi kunci API penyedia di database (AES-256-GCM, kunci diturunkan dari BETTER_AUTH_SECRET).
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

function kunci() {
  const s = process.env.BETTER_AUTH_SECRET;
  if (!s) throw new Error("BETTER_AUTH_SECRET belum diisi");
  return createHash("sha256").update(`${s}:studio-penyedia`).digest();
}

export function enkrip(teks: string) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", kunci(), iv);
  const data = Buffer.concat([c.update(teks, "utf8"), c.final()]);
  return `v1:${iv.toString("base64")}:${c.getAuthTag().toString("base64")}:${data.toString("base64")}`;
}

export function dekrip(s: string) {
  const [v, iv, tag, data] = s.split(":");
  if (v !== "v1") throw new Error("format kunci tidak dikenal");
  const d = createDecipheriv("aes-256-gcm", kunci(), Buffer.from(iv, "base64"));
  d.setAuthTag(Buffer.from(tag, "base64"));
  return Buffer.concat([d.update(Buffer.from(data, "base64")), d.final()]).toString("utf8");
}

export function samarkan(k: string) {
  return k.length <= 8 ? "••••" : `${k.slice(0, 4)}••••${k.slice(-4)}`;
}
