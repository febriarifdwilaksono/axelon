// Dijalankan sekali saat server start: membuat/menambah tabel Better Auth yang belum ada
// (termasuk tabel OAuth untuk MCP). Aman diulang.
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || !process.env.DATABASE_URL) return;
  try {
    const { getMigrations } = await import("better-auth/db/migration");
    const { auth } = await import("./lib/auth");
    const { toBeCreated, toBeAdded, runMigrations } = await getMigrations(auth.options);
    if (toBeCreated.length || toBeAdded.length) {
      await runMigrations();
      console.log(`migrasi auth: ${toBeCreated.length} tabel baru, ${toBeAdded.length} tabel diubah`);
    }
  } catch (e) {
    console.error("migrasi auth gagal", e);
  }
  // Studio AI: selesaikan job yang ditinggal pelanggan, kembalikan koin yang gagal, segarkan kurs & harga tiap jam.
  const g = globalThis as unknown as { __studioSweep?: NodeJS.Timeout };
  if (!g.__studioSweep) {
    g.__studioSweep = setInterval(() => {
      import("./lib/studio/server").then((m) => m.sweep()).catch((e) => console.error("studio sweep", e));
    }, 20_000);
    g.__studioSweep.unref?.();
  }
}
