"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

export type NavItem = { href: string; label: string; icon: string; badge?: string };
export type NavGroup = { title?: string; items: NavItem[] };

function isActive(path: string, href: string) {
  if (href === "/app") return path === "/app";
  return path === href || path.startsWith(href + "/");
}

function Items({ groups, path, onPick }: { groups: NavGroup[]; path: string; onPick?: () => void }) {
  return (
    <nav className="space-y-5">
      {groups.map((g, i) => (
        <div key={i}>
          {g.title && <div className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-mute/70">{g.title}</div>}
          <div className="space-y-0.5">
            {g.items.map((it) => {
              const on = isActive(path, it.href);
              return (
                <Link
                  key={it.href}
                  href={it.href}
                  onClick={onPick}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition ${on ? "bg-brand/15 font-semibold text-white" : "text-mute hover:bg-white/5 hover:text-white"}`}
                >
                  <span className="w-5 text-center text-base">{it.icon}</span>
                  <span className="flex-1">{it.label}</span>
                  {it.badge && <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] text-white">{it.badge}</span>}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}

export function AppNav({ groups, footer }: { groups: NavGroup[]; footer: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const current = groups.flatMap((g) => g.items).find((it) => isActive(path, it.href));
  return (
    <>
      {/* Mobile: tombol menu */}
      <div className="sticky top-16 z-20 flex items-center justify-between border-b border-line/60 bg-ink/90 px-4 py-2.5 backdrop-blur lg:hidden">
        <span className="text-sm font-semibold">{current ? `${current.icon} ${current.label}` : "Menu"}</span>
        <button onClick={() => setOpen((v) => !v)} className="rounded-lg border border-line px-3 py-1.5 text-sm">
          {open ? "Tutup" : "☰ Menu"}
        </button>
      </div>
      {open && (
        <div className="border-b border-line/60 bg-ink px-3 py-4 lg:hidden">
          <Items groups={groups} path={path} onPick={() => setOpen(false)} />
          <div className="mt-5 border-t border-line/60 pt-4">{footer}</div>
        </div>
      )}
      {/* Desktop: sidebar */}
      <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-60 shrink-0 flex-col overflow-y-auto border-r border-line/60 px-3 py-6 lg:flex">
        <Items groups={groups} path={path} />
        <div className="mt-auto border-t border-line/60 pt-4">{footer}</div>
      </aside>
    </>
  );
}
