// Kabar terbaru Axelon (tampil di lonceng dashboard). Tambah di paling atas tiap ada rilis.
export const KABAR: { tgl: string; judul: string; isi: string; href?: string }[] = [
  { tgl: "2026-12-14", judul: "Studio AI: 10 model baru", isi: "Veo 3.1, Kling 2.6, Hailuo 2.3 Pro, Wan 2.7, Seedance 2.5, Grok Imagine (video), Nano Banana Pro, GPT Image 2 (gambar), dan Gemini TTS (suara). Harga tampil di tiap model sebelum generate.", href: "/app/studio" },
  { tgl: "2026-12-14", judul: "Satu proyek, banyak pekerjaan", isi: "Proyek (mis. Samsung) sekarang bisa berisi banyak pekerjaan: beberapa ebook, konten TikTok, dan lainnya. Sidebar hanya menampilkan proyek utama. Pekerjaan lama bisa dipindah lewat Pengaturan proyek.", href: "/app/proyek" },
  { tgl: "2026-12-14", judul: "Studio AI di dalam proyek", isi: "Generate gambar, video, dan suara langsung di proyek: pilih model, rasio, durasi, lihat harga sebelum klik. Hasilnya otomatis masuk Drive, Hasil AI, dan papan tugas proyek.", href: "/app/proyek" },
  { tgl: "2026-12-14", judul: "Pilih agen & fitur tiap proyek", isi: "Saat membuat proyek, pilih agen mana saja yang ikut (termasuk agen dari platform lain, ditautkan tanpa dobel) dan fitur ruang kerja yang tampil. Tugas di papan bisa ditugaskan ke agen tertentu, dan tiap agen bisa direkrut langsung dari galeri atau profilnya.", href: "/app/karyawan" },
  { tgl: "2026-12-13", judul: "Chat Agen & Transkrip Video", isi: "Ngobrol dengan agen langsung di web tanpa Claude atau ChatGPT, dan ubah video atau audio jadi teks. Bayar pakai koin sesuai pemakaian.", href: "/app/chat" },
  { tgl: "2026-12-13", judul: "Studio AI", isi: "Pilih sendiri model AI-nya: Seedance, Kling, ElevenLabs, Nano Banana, FLUX, Seedream. Bayar pakai koin, koin kembali kalau gagal.", href: "/app/studio" },
  { tgl: "2026-12-13", judul: "Papan tugas & profil agen", isi: "Tugas proyek sekarang berbentuk papan 5 kolom yang bisa diseret, hasil AI otomatis jadi kartu, dan tiap agen punya halaman profil.", href: "/app/karyawan" },
  { tgl: "2026-12-13", judul: "Ruang kerja proyek baru", isi: "Satu proyek, semua di satu tempat: tugas, agen, hasil AI, Drive, landing page, dan pengaturan brand.", href: "/app/proyek" },
  { tgl: "2026-12-12", judul: "Platform Konten TikTok", isi: "Satya dan 7 agen: dari riset tren sampai video 9:16 bersuara siap upload.", href: "/app/proyek/baru?tim=tiktok" },
];
