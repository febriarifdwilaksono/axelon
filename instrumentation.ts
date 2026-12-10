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
}
