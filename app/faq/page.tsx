export const metadata = { title: "FAQ", alternates: { canonical: "https://axelon.online/faq" } };

const QA: [string, string][] = [
  ["Apa itu Axelon?", "Axelon adalah layanan karyawan AI untuk UMKM Indonesia: bantu bikin konten, deskripsi produk, gambar promosi, dan mengelola pekerjaan jualan lewat tim agen."],
  ["Bagaimana cara memakainya?", "Daftar gratis di axelon.online, lalu pakai dari dashboard atau sambungkan Axelon sebagai konektor di Claude atau ChatGPT kamu."],
  ["Apakah ada paket gratis?", "Ada. Paket Gratis punya kuota harian terbatas. Selebihnya kamu berlangganan per platform (mis. Ebook, TikTok), boleh lebih dari satu sekaligus."],
  ["Apa itu Koin?", "Koin adalah saldo di akun Axelon (1 koin = Rp1) untuk fitur berbayar per pemakaian, misalnya gambar AI di luar kuota harian."],
  ["Metode pembayaran apa saja?", "QRIS, virtual account bank, dan e-wallet lewat payment gateway resmi. Saldo atau paket aktif otomatis setelah pembayaran berhasil."],
  ["Apakah paket diperpanjang otomatis?", "Tidak. Paket berlaku 30 hari sejak aktif dan tidak menagih otomatis."],
  ["Pembayaran sudah berhasil tapi saldo belum masuk?", "Biasanya masuk dalam beberapa menit. Jika lebih dari 1 jam, hubungi kami di halaman Kontak dengan nomor pesanan."],
  ["Bagaimana dengan refund?", "Lihat Kebijakan Refund di axelon.online/refund."],
  ["Apakah data saya aman?", "Kami tidak menjual data kamu. Detail ada di Syarat & Ketentuan."],
];

export default function Faq() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 text-mute">
      <h1 className="text-3xl font-extrabold text-white">Pertanyaan yang Sering Ditanyakan</h1>
      <div className="mt-8 space-y-6">
        {QA.map(([q, a]) => (
          <div key={q}>
            <h2 className="text-lg font-bold text-white">{q}</h2>
            <p className="mt-1">{a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
