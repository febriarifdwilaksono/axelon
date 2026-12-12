import fs from "node:fs";
import path from "node:path";

// Foto profil agen: public/agen/<platform>/<nama>.jpg (kalau ada).
export function agentPhoto(platform: string, name: string): string | null {
  const rel = `/agen/${platform}/${name.toLowerCase()}.jpg`;
  try {
    return fs.existsSync(path.join(process.cwd(), "public", rel)) ? rel : null;
  } catch {
    return null;
  }
}

// Versi kecil (96px WebP) untuk avatar bulat.
export function agentThumb(platform: string, name: string): string | null {
  const rel = `/agen/${platform}/kecil/${name.toLowerCase()}.webp`;
  try {
    return fs.existsSync(path.join(process.cwd(), "public", rel)) ? rel : agentPhoto(platform, name);
  } catch {
    return agentPhoto(platform, name);
  }
}
