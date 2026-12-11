// Skill direktur & agen disimpan sebagai file di repo: skills/<platform>/<agen>.md.
// Edit di GitHub, deploy, langsung dipakai semua pengguna.
import fs from "node:fs";
import path from "node:path";

export const agentSlug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const ROOT = path.join(process.cwd(), "skills");
const cache = new Map<string, { at: number; text: string | null }>();

/** Lokasi file skill: skills/<platform>/<agen>.md, atau folder rapi skills/<platform>/<NN>-<agen>-<fungsi>/SKILL.md. */
export function skillPath(platform: string, who: string): string | null {
  const flat = path.join(ROOT, platform, `${who}.md`);
  if (fs.existsSync(flat)) return flat;
  try {
    const d = fs.readdirSync(path.join(ROOT, platform)).find((n) => new RegExp(`^\\d+-${who}(-|$)`).test(n));
    if (d) { const f = path.join(ROOT, platform, d, "SKILL.md"); if (fs.existsSync(f)) return f; }
  } catch { /* platform tidak ada */ }
  return null;
}

export function loadSkill(platform: string, who: string): string | null {
  const key = `${platform}/${who}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < 60_000) return hit.text;
  let text: string | null = null;
  if (/^[a-z0-9-]+$/.test(platform) && /^[a-z0-9-]+$/.test(who)) {
    try {
      const f = skillPath(platform, who);
      text = f ? fs.readFileSync(f, "utf8").replace(/^---[\s\S]*?---\s*/, "") : null;
    } catch {
      text = null;
    }
  }
  cache.set(key, { at: Date.now(), text });
  return text;
}

/** Bagian skill agen untuk satu tahap (## Tahap: ... (`key`)), atau seluruh skill bila tidak ketemu. */
export function stepSkill(platform: string, agent: string, stepKey: string) {
  const full = loadSkill(platform, agentSlug(agent));
  if (!full) return null;
  const parts = full.split(/\n(?=## )/);
  const sec = parts.find((p) => p.startsWith("## Tahap:") && p.includes(`(\`${stepKey}\`)`));
  const extra = parts.filter((p) => /^## (Metode pendukung|Alat gratis pendukung|Aturan umum)/.test(p));
  return [sec ?? full, ...extra].filter(Boolean).join("\n\n");
}

/** Lampiran = metode dari repo open source yang disalin ke skills/_lib/<sumber>/<nama>.md (lihat skills/README.md). */
export function loadLampiran(name: string): string | null {
  const n = name.trim().replace(/\.md$/, "");
  if (!/^[a-z0-9-]+\/[a-z0-9-]+$/.test(n)) return null;
  const key = `_lib/${n}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < 60_000) return hit.text;
  let text: string | null = null;
  try {
    text = fs.readFileSync(path.join(ROOT, "_lib", `${n}.md`), "utf8");
  } catch {
    text = null;
  }
  cache.set(key, { at: Date.now(), text });
  return text;
}

/** Daftar lampiran yang dipasang di frontmatter skill agen (lampiran: [a/b, c/d]). */
export function agentLampiran(platform: string, who: string): string[] {
  if (!/^[a-z0-9-]+$/.test(platform) || !/^[a-z0-9-]+$/.test(who)) return [];
  try {
    const f = skillPath(platform, who);
    if (!f) return [];
    const raw = fs.readFileSync(f, "utf8");
    const m = raw.match(/^---[\s\S]*?\nlampiran:\s*\[([^\]]*)\]/);
    return m ? m[1].split(",").map((x) => x.trim()).filter(Boolean) : [];
  } catch {
    return [];
  }
}
