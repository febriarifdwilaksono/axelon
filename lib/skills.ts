// Skill direktur & agen disimpan sebagai file di repo: skills/<platform>/<agen>.md.
// Edit di GitHub, deploy, langsung dipakai semua pengguna.
import fs from "node:fs";
import path from "node:path";

export const agentSlug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const ROOT = path.join(process.cwd(), "skills");
const cache = new Map<string, { at: number; text: string | null }>();

export function loadSkill(platform: string, who: string): string | null {
  const key = `${platform}/${who}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < 60_000) return hit.text;
  let text: string | null = null;
  if (/^[a-z0-9-]+$/.test(platform) && /^[a-z0-9-]+$/.test(who)) {
    try {
      text = fs.readFileSync(path.join(ROOT, platform, `${who}.md`), "utf8").replace(/^---[\s\S]*?---\s*/, "");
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
  const umum = parts.find((p) => p.startsWith("## Aturan umum"));
  return [sec ?? full, umum].filter(Boolean).join("\n\n");
}
