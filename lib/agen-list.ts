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

export const semuaAgen = () => TEAMS_AKTIF.flatMap(agenTim);

export function cariAgen(tim: string, slug: string) {
  const t = TEAMS_AKTIF.find((x) => x.slug === tim) && getTeam(tim);
  return t ? agenTim(t).find((a) => a.slug === slug) ?? null : null;
}
