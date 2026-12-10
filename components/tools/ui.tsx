"use client";
import { useRef, useState } from "react";

export function Drop({ multiple, onFiles, label }: { multiple?: boolean; onFiles: (f: File[]) => void; label?: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  return (
    <div
      onClick={() => ref.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        const f = Array.from(e.dataTransfer.files).filter((x) => x.type.startsWith("image/"));
        if (f.length) onFiles(multiple ? f : f.slice(0, 1));
      }}
      className={`grid cursor-pointer place-items-center rounded-2xl border-2 border-dashed p-10 text-center transition ${over ? "border-brand bg-brand/10" : "border-line hover:border-brand"}`}
    >
      <div>
        <div className="text-3xl">📁</div>
        <div className="mt-2 font-semibold">{label ?? (multiple ? "Pilih atau seret beberapa foto" : "Pilih atau seret foto")}</div>
        <div className="mt-1 text-xs text-mute">PNG, JPG, WEBP</div>
      </div>
      <input
        ref={ref}
        type="file"
        accept="image/*"
        multiple={multiple}
        hidden
        onChange={(e) => {
          const f = Array.from(e.target.files ?? []);
          if (f.length) onFiles(f);
          e.target.value = "";
        }}
      />
    </div>
  );
}

export function Seg<T extends string>({ value, options, onChange }: { value: T; options: readonly (readonly [T, string])[]; onChange: (v: T) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(([v, l]) => (
        <button key={v} type="button" onClick={() => onChange(v)} className={`rounded-full border px-3 py-1 text-sm ${value === v ? "border-brand bg-brand/20" : "border-line hover:border-brand"}`}>
          {l}
        </button>
      ))}
    </div>
  );
}
