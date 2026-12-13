import fs from "node:fs";
import path from "node:path";
import type { Team } from "@/lib/teams";

function hasImage(slug: string) {
  try {
    return fs.existsSync(path.join(process.cwd(), "public", "platform", `${slug}.jpg`));
  } catch {
    return false;
  }
}

// Sampul bergambar + animasi halus untuk tiap Platform AI.
export function PlatformCover({ team, className = "" }: { team: Team; className?: string }) {
  const img = hasImage(team.slug);
  return (
    <div className={`group relative aspect-video overflow-hidden ${className.includes("rounded-none") ? "" : "rounded-xl"} bg-gradient-to-br from-brand/40 via-ink to-brand-2/30 ${className}`}>
      {img ? (
        <img src={`/platform/${team.slug}-800.webp`} srcSet={`/platform/${team.slug}-800.webp 800w, /platform/${team.slug}.jpg 1344w`} sizes="(min-width: 1024px) 50vw, 100vw" alt={team.name} loading="lazy" className="cover-kenburns absolute inset-0 h-full w-full max-w-full object-cover" />
      ) : (
        <div className="cover-float grid h-full w-full place-items-center text-6xl">{team.emoji}</div>
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/50 via-transparent to-transparent" />
      <div className="cover-shine pointer-events-none absolute inset-0" />
      <span className="absolute bottom-2 left-3 rounded-full bg-ink/70 px-2 py-0.5 text-[11px] backdrop-blur">
        {team.director.emoji} Direktur {team.director.name}
      </span>
    </div>
  );
}
