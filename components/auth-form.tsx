"use client";
import { useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { safeNext } from "@/lib/safe-next";

export function AuthForm({ mode, next, query = "" }: { mode: "masuk" | "daftar"; next?: string; query?: string }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isOAuth = query.includes("client_id=");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email")).trim();
    const password = String(f.get("password"));
    const res =
      mode === "daftar"
        ? await authClient.signUp.email({ email, password, name: String(f.get("name")).trim() || email.split("@")[0] })
        : await authClient.signIn.email({ email, password });
    setLoading(false);
    if (res.error) {
      const code = res.error.code ?? "";
      setError(
        code.includes("ALREADY_EXISTS")
          ? "Email ini sudah terdaftar. Silakan masuk."
          : code.includes("INVALID_EMAIL_OR_PASSWORD")
            ? "Email atau password salah."
            : code.includes("PASSWORD_TOO_SHORT")
              ? "Password minimal 8 karakter."
              : res.error.message || "Terjadi kesalahan, coba lagi.",
      );
      return;
    }
    const data = res.data as { url?: string; redirect?: boolean } | null;
    if (data?.url && data.redirect !== false && isOAuth) {
      window.location.href = data.url;
      return;
    }
    window.location.href = safeNext(next);
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="card p-7">
        <h1 className="text-2xl font-bold">{mode === "daftar" ? "Buat akun gratis" : "Masuk ke Axelon"}</h1>
        <p className="mt-1 text-sm text-mute">
          {mode === "daftar" ? "Gratis, langsung bisa pakai karyawan AI di Claude." : "Selamat datang kembali."}
        </p>
        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          {mode === "daftar" && (
            <div>
              <label className="label" htmlFor="name">Nama</label>
              <input id="name" name="name" className="input" placeholder="Nama kamu atau nama toko" />
            </div>
          )}
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" name="email" type="email" required className="input" placeholder="kamu@email.com" />
          </div>
          <div>
            <label className="label" htmlFor="password">Password</label>
            <input id="password" name="password" type="password" required minLength={8} className="input" placeholder="Minimal 8 karakter" />
          </div>
          {error && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}
          <button disabled={loading} className="btn-primary w-full">
            {loading ? "Sebentar..." : mode === "daftar" ? "Daftar" : "Masuk"}
          </button>
        </form>
        <p className="mt-5 text-center text-sm text-mute">
          {mode === "daftar" ? (
            <>Sudah punya akun? <Link href={`/masuk${query}`} className="text-white underline">Masuk</Link></>
          ) : (
            <>Belum punya akun? <Link href={`/daftar${query}`} className="text-white underline">Daftar gratis</Link></>
          )}
        </p>
      </div>
    </div>
  );
}
