// Konten halaman detail Platform AI (bahasa calon pembeli, bukan instruksi agen).
export type PlatformInfo = {
  judul: string;
  janji: string;
  cocok: string[];
  bukan: string[];
  hasil: { ikon: string; nama: string; ket: string }[];
  peran: Record<string, string>;
  contoh: string;
  tahap?: Record<string, string>;
  masalah?: [string, string];
  termasuk?: string[];
  belum?: string[];
  faq: [string, string][];
};

export const PLATFORM_INFO: Record<string, PlatformInfo> = {
  ebook: {
    judul: "Keahlianmu jadi ebook siap jual, tanpa pusing nulis dan desain",
    janji: "Ceritakan topik dan pembacamu. Tim AI mengerjakan riset, outline, naskah, editing, cover, sampai file PDF, EPUB, dan DOCX yang rapi. Kamu tinggal setujui tiap tahap.",
    cocok: [
      "Mentor, guru, atau konsultan yang mau jual ilmunya",
      "Pemilik usaha yang butuh ebook bonus atau lead magnet",
      "Kreator yang mau punya produk digital pertama",
      "Yang mau bikin modul latihan atau kursus online",
    ],
    bukan: [
      "Yang ingin isi buku dikarang total tanpa pengalaman nyata",
      "Novel atau karya fiksi panjang",
    ],
    hasil: [
      { ikon: "📄", nama: "Ebook PDF siap jual", ket: "Cover, daftar isi yang bisa diklik, tata letak rapi tanpa sub-bab terpotong." },
      { ikon: "📱", nama: "EPUB & DOCX", ket: "Untuk Google Play Books, Kindle, atau diedit lagi di Word." },
      { ikon: "🎨", nama: "Cover & teks jualan", ket: "Cover profesional plus deskripsi produk untuk marketplace." },
      { ikon: "🔍", nama: "Laporan QC", ket: "Cek ejaan, fakta, orisinalitas, dan tata letak sebelum dijual." },
      { ikon: "📝", nama: "Riset & outline", ket: "Siapa pembacamu, celah pesaing, dan kerangka bab yang menjual." },
      { ikon: "🎓", nama: "Bonus kursus (opsional)", ket: "Kurikulum, kuis, workbook, dan sertifikat untuk kursus online." },
    ],
    peran: {
      Nara: "Mencari tahu siapa pembacamu, masalahnya, dan apa yang belum ditawarkan pesaing.",
      Galih: "Menyusun judul, outline bab, dan mewawancaraimu supaya isinya asli dari pengalamanmu.",
      Hana: "Menulis bab contoh dulu, lalu seluruh naskah dengan gaya bahasamu.",
      Rizal: "Mengedit, mengecek fakta, dan memastikan naskah orisinal.",
      Kanaya: "Membuat cover dan teks jualan untuk marketplace.",
      Dewa: "Merakit file PDF, EPUB, DOCX dan memeriksa kualitas akhirnya.",
    },
    masalah: [
      "Punya ilmu, tapi ebooknya nggak jadi-jadi?",
      "Riset, nulis, ngedit, desain cover, sampai rapihin PDF itu kerjaan lima orang. Sekarang kamu cukup ngobrol dengan satu direktur AI, timnya yang mengerjakan sisanya.",
    ],
    termasuk: [
      "Riset pembaca & pesaing",
      "Judul, outline, dan wawancara penulis",
      "Naskah lengkap dengan gaya bahasamu",
      "Edit, cek fakta, dan cek orisinalitas",
      "Cover + teks jualan marketplace",
      "File PDF, EPUB, DOCX + laporan QC",
    ],
    belum: [
      "Akun Claude atau ChatGPT (pakai punyamu sendiri)",
      "Cerita & angka nyata (dari kamu, tidak dikarang)",
      "Upload ke marketplace (kamu yang posting)",
    ],
    tahap: {
      riset: "Profil pembaca, masalah yang mereka cari solusinya, dan celah pesaing.",
      outline: "Pilihan judul, subjudul, dan kerangka bab yang kamu setujui.",
      wawancara: "Cerita, angka, dan pengalamanmu dikumpulkan supaya isinya asli.",
      sampel: "Satu bab contoh untuk mengunci gaya bahasa sebelum lanjut.",
      naskah: "Semua bab selesai ditulis, plus teks sampul belakang.",
      edit: "Naskah bersih: ejaan, fakta, dan orisinalitas sudah dicek.",
      cover: "Cover ebook dan teks jualan untuk marketplace.",
      produksi: "File PDF, EPUB, DOCX siap unduh beserta laporan kualitas.",
    },
    contoh: "Citra, aku mau bikin ebook belajar AI dasar untuk pemula",
    faq: [
      ["Harus jago menulis?", "Tidak. Kamu cukup menjawab pertanyaan dan menyetujui tiap tahap. Tim yang menulis dan merapikan."],
      ["Isinya dikarang AI?", "Tidak boleh. Cerita, angka, dan klaim diambil dari jawabanmu dan sumber yang jelas. Yang belum ada ditandai untuk kamu isi."],
      ["Pakai aplikasi apa?", "Claude milikmu (claude.ai, Desktop, atau Code) atau ChatGPT berbayar (Plus/Pro/Business). Axelon dipasang sebagai konektor sekali saja, tutorialnya ada di video di atas."],
      ["Berapa lama jadinya?", "Tergantung panjang ebook dan seberapa cepat kamu menyetujui tiap tahap. Ebook 40-60 halaman bisa selesai dalam satu sampai dua sesi kerja."],
      ["Hasilnya milik siapa?", "Milikmu. Nama penulis dan brand diisi sesuai datamu, bebas kamu jual."],
    ],
  },
};
