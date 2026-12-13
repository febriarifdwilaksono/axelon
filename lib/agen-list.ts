// Daftar agen per platform, diturunkan dari tahap tim (lib/teams.ts). Dipakai katalog & profil agen.
import { TEAMS_AKTIF, getTeam, type Team } from "./teams";
import { agentSlug } from "./skills";

export type AgenInfo = { nama: string; slug: string; emoji: string; peran: string; direktur: boolean; tim: Team; tugas: { key: string; title: string; task: string; output: string }[] };

export function agenTim(t: Team): AgenInfo[] {
  const m = new Map<string, AgenInfo>();
  m.set(t.director.name, { nama: t.director.name, slug: agentSlug(t.director.name), emoji: t.director.emoji, peran: t.director.role, direktur: true, tim: t, tugas: [] });
  for (const s of t.steps) {
    const a = m.get(s.agent) ?? { nama: s.agent, slug: agentSlug(s.agent), emoji: s.emoji, peran: "", direktur: false, tim: t, tugas: [] };
    a.tugas.push({ key: s.key, title: s.title, task: s.task, output: s.output });
    m.set(s.agent, a);
  }
  return [...m.values()].map((a) => ({ ...a, peran: a.peran || a.tugas.map((x) => x.title).join(", ") }));
}

/**
 * Katalog agen UNIK lintas platform. Satu nama = satu agen = satu skill (di platform rumahnya).
 * Kalau nama yang sama muncul di dua platform, agennya digabung (bukan diduplikasi): rumahnya platform pertama,
 * platform lain tercatat di `juga`. Proyek memakai agen dari katalog ini lewat tautan (slug), tidak menyalin.
 */
export type AgenKatalog = AgenInfo & { juga: Team[] };

let _katalog: AgenKatalog[] | null = null;
export function katalogAgen(): AgenKatalog[] {
  if (_katalog) return _katalog;
  const m = new Map<string, AgenKatalog>();
  for (const t of TEAMS_AKTIF)
    for (const a of agenTim(t)) {
      const ada = m.get(a.slug);
      if (ada) ada.juga.push(t);
      else m.set(a.slug, { ...a, juga: [] });
    }
  _katalog = [...m.values()];
  const ganda = _katalog.filter((a) => a.juga.length);
  if (ganda.length) console.warn(`[agen] nama agen dipakai >1 platform, digabung jadi satu agen: ${ganda.map((a) => a.nama).join(", ")}`);
  return _katalog;
}

export const semuaAgen = katalogAgen;
export const agenBySlug = (slug: string) => katalogAgen().find((a) => a.slug === slug) ?? null;

/** Nama agen yang tercatat di lebih dari satu platform aktif (harusnya kosong; dipakai pemeriksaan). */
export const agenGanda = () => katalogAgen().filter((a) => a.juga.length > 0).map((a) => `${a.nama} (${[a.tim, ...a.juga].map((t) => t.slug).join(", ")})`);

export function cariAgen(tim: string, slug: string) {
  const t = TEAMS_AKTIF.find((x) => x.slug === tim) && getTeam(tim);
  const a = t ? agenTim(t).find((x) => x.slug === slug) : null;
  if (a) return a;
  // Agen yang rumahnya di platform lain tetap satu profil yang sama.
  const k = agenBySlug(slug);
  return k ? { ...k } : null;
}
