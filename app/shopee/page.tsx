import Link from "next/link";
import { BASE_URL } from "@/lib/auth";
import { PLANS, rupiah } from "@/lib/plans";

export const metadata = {
  title: "Axelon untuk Shopee",
  alternates: { canonical: "https://axelon.online/shopee" },
  description: "Kelola toko Shopee cukup ngobrol dengan AI: cek pesanan, stok menipis, ubah harga dan stok, bikin konten produk.",
};

const FITUR = [
  ["📦", "Pantau pesanan", "\"Pesanan 7 hari terakhir berapa? Mana yang belum dikirim?\" AI rangkum dari toko kamu langsung."],
  ["⚠️", "Stok menipis", "AI kasih daftar produk yang stoknya hampir habis sebelum pembeli kecewa."],
  ["💸", "Ubah harga & stok", "\"Naikkan harga gantungan akrilik jadi 15 ribu.\" AI minta konfirmasi, lalu langsung terupdate di Shopee."],
  ["✍️", "Judul & deskripsi", "Karyawan AI tulis ulang judul dan deskripsi produk biar lebih gampang ditemukan."],
  ["💬", "Draft balas chat", "Tempel chat pembeli, karyawan CS bikinin balasan sopan yang siap kirim."],
  ["🎨", "Gambar produk", "Bikin gambar promosi dan banner toko dari teks."],
];

export default function ShopeeLanding() {
  const app = (p: string) => `${BASE_URL}${p}`;
  return (
    <div>
      <section style={{ background: "radial-gradient(60% 50% at 50% 0%, rgba(238,77,45,.35), transparent 70%)" }}>
        <div className="mx-auto max-w-6xl px-4 pb-16 pt-20 text-center">
          <span className="inline-block rounded-full border border-[#ee4d2d]/60 px-3 py-1 text-xs text-orange-300">
            Terhubung resmi lewat Shopee Open Platform · tanpa password, tanpa cookies
          </span>
          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-extrabold leading-tight md:text-6xl">
            Urus toko <span className="text-[#ff6a3d]">Shopee</span> cukup dengan ngobrol
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-mute">
            Hubungkan toko kamu ke Axelon, lalu tanya atau suruh AI di Claude: cek pesanan, pantau stok, ubah harga, sampai
            bikin deskripsi produk. Data tetap milik kamu, akses bisa dicabut kapan saja.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href={app("/daftar?next=/app/shopee")} className="btn bg-[#ee4d2d] px-6 py-3 text-base text-white hover:bg-[#ee4d2d]/85">
              Hubungkan Toko Gratis
            </a>
            <a href={app("/masuk?next=/app/shopee")} className="btn-ghost px-6 py-3 text-base">Sudah punya akun</a>
          </div>
          <p className="mt-4 text-xs text-mute">Paket Gratis bisa 1 toko. {PLANS.hemat.name} {rupiah(PLANS.hemat.price)}/bln 3 toko, {PLANS.pro.name} {rupiah(PLANS.pro.price)}/bln 10 toko.</p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-3xl font-bold">Yang bisa dikerjakan</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FITUR.map(([i, t, d]) => (
            <div key={t} className="card p-5">
              <div className="text-2xl">{i}</div>
              <div className="mt-3 font-semibold">{t}</div>
              <p className="mt-1 text-sm text-mute">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-3xl font-bold">Cara mulai</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            ["1", "Daftar & hubungkan toko", "Klik Hubungkan Toko, login di halaman resmi Shopee, lalu setujui akses."],
            ["2", "Pasang Axelon di Claude", "Tempel 1 link Axelon di menu Connectors Claude, klik Izinkan."],
            ["3", "Tinggal suruh", "Ketik \"cek pesanan Shopee hari ini\" atau \"stok apa yang mau habis?\""],
          ].map(([n, t, d]) => (
            <div key={n} className="card p-5">
              <div className="grid h-8 w-8 place-items-center rounded-full bg-[#ee4d2d] text-sm font-bold">{n}</div>
              <div className="mt-3 font-semibold">{t}</div>
              <p className="mt-1 text-sm text-mute">{d}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-xs text-mute">
          Axelon tidak pernah meminta password Shopee kamu. Perubahan harga dan stok hanya dijalankan setelah kamu setuju di
          percakapan. Balas chat pembeli dibuat sebagai draft yang kamu kirim sendiri.
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20 text-center">
        <Link href="/harga" className="btn-ghost">Lihat semua paket</Link>
      </section>
    </div>
  );
}
