import Link from "next/link";
import { requireUser, userPlan } from "@/lib/session";
import { AGENTS } from "@/lib/agents";

export const metadata = { title: "Karyawan AI" };
export const dynamic = "force-dynamic";

export default async function Karyawan() {
  const user = await requireUser();
  const plan = userPlan(user);
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 lg:px-8">
      <h1 className="text-2xl font-bold">Karyawan AI</h1>
      <p className="mt-1 text-sm text-mute">Untuk tugas cepat satu kali. Pekerjaan besar lebih rapi lewat <Link href="/app/proyek/baru" className="underline">proyek tim agen</Link>.</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {AGENTS.map((a) => {
          const locked = !a.free && !plan.allAgents;
          return (
            <div key={a.slug} className={`card p-5 ${locked ? "opacity-60" : ""}`}>
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/5 text-2xl">{a.emoji}</span>
                <div>
                  <div className="font-semibold">{a.name}</div>
                  <div className="text-xs text-mute">{a.role}</div>
                </div>
                {locked && <Link href="/harga" className="ml-auto text-xs text-mute">🔒 Hemat+</Link>}
              </div>
              <p className="mt-3 text-sm text-mute">{a.intro}</p>
              {!locked && (
                <div className="mt-3 rounded-lg bg-ink px-3 py-2 text-xs text-lime">Di Claude: &quot;panggil {a.name} dari Axelon, {a.starters[0]?.toLowerCase()}&quot;</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
