// Pemilih agen proyek (form biasa, tanpa JS). Daftar diambil dari katalog agen unik: tiap agen muncul sekali,
// agen platform lain hanya ditautkan ke proyek, tidak disalin.
import { agenTim, katalogAgen } from "@/lib/agen-list";
import { agentThumb } from "@/lib/agent-photo";
import type { Team } from "@/lib/teams";

function Foto({ tim, nama, emoji }: { tim: string; nama: string; emoji: string }) {
  const f = agentThumb(tim, nama);
  return f ? <img src={f} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover" /> : <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/5 text-xl">{emoji}</span>;
}

export function PilihAgen({ team, terpilih, kunci }: { team: Team; terpilih: string[]; kunci: Set<string> }) {
  const pilih = new Set(terpilih);
  const milik = agenTim(team);
  const lain = katalogAgen().filter((a) => !a.direktur && !milik.some((m) => m.slug === a.slug));
  const grup = new Map<string, typeof lain>();
  for (const a of lain) grup.set(a.tim.slug, [...(grup.get(a.tim.slug) ?? []), a]);
  const kartu = "flex cursor-pointer items-center gap-3 rounded-xl border border-line/70 bg-white/[0.02] p-3 transition hover:border-brand/60 has-[:checked]:border-brand has-[:checked]:bg-brand/10 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50";

  return (
    <div className="space-y-5">
      <input type="hidden" name="pilih_agen" value="1" />
      <div>
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="text-sm font-bold">{team.emoji} Tim {team.name}</h3>
          <span className="text-[11px] text-mute">Hilangkan centang = tahap agen itu dilewati</span>
        </div>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {milik.map((a) => (
            <label key={a.slug} className={kartu}>
              {a.direktur && <input type="hidden" name="agen" value={a.slug} />}
              <input type="checkbox" name={a.direktur ? undefined : "agen"} value={a.slug} defaultChecked={a.direktur || pilih.has(a.slug)} disabled={a.direktur} className="h-4 w-4 accent-violet-500" />
              <Foto tim={team.slug} nama={a.nama} emoji={a.emoji} />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">{a.nama} {a.direktur && <span className="ml-1 rounded-full bg-brand/25 px-1.5 py-0.5 text-[10px] font-normal text-violet-200">Direktur · wajib</span>}</span>
                <span className="block truncate text-[11px] text-mute">{a.peran}</span>
              </span>
            </label>
          ))}
        </div>
      </div>
      {grup.size > 0 && (
        <div>
          <h3 className="text-sm font-bold">Tambah agen dari platform lain</h3>
          <p className="text-[11px] text-mute">Agen yang sama dipakai bersama lintas proyek (ditautkan, bukan disalin), jadi skill-nya tidak pernah dobel.</p>
          {[...grup.entries()].map(([slug, list]) => {
            const terkunci = kunci.has(slug);
            return (
              <div key={slug} className="mt-3">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-mute">{list[0].tim.emoji} {list[0].tim.name}{terkunci ? " · 🔒 butuh langganan platform ini" : ""}</div>
                <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
                  {list.map((a) => (
                    <label key={a.slug} className={kartu}>
                      <input type="checkbox" name="agen" value={a.slug} defaultChecked={pilih.has(a.slug)} disabled={terkunci} className="h-4 w-4 accent-violet-500" />
                      <Foto tim={a.tim.slug} nama={a.nama} emoji={a.emoji} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold">{a.nama}</span>
                        <span className="block truncate text-[11px] text-mute">{a.peran}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function PilihModul({ aktif, opsi }: { aktif: Set<string>; opsi: readonly { key: string; label: string; ikon: string; desc: string }[] }) {
  return (
    <div>
      <input type="hidden" name="pilih_modul" value="1" />
      <div className="grid gap-2 sm:grid-cols-2">
        {opsi.map((m) => (
          <label key={m.key} className="flex cursor-pointer items-center gap-3 rounded-xl border border-line/70 bg-white/[0.02] p-3 transition hover:border-brand/60 has-[:checked]:border-brand has-[:checked]:bg-brand/10">
            <input type="checkbox" name="modul" value={m.key} defaultChecked={aktif.has(m.key)} className="h-4 w-4 accent-violet-500" />
            <span className="text-lg">{m.ikon}</span>
            <span className="min-w-0"><span className="block text-sm font-semibold">{m.label}</span><span className="block truncate text-[11px] text-mute">{m.desc}</span></span>
          </label>
        ))}
      </div>
    </div>
  );
}
