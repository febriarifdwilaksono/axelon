export const metadata = { title: "Kebijakan Refund", alternates: { canonical: "https://axelon.online/refund" } };

export default function Refund() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 text-mute [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-white">
      <h1 className="text-3xl font-extrabold text-white">Kebijakan Refund</h1>
      <p className="mt-4">Berlaku untuk semua pembelian paket dan Koin di axelon.online.</p>
      <h2>Bisa direfund</h2>
      <ul className="mt-2 list-disc pl-5 space-y-1">
        <li>Pembayaran terpotong tetapi paket atau Koin tidak aktif dalam 1x24 jam.</li>
        <li>Pembayaran ganda untuk pesanan yang sama.</li>
        <li>Layanan tidak dapat dipakai sama sekali karena gangguan dari pihak Axelon lebih dari 3x24 jam berturut-turut.</li>
      </ul>
      <h2>Tidak bisa direfund</h2>
      <ul className="mt-2 list-disc pl-5 space-y-1">
        <li>Paket yang sudah aktif dan sudah dipakai, atau berubah pikiran setelah membeli.</li>
        <li>Koin yang sudah terpakai.</li>
        <li>Akun yang dinonaktifkan karena melanggar Syarat & Ketentuan.</li>
      </ul>
      <h2>Cara mengajukan</h2>
      <p>
        Kirim email ke billing@axelon.online atau hubungi kami di halaman Kontak paling lambat 7 hari setelah transaksi,
        sertakan email akun dan nomor pesanan. Kami menjawab dalam 2 hari kerja.
      </p>
      <h2>Proses dana</h2>
      <p>Refund yang disetujui dikembalikan ke rekening atau e-wallet pembeli dalam 7 hari kerja, tanpa potongan dari kami.</p>
    </div>
  );
}
