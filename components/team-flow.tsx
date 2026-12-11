import type { Team } from "@/lib/teams";

// Alur tahapan tim dalam bentuk chip berurutan.
export function TeamFlow({ team, active = -1, done = -1 }: { team: Team; active?: number; done?: number }) {
  return (
    <ol className="flex flex-wrap items-center gap-1.5 text-xs">
      {team.steps.map((s, i) => {
        const state = i <= done ? "done" : i === active ? "active" : "todo";
        return (
          <li key={s.key} className="flex items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 ${
                state === "done"
                  ? "border-lime/40 bg-lime/10 text-lime"
                  : state === "active"
                    ? "border-brand bg-brand/20 text-white"
                    : "border-line text-mute"
              }`}
            >
              <span>{state === "done" ? "✓" : s.emoji}</span>
              {s.title}
            </span>
            {i < team.steps.length - 1 && <span className="text-line">→</span>}
          </li>
        );
      })}
    </ol>
  );
}
