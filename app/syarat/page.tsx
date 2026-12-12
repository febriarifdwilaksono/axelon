export const metadata = { title: "Syarat & Privasi" };

export default function Syarat() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 text-mute [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-white">
      <h1 className="text-3xl font-extrabold text-white">Syarat Layanan & Privasi</h1>
      <p className="mt-4">Dengan memakai Axelon kamu menyetujui ketentuan berikut.</p>
      <h2>Alat gambar gratis</h2>
      <p>Diproses di browser kamu. File tidak dikirim ke server Axelon.</p>
      <h2>Karyawan AI dan gambar AI</h2>
      <p>
        Teks yang kamu kirim diteruskan ke penyedia model AI untuk diproses. Jangan mengirim data pribadi sensitif.
        Hasil AI bisa keliru; periksa sebelum dipakai.
      </p>
      <h2>Pemakaian yang dilarang</h2>
      <p>
        Konten penipuan, ujaran kebencian, pornografi, pelanggaran hak cipta, atau yang melanggar hukum Indonesia. Akun
        yang melanggar dapat dinonaktifkan.
      </p>
      <h2>Satu akun untuk satu orang</h2>
      <p>
        Akun dan paket hanya untuk pemiliknya, tidak boleh dipakai bersama, dijual ulang, atau dibagikan. Satu akun bisa login di
        beberapa perangkat sekaligus dengan batas tertentu; login di perangkat baru otomatis mengeluarkan login paling lama
        beserta konektornya. Membuat banyak akun untuk mengakali kuota gratis juga dilarang. Akun yang terbukti melanggar dapat
        dinonaktifkan tanpa pengembalian dana.
      </p>
      <h2>Data akun</h2>
      <p>
        Kami menyimpan nama, email, dan catatan pemakaian kuota. Kami tidak menjual data kamu. Minta penghapusan akun
        lewat admin.
      </p>
      <h2>Pembayaran</h2>
      <p>Paket berlaku 30 hari sejak aktivasi dan tidak diperpanjang otomatis. Koin (1 koin = Rp1) tidak dapat diuangkan. Pengembalian dana mengikuti <a href="/refund" className="underline">Kebijakan Refund</a>.</p>
      <h2>Perubahan & kontak</h2>
      <p>Ketentuan ini dapat diperbarui dan versi terbaru selalu ada di halaman ini. Pertanyaan: <a href="/kontak" className="underline">halaman Kontak</a>.</p>
    </div>
  );
}
