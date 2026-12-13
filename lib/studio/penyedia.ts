// KHUSUS SERVER. Adaptor agregator AI di belakang Studio. Nama & alamat penyedia tidak boleh sampai ke pelanggan.
// Menambah agregator baru = tambah satu adaptor di ADAPTOR + daftar penawaran (model yang dijual + perkiraan biaya).

export type Kirim = { modelPenyedia: string; input: Record<string, unknown> };
export type HasilBuat = { taskId: string } | { error: string; kodeKlien?: boolean; saldoHabis?: boolean };
export type HasilCek =
  | { state: "jalan" }
  | { state: "selesai"; urls: string[]; biayaUsd: number | null }
  | { state: "gagal"; pesan: string; biayaUsd: number | null };

export type Penawaran = {
  model: string; // key katalog
  varian: string;
  modelPenyedia: string;
  biayaUsd: number; // perkiraan biaya per satuan (dikoreksi otomatis dari biaya nyata tiap job)
};

export type InfoJob = { model: string; varian: string; satuan: number; input: Record<string, unknown> };

export type Adaptor = {
  kind: string;
  label: string;
  usdPerKredit: number; // 1 kredit penyedia = ? USD
  penawaran: Penawaran[];
  // ubah pilihan pelanggan (sudah bersih) jadi permintaan ke penyedia. fileUrl: alamat publik foto unggahan.
  siapkan: (model: string, p: Record<string, unknown>, fileUrl: (id: string) => string) => Kirim | null;
  buat: (key: string, k: Kirim) => Promise<HasilBuat>;
  cek: (key: string, taskId: string, usdPerKredit: number, job: InfoJob) => Promise<HasilCek>;
  saldo: (key: string) => Promise<number | null>; // dalam kredit penyedia
};

// ---------- Agregator #1 (kode "kie") ----------
const KIE = process.env.KIE_BASE_URL || "https://api.kie.ai/api/v1"; // bisa diganti untuk uji lokal
const kr = (credit: number) => credit * 0.005; // 1 kredit ≈ $0.005 (200 kredit = $1)

const kie: Adaptor = {
  kind: "kie",
  label: "kie.ai",
  usdPerKredit: 0.005,
  // Perkiraan awal sengaja dibuat sedikit di atas harga penyedia (aman untung). Seedance 2 Fast: perbandingan publik
  // Des 2026 menyebut $0.124/dtk (720p) & $0.059/dtk (480p) di penyedia ini, jauh di atas angka "mulai dari".
  // Setelah job pertama, biaya nyata (creditsConsumed) menggantikan angka ini otomatis.
  penawaran: [
    { model: "z-image", varian: "std", modelPenyedia: "z-image", biayaUsd: kr(0.8) },
    { model: "nano-banana-3", varian: "1K", modelPenyedia: "nano-banana-3", biayaUsd: kr(4) },
    { model: "nano-banana-3", varian: "2K", modelPenyedia: "nano-banana-3", biayaUsd: kr(6) },
    { model: "nano-banana-3", varian: "4K", modelPenyedia: "nano-banana-3", biayaUsd: kr(9) },
    { model: "flux-2-pro", varian: "1K", modelPenyedia: "flux-2/pro-text-to-image", biayaUsd: kr(5) },
    { model: "flux-2-pro", varian: "2K", modelPenyedia: "flux-2/pro-text-to-image", biayaUsd: kr(8) },
    { model: "seedream-5-5", varian: "2K", modelPenyedia: "seedream/5-5-text-to-image", biayaUsd: kr(6.5) },
    { model: "seedream-5-5", varian: "3K", modelPenyedia: "seedream/5-5-text-to-image", biayaUsd: kr(9) },
    { model: "seedance-2-fast", varian: "480p", modelPenyedia: "bytedance/seedance-2-fast", biayaUsd: kr(12) },
    { model: "seedance-2-fast", varian: "720p", modelPenyedia: "bytedance/seedance-2-fast", biayaUsd: kr(25) },
    { model: "seedance-2", varian: "480p", modelPenyedia: "bytedance/seedance-2", biayaUsd: kr(20) },
    { model: "seedance-2", varian: "720p", modelPenyedia: "bytedance/seedance-2", biayaUsd: kr(41) },
    { model: "kling-3", varian: "std-senyap", modelPenyedia: "kling-3.0/video", biayaUsd: kr(20) },
    { model: "kling-3", varian: "std-suara", modelPenyedia: "kling-3.0/video", biayaUsd: kr(30) },
    { model: "kling-3", varian: "pro-senyap", modelPenyedia: "kling-3.0/video", biayaUsd: kr(27) },
    { model: "kling-3", varian: "pro-suara", modelPenyedia: "kling-3.0/video", biayaUsd: kr(40) },
    { model: "elevenlabs-v4", varian: "std", modelPenyedia: "elevenlabs/text-to-speech-v4", biayaUsd: kr(6) },
    // Model tambahan (Des 2026). Angka di bawah perkiraan awal; biaya nyata (creditsConsumed) menggantikannya setelah job pertama.
    { model: "nano-banana-pro", varian: "1K", modelPenyedia: "nano-banana-pro", biayaUsd: kr(18) },
    { model: "nano-banana-pro", varian: "2K", modelPenyedia: "nano-banana-pro", biayaUsd: kr(18) },
    { model: "nano-banana-pro", varian: "4K", modelPenyedia: "nano-banana-pro", biayaUsd: kr(24) },
    { model: "gpt-image-2", varian: "1K", modelPenyedia: "gpt-image-2-text-to-image", biayaUsd: kr(6) },
    { model: "gpt-image-2", varian: "2K", modelPenyedia: "gpt-image-2-text-to-image", biayaUsd: kr(10) },
    { model: "gpt-image-2", varian: "4K", modelPenyedia: "gpt-image-2-text-to-image", biayaUsd: kr(16) },
    { model: "veo-3-1", varian: "720p", modelPenyedia: "veo-3-1", biayaUsd: kr(10) },
    { model: "veo-3-1", varian: "1080p", modelPenyedia: "veo-3-1", biayaUsd: kr(14) },
    { model: "kling-2-6", varian: "senyap", modelPenyedia: "kling-2.6/text-to-video", biayaUsd: kr(13) },
    { model: "kling-2-6", varian: "suara", modelPenyedia: "kling-2.6/text-to-video", biayaUsd: kr(26) },
    { model: "hailuo-2-3", varian: "768P", modelPenyedia: "hailuo/2-3-image-to-video-pro", biayaUsd: kr(9) },
    { model: "hailuo-2-3", varian: "1080P", modelPenyedia: "hailuo/2-3-image-to-video-pro", biayaUsd: kr(15) },
    { model: "wan-2-7", varian: "720p", modelPenyedia: "wan/2-7-text-to-video", biayaUsd: kr(16) },
    { model: "wan-2-7", varian: "1080p", modelPenyedia: "wan/2-7-text-to-video", biayaUsd: kr(24) },
    { model: "seedance-2-5", varian: "480p", modelPenyedia: "bytedance/seedance-2-5", biayaUsd: kr(22) },
    { model: "seedance-2-5", varian: "720p", modelPenyedia: "bytedance/seedance-2-5", biayaUsd: kr(45) },
    { model: "seedance-2-5", varian: "1080p", modelPenyedia: "bytedance/seedance-2-5", biayaUsd: kr(90) },
    { model: "grok-imagine", varian: "480p", modelPenyedia: "grok-imagine/text-to-video", biayaUsd: kr(8) },
    { model: "grok-imagine", varian: "720p", modelPenyedia: "grok-imagine/text-to-video", biayaUsd: kr(14) },
    { model: "gemini-tts", varian: "std", modelPenyedia: "google/gemini-3-1-flash-tts", biayaUsd: kr(3) },
    // Gelombang kedua (murah / sedang / premium per kategori). Semua angka perkiraan awal, dikoreksi otomatis dari biaya nyata.
    { model: "qwen-3", varian: "1K", modelPenyedia: "qwen3/text-to-image", biayaUsd: kr(1) },
    { model: "qwen-3", varian: "2K", modelPenyedia: "qwen3/text-to-image", biayaUsd: kr(2) },
    { model: "flux-3-klein", varian: "1K", modelPenyedia: "flux-3/klein-text-to-image", biayaUsd: kr(2) },
    { model: "flux-3-klein", varian: "2K", modelPenyedia: "flux-3/klein-text-to-image", biayaUsd: kr(4) },
    { model: "ideogram-v3", varian: "TURBO", modelPenyedia: "ideogram/v3-text-to-image", biayaUsd: kr(3.5) },
    { model: "ideogram-v3", varian: "BALANCED", modelPenyedia: "ideogram/v3-text-to-image", biayaUsd: kr(7) },
    { model: "ideogram-v3", varian: "QUALITY", modelPenyedia: "ideogram/v3-text-to-image", biayaUsd: kr(10) },
    { model: "grok-image-2", varian: "std", modelPenyedia: "grok-imagine-image-2-0/text-to-image", biayaUsd: kr(4) },
    { model: "imagen-4", varian: "std", modelPenyedia: "google/imagen4", biayaUsd: kr(8) },
    { model: "imagen-4-ultra", varian: "std", modelPenyedia: "google/imagen4-ultra", biayaUsd: kr(12) },
    { model: "flux-2-flex", varian: "1K", modelPenyedia: "flux-2/flex-text-to-image", biayaUsd: kr(14) },
    { model: "flux-2-flex", varian: "2K", modelPenyedia: "flux-2/flex-text-to-image", biayaUsd: kr(24) },
    { model: "wan-2-7-image-pro", varian: "1K", modelPenyedia: "wan/2-7-image-pro", biayaUsd: kr(12) },
    { model: "wan-2-7-image-pro", varian: "2K", modelPenyedia: "wan/2-7-image-pro", biayaUsd: kr(12) },
    { model: "wan-2-7-image-pro", varian: "4K", modelPenyedia: "wan/2-7-image-pro", biayaUsd: kr(18) },
    { model: "seedream-5-pro", varian: "1K", modelPenyedia: "seedream/5-pro-text-to-image", biayaUsd: kr(8) },
    { model: "seedream-5-pro", varian: "2K", modelPenyedia: "seedream/5-pro-text-to-image", biayaUsd: kr(14) },
    { model: "seedance-2-mini", varian: "480p", modelPenyedia: "bytedance/seedance-2-mini", biayaUsd: kr(3) },
    { model: "seedance-2-mini", varian: "720p", modelPenyedia: "bytedance/seedance-2-mini", biayaUsd: kr(6) },
    { model: "pixverse-v6", varian: "540p-senyap", modelPenyedia: "pixverse-v6/text-to-video", biayaUsd: kr(4) },
    { model: "pixverse-v6", varian: "540p-suara", modelPenyedia: "pixverse-v6/text-to-video", biayaUsd: kr(6) },
    { model: "pixverse-v6", varian: "720p-senyap", modelPenyedia: "pixverse-v6/text-to-video", biayaUsd: kr(6) },
    { model: "pixverse-v6", varian: "720p-suara", modelPenyedia: "pixverse-v6/text-to-video", biayaUsd: kr(9) },
    { model: "pixverse-v6", varian: "1080p-senyap", modelPenyedia: "pixverse-v6/text-to-video", biayaUsd: kr(10) },
    { model: "pixverse-v6", varian: "1080p-suara", modelPenyedia: "pixverse-v6/text-to-video", biayaUsd: kr(15) },
    { model: "wan-3-0", varian: "480P", modelPenyedia: "wan/3-0-video", biayaUsd: kr(8) },
    { model: "wan-3-0", varian: "720P", modelPenyedia: "wan/3-0-video", biayaUsd: kr(12) },
    { model: "wan-3-0", varian: "1080P", modelPenyedia: "wan/3-0-video", biayaUsd: kr(20) },
    { model: "kling-3-turbo", varian: "720p", modelPenyedia: "kling/v3-turbo-text-to-video", biayaUsd: kr(22) },
    { model: "kling-3-turbo", varian: "1080p", modelPenyedia: "kling/v3-turbo-text-to-video", biayaUsd: kr(30) },
    { model: "happyhorse-1-1", varian: "720p", modelPenyedia: "happyhorse-1-1/text-to-video", biayaUsd: kr(23) },
    { model: "happyhorse-1-1", varian: "1080p", modelPenyedia: "happyhorse-1-1/text-to-video", biayaUsd: kr(34) },
    { model: "happyhorse-1-0", varian: "720p", modelPenyedia: "happyhorse/text-to-video", biayaUsd: kr(28) },
    { model: "happyhorse-1-0", varian: "1080p", modelPenyedia: "happyhorse/text-to-video", biayaUsd: kr(40) },
    { model: "elevenlabs-turbo-2-5", varian: "std", modelPenyedia: "elevenlabs/text-to-speech-turbo-2-5", biayaUsd: kr(6) },
    { model: "elevenlabs-v4-turbo", varian: "std", modelPenyedia: "elevenlabs/text-to-speech-v4-turbo", biayaUsd: kr(6) },
    { model: "elevenlabs-multilingual-v2", varian: "std", modelPenyedia: "elevenlabs/text-to-speech-multilingual-v2", biayaUsd: kr(7) },
    { model: "elevenlabs-v3", varian: "std", modelPenyedia: "elevenlabs/text-to-dialogue-v3", biayaUsd: kr(14) },
    { model: "gemini-2-5-pro-tts", varian: "std", modelPenyedia: "google/gemini-2-5-pro-tts", biayaUsd: kr(3) },
    { model: "seed-audio-1-5", varian: "std", modelPenyedia: "bytedance/seed-audio-1-5-text-to-audio", biayaUsd: kr(32) },
  ],
  siapkan(model, p, fileUrl) {
    const prompt = String(p.prompt ?? "");
    const img = typeof p.gambar === "string" && p.gambar ? fileUrl(p.gambar) : null;
    switch (model) {
      case "z-image":
        return { modelPenyedia: "z-image", input: { prompt, aspect_ratio: p.rasio, nsfw_checker: true } };
      case "nano-banana-3":
        return { modelPenyedia: "nano-banana-3", input: { prompt, aspect_ratio: p.rasio, resolution: p.resolusi, image_input: img ? [img] : [], output_format: "png" } };
      case "flux-2-pro":
        return { modelPenyedia: "flux-2/pro-text-to-image", input: { prompt, aspect_ratio: p.rasio, resolution: p.resolusi, nsfw_checker: true } };
      case "seedream-5-5":
        return { modelPenyedia: "seedream/5-5-text-to-image", input: { prompt, aspect_ratio: p.rasio, size: p.resolusi, output_format: "png", nsfw_checker: true } };
      case "seedance-2":
      case "seedance-2-fast":
        return {
          modelPenyedia: model === "seedance-2" ? "bytedance/seedance-2" : "bytedance/seedance-2-fast",
          input: {
            prompt,
            ...(img ? { first_frame_url: img } : {}),
            resolution: p.resolusi,
            aspect_ratio: img ? "adaptive" : p.rasio,
            duration: Number(p.durasi),
            generate_audio: p.audio === true,
            nsfw_checker: true,
          },
        };
      case "kling-3":
        return {
          modelPenyedia: "kling-3.0/video",
          input: {
            prompt,
            ...(img ? { image_urls: [img] } : { aspect_ratio: p.rasio }),
            sound: p.suara === true,
            duration: String(p.durasi),
            mode: p.mode === "pro" ? "pro" : "std",
            multi_shots: false,
          },
        };
      case "nano-banana-pro":
        return { modelPenyedia: "nano-banana-pro", input: { prompt, aspect_ratio: p.rasio, resolution: p.resolusi, image_input: img ? [img] : [], output_format: "png" } };
      case "gpt-image-2":
        return { modelPenyedia: "gpt-image-2-text-to-image", input: { prompt, aspect_ratio: p.rasio, resolution: p.resolusi } };
      case "veo-3-1": {
        const dur = p.resolusi === "1080p" ? 8 : Number(p.durasi);
        return {
          modelPenyedia: "veo-3-1",
          input: { prompt, model: "veo3_lite", generation_type: img ? "FIRST_AND_LAST_FRAMES_2_VIDEO" : "TEXT_2_VIDEO", ...(img ? { image_urls: [img] } : {}), aspect_ratio: p.rasio, resolution: p.resolusi, duration: dur, enable_translation: true },
        };
      }
      case "kling-2-6":
        return img
          ? { modelPenyedia: "kling-2.6/image-to-video", input: { prompt, image_urls: [img], sound: p.suara === true, duration: String(p.durasi) } }
          : { modelPenyedia: "kling-2.6/text-to-video", input: { prompt, aspect_ratio: p.rasio, sound: p.suara === true, duration: String(p.durasi) } };
      case "hailuo-2-3":
        if (!img) return null;
        return { modelPenyedia: "hailuo/2-3-image-to-video-pro", input: { prompt, image_url: img, resolution: p.resolusi, duration: p.resolusi === "1080P" ? "6" : String(p.durasi) } };
      case "wan-2-7":
        return img
          ? { modelPenyedia: "wan/2-7-image-to-video", input: { prompt, first_frame_url: img, resolution: p.resolusi, duration: Number(p.durasi), prompt_extend: true, watermark: false } }
          : { modelPenyedia: "wan/2-7-text-to-video", input: { prompt, ratio: p.rasio, resolution: p.resolusi, duration: Number(p.durasi), prompt_extend: true, watermark: false } };
      case "seedance-2-5":
        return {
          modelPenyedia: "bytedance/seedance-2-5",
          input: { prompt, ...(img ? { first_frame_url: img } : {}), resolution: p.resolusi, aspect_ratio: img ? "adaptive" : p.rasio, duration: Number(p.durasi), generate_audio: p.audio === true, nsfw_checker: true },
        };
      case "grok-imagine":
        return img
          ? { modelPenyedia: "grok-imagine/image-to-video", input: { prompt, image_urls: [img], mode: "normal", duration: String(p.durasi), resolution: p.resolusi } }
          : { modelPenyedia: "grok-imagine/text-to-video", input: { prompt, aspect_ratio: p.rasio, mode: "normal", duration: Number(p.durasi), resolution: p.resolusi } };
      case "gemini-tts":
        return {
          modelPenyedia: "google/gemini-3-1-flash-tts",
          input: {
            speakers: [{ speaker_id: "Speaker 1", voice_name: p.suara, accent: "Neutral", pace: "Natural", ...(p.gaya && p.gaya !== "none" ? { style: p.gaya } : {}) }],
            dialogue_turns: [{ speaker_id: "Speaker 1", text: p.teks }],
          },
        };
      case "qwen-3":
        return { modelPenyedia: "qwen3/text-to-image", input: { prompt, image_size: p.rasio, resolution: p.resolusi, output_format: "png", prompt_extend: true } };
      case "flux-3-klein":
        return { modelPenyedia: "flux-3/klein-text-to-image", input: { prompt, aspect_ratio: p.rasio, resolution: p.resolusi, output_format: "png", num_images: 1 } };
      case "ideogram-v3": {
        const ukuran: Record<string, string> = { "1:1": "square_hd", "3:4": "portrait_4_3", "9:16": "portrait_16_9", "4:3": "landscape_4_3", "16:9": "landscape_16_9" };
        return { modelPenyedia: "ideogram/v3-text-to-image", input: { prompt, rendering_speed: p.kualitas, style: "AUTO", expand_prompt: true, image_size: ukuran[String(p.rasio)] ?? "square_hd" } };
      }
      case "grok-image-2":
        return { modelPenyedia: "grok-imagine-image-2-0/text-to-image", input: { prompt, aspect_ratio: p.rasio } };
      case "imagen-4":
        return { modelPenyedia: "google/imagen4", input: { prompt, aspect_ratio: p.rasio } };
      case "imagen-4-ultra":
        return { modelPenyedia: "google/imagen4-ultra", input: { prompt, aspect_ratio: p.rasio } };
      case "flux-2-flex":
        return { modelPenyedia: "flux-2/flex-text-to-image", input: { prompt, aspect_ratio: p.rasio, resolution: p.resolusi, nsfw_checker: true } };
      case "wan-2-7-image-pro":
        return { modelPenyedia: "wan/2-7-image-pro", input: { prompt, aspect_ratio: p.rasio, resolution: p.resolusi, n: 1, enable_sequential: false, watermark: false } };
      case "seedream-5-pro":
        return { modelPenyedia: "seedream/5-pro-text-to-image", input: { prompt, aspect_ratio: p.rasio, quality: p.resolusi === "2K" ? "high" : "basic", output_format: "png" } };
      case "seedance-2-mini":
        return {
          modelPenyedia: "bytedance/seedance-2-mini",
          input: { prompt, ...(img ? { first_frame_url: img } : {}), resolution: p.resolusi, aspect_ratio: img ? "adaptive" : p.rasio, duration: Number(p.durasi), generate_audio: p.audio === true },
        };
      case "pixverse-v6":
        return img
          ? { modelPenyedia: "pixverse-v6/image-to-video", input: { prompt, image_urls: [img], quality: p.resolusi, duration: Number(p.durasi), generate_audio_switch: p.audio === true } }
          : { modelPenyedia: "pixverse-v6/text-to-video", input: { prompt, aspect_ratio: p.rasio, quality: p.resolusi, duration: Number(p.durasi), generate_audio_switch: p.audio === true } };
      case "wan-3-0":
        return {
          modelPenyedia: "wan/3-0-video",
          input: { prompt, ...(img ? { first_frame_url: img } : {}), resolution: p.resolusi, aspect_ratio: img ? "adaptive" : p.rasio, duration: Number(p.durasi), audio: p.audio === true },
        };
      case "kling-3-turbo":
        return img
          ? { modelPenyedia: "kling/v3-turbo-image-to-video", input: { prompt, image_urls: [img], duration: String(p.durasi), resolution: p.resolusi } }
          : { modelPenyedia: "kling/v3-turbo-text-to-video", input: { prompt, aspect_ratio: p.rasio, duration: String(p.durasi), resolution: p.resolusi } };
      case "happyhorse-1-1":
        return img
          ? { modelPenyedia: "happyhorse-1-1/image-to-video", input: { prompt, image_urls: [img], resolution: p.resolusi, duration: Number(p.durasi) } }
          : { modelPenyedia: "happyhorse-1-1/text-to-video", input: { prompt, aspect_ratio: p.rasio, resolution: p.resolusi, duration: Number(p.durasi) } };
      case "happyhorse-1-0":
        return img
          ? { modelPenyedia: "happyhorse/image-to-video", input: { prompt, image_urls: [img], resolution: p.resolusi, duration: Number(p.durasi) } }
          : { modelPenyedia: "happyhorse/text-to-video", input: { prompt, aspect_ratio: p.rasio, resolution: p.resolusi, duration: Number(p.durasi) } };
      case "elevenlabs-turbo-2-5":
        return { modelPenyedia: "elevenlabs/text-to-speech-turbo-2-5", input: { text: p.teks, voice: p.suara, stability: 0.5, similarity_boost: 0.75 } };
      case "elevenlabs-v4-turbo":
        return { modelPenyedia: "elevenlabs/text-to-speech-v4-turbo", input: { text: p.teks, voice: p.suara, stability: 0.5, similarity_boost: 0.75 } };
      case "elevenlabs-multilingual-v2":
        return { modelPenyedia: "elevenlabs/text-to-speech-multilingual-v2", input: { text: p.teks, voice: p.suara, stability: 0.5, similarity_boost: 0.75 } };
      case "elevenlabs-v3":
        return { modelPenyedia: "elevenlabs/text-to-dialogue-v3", input: { dialogue: [{ text: p.teks, voice: p.suara }], stability: 0.5 } };
      case "gemini-2-5-pro-tts":
        return {
          modelPenyedia: "google/gemini-2-5-pro-tts",
          input: {
            speakers: [{ speaker_id: "Speaker 1", voice_name: p.suara, accent: "Neutral", pace: "Natural", ...(p.gaya && p.gaya !== "none" ? { style: p.gaya } : {}) }],
            dialogue_turns: [{ speaker_id: "Speaker 1", text: p.teks }],
          },
        };
      case "seed-audio-1-5": {
        const gaya: Record<string, string> = {
          ramah_pria: "Seorang pria dewasa dengan suara hangat dan ramah",
          ramah_wanita: "Seorang wanita dewasa dengan suara hangat dan ramah",
          tegas_pria: "Seorang pria dengan suara berwibawa dan tenang",
          lembut_wanita: "Seorang wanita dengan suara lembut dan pelan",
        };
        const kalimat = String(p.teks ?? "").replace(/"/g, "'");
        return { modelPenyedia: "bytedance/seed-audio-1-5-text-to-audio", input: { prompt: `${gaya[String(p.suara)] ?? gaya.ramah_pria} berkata: "${kalimat}"`, output_format: "mp3" } };
      }
      case "elevenlabs-v4":
        return { modelPenyedia: "elevenlabs/text-to-speech-v4", input: { text: p.teks, voice: p.suara, stability: 0.5, similarity_boost: 0.75 } };
    }
    return null;
  },
  async buat(key, k) {
    const res = await fetch(`${KIE}/jobs/createTask`, {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({ model: k.modelPenyedia, input: k.input }),
      signal: AbortSignal.timeout(30_000),
    }).catch(() => null);
    if (!res) return { error: "jaringan" };
    const j = (await res.json().catch(() => null)) as { code?: number; msg?: string; data?: { taskId?: string } } | null;
    if (j?.code === 200 && j.data?.taskId) return { taskId: j.data.taskId };
    const code = j?.code ?? res.status;
    console.error("studio kie create", code, String(j?.msg ?? "").slice(0, 300));
    return { error: `kode ${code}: ${String(j?.msg ?? "").slice(0, 200)}`, kodeKlien: code === 422 || code === 400, saldoHabis: code === 402 };
  },
  async cek(key, taskId, usdPerKredit) {
    const res = await fetch(`${KIE}/jobs/recordInfo?taskId=${encodeURIComponent(taskId)}`, {
      headers: { authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(15_000),
    }).catch(() => null);
    if (!res) return { state: "jalan" };
    const j = (await res.json().catch(() => null)) as {
      data?: { state?: string; resultJson?: string; failMsg?: string; creditsConsumed?: number };
    } | null;
    const d = j?.data;
    const biaya = typeof d?.creditsConsumed === "number" ? d.creditsConsumed * usdPerKredit : null;
    if (d?.state === "success") {
      let urls: string[] = [];
      try {
        urls = ((JSON.parse(d.resultJson ?? "{}") as { resultUrls?: string[] }).resultUrls ?? []).filter((u) => typeof u === "string");
      } catch {}
      if (!urls.length) return { state: "gagal", pesan: "hasil kosong", biayaUsd: biaya };
      return { state: "selesai", urls, biayaUsd: biaya };
    }
    if (d?.state === "fail") return { state: "gagal", pesan: String(d.failMsg ?? "").slice(0, 300), biayaUsd: biaya };
    return { state: "jalan" };
  },
  async saldo(key) {
    const res = await fetch(`${KIE}/chat/credit`, { headers: { authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(15_000) }).catch(() => null);
    const j = res ? ((await res.json().catch(() => null)) as { code?: number; data?: number } | null) : null;
    return j?.code === 200 && typeof j.data === "number" ? j.data : null;
  },
};

// ---------- BytePlus ModelArk (penjual resmi Seedance dari ByteDance) ----------
// Ditagih per token video. Biaya dihitung dari usage.completion_tokens × harga per 1 juta token (ubah di sini kalau BytePlus ganti harga).
const ARK = process.env.BYTEPLUS_BASE_URL || "https://ark.ap-southeast.bytepluses.com/api/v3";
const ARK_MODEL: Record<string, { id: string; usdPerJutaToken: number }> = {
  "seedance-2": { id: "dreamina-seedance-2-0-260128", usdPerJutaToken: 7 },
  "seedance-2-fast": { id: "dreamina-seedance-2-0-fast-260128", usdPerJutaToken: 5.6 },
};
const byteplus: Adaptor = {
  kind: "byteplus",
  label: "BytePlus ModelArk",
  usdPerKredit: 1,
  // perkiraan per detik (720p ≈ 21.600 token/detik, 480p ≈ 9.600)
  penawaran: [
    { model: "seedance-2", varian: "480p", modelPenyedia: ARK_MODEL["seedance-2"].id, biayaUsd: 0.075 },
    { model: "seedance-2", varian: "720p", modelPenyedia: ARK_MODEL["seedance-2"].id, biayaUsd: 0.155 },
    { model: "seedance-2-fast", varian: "480p", modelPenyedia: ARK_MODEL["seedance-2-fast"].id, biayaUsd: 0.062 },
    { model: "seedance-2-fast", varian: "720p", modelPenyedia: ARK_MODEL["seedance-2-fast"].id, biayaUsd: 0.125 },
  ],
  siapkan(model, p, fileUrl) {
    const m = ARK_MODEL[model];
    if (!m) return null;
    const img = typeof p.gambar === "string" && p.gambar ? fileUrl(p.gambar) : null;
    const content: Record<string, unknown>[] = [{ type: "text", text: String(p.prompt ?? "") }];
    if (img) content.push({ type: "image_url", image_url: { url: img }, role: "first_frame" });
    return {
      modelPenyedia: m.id,
      input: { content, resolution: p.resolusi, ratio: img ? "adaptive" : p.rasio, duration: Number(p.durasi), generate_audio: p.audio === true, watermark: false },
    };
  },
  async buat(key, k) {
    const res = await fetch(`${ARK}/contents/generations/tasks`, {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({ model: k.modelPenyedia, ...k.input }),
      signal: AbortSignal.timeout(30_000),
    }).catch(() => null);
    if (!res) return { error: "jaringan" };
    const j = (await res.json().catch(() => null)) as { id?: string; error?: { code?: string; message?: string } } | null;
    if (res.ok && j?.id) return { taskId: j.id };
    const code = j?.error?.code ?? String(res.status);
    console.error("studio byteplus create", res.status, code, String(j?.error?.message ?? "").slice(0, 300));
    return { error: `${code}: ${String(j?.error?.message ?? "").slice(0, 200)}`, kodeKlien: res.status === 400, saldoHabis: /balance|quota|arrear|Overdue/i.test(code) };
  },
  async cek(key, taskId, _u, job) {
    const res = await fetch(`${ARK}/contents/generations/tasks/${encodeURIComponent(taskId)}`, {
      headers: { authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(15_000),
    }).catch(() => null);
    if (!res) return { state: "jalan" };
    const j = (await res.json().catch(() => null)) as {
      status?: string; content?: { video_url?: string }; usage?: { completion_tokens?: number }; error?: { message?: string };
    } | null;
    const tok = j?.usage?.completion_tokens;
    const biaya = typeof tok === "number" ? (tok / 1e6) * (ARK_MODEL[job.model]?.usdPerJutaToken ?? 0) : null;
    if (j?.status === "succeeded") {
      const u = j.content?.video_url;
      return u ? { state: "selesai", urls: [u], biayaUsd: biaya } : { state: "gagal", pesan: "hasil kosong", biayaUsd: biaya };
    }
    if (j?.status === "failed" || j?.status === "expired" || j?.status === "cancelled") return { state: "gagal", pesan: String(j.error?.message ?? j.status), biayaUsd: null };
    return { state: "jalan" };
  },
  async saldo() {
    return null; // BytePlus tidak menyediakan cek saldo lewat kunci API ini
  },
};

// ---------- PiAPI ----------
const PIAPI = process.env.PIAPI_BASE_URL || "https://api.piapi.ai/api/v1";
// Harga publik PiAPI per detik (Des 2026). Biaya job = harga × durasi (PiAPI tidak mengembalikan biaya per job).
const PIAPI_HARGA: Record<string, Record<string, number>> = {
  "seedance-2": { "480p": 0.1, "720p": 0.2 },
  "seedance-2-fast": { "480p": 0.048, "720p": 0.096 },
};
const piapi: Adaptor = {
  kind: "piapi",
  label: "PiAPI",
  usdPerKredit: 1,
  penawaran: Object.entries(PIAPI_HARGA).flatMap(([model, v]) =>
    Object.entries(v).map(([varian, biayaUsd]) => ({ model, varian, modelPenyedia: model === "seedance-2" ? "seedance-2" : "seedance-2-fast", biayaUsd })),
  ),
  siapkan(model, p, fileUrl) {
    if (!PIAPI_HARGA[model]) return null;
    const img = typeof p.gambar === "string" && p.gambar ? fileUrl(p.gambar) : null;
    return {
      modelPenyedia: model === "seedance-2" ? "seedance-2" : "seedance-2-fast",
      input: {
        prompt: String(p.prompt ?? ""),
        ...(img ? { mode: "first_last_frames", image_urls: [img], aspect_ratio: "auto" } : { mode: "text_to_video", aspect_ratio: p.rasio }),
        duration: Number(p.durasi),
        resolution: p.resolusi,
      },
    };
  },
  async buat(key, k) {
    const res = await fetch(`${PIAPI}/task`, {
      method: "POST",
      headers: { "x-api-key": key, "content-type": "application/json" },
      body: JSON.stringify({ model: "seedance", task_type: k.modelPenyedia, input: k.input }),
      signal: AbortSignal.timeout(30_000),
    }).catch(() => null);
    if (!res) return { error: "jaringan" };
    const j = (await res.json().catch(() => null)) as { code?: number; message?: string; data?: { task_id?: string } } | null;
    if (res.ok && j?.data?.task_id) return { taskId: j.data.task_id };
    console.error("studio piapi create", res.status, String(j?.message ?? "").slice(0, 300));
    return { error: `kode ${j?.code ?? res.status}: ${String(j?.message ?? "").slice(0, 200)}`, kodeKlien: res.status === 400, saldoHabis: /credit|balance|insufficient/i.test(String(j?.message ?? "")) };
  },
  async cek(key, taskId, _u, job) {
    const res = await fetch(`${PIAPI}/task/${encodeURIComponent(taskId)}`, { headers: { "x-api-key": key }, signal: AbortSignal.timeout(15_000) }).catch(() => null);
    if (!res) return { state: "jalan" };
    const j = (await res.json().catch(() => null)) as { data?: { status?: string; output?: { video?: string; video_url?: string } | null; error?: { message?: string; raw_message?: string } } } | null;
    const d = j?.data;
    const st = String(d?.status ?? "").toLowerCase();
    const biaya = (PIAPI_HARGA[job.model]?.[job.varian] ?? 0) * job.satuan || null;
    if (st === "completed") {
      const u = d?.output?.video || d?.output?.video_url;
      return u ? { state: "selesai", urls: [u], biayaUsd: biaya } : { state: "gagal", pesan: "hasil kosong", biayaUsd: null };
    }
    if (st === "failed") return { state: "gagal", pesan: String(d?.error?.raw_message || d?.error?.message || "failed"), biayaUsd: null };
    return { state: "jalan" };
  },
  async saldo() {
    return null;
  },
};

export const ADAPTOR: Record<string, Adaptor> = { kie, byteplus, piapi };
export const JENIS_PENYEDIA = Object.values(ADAPTOR).map((a) => ({ kind: a.kind, label: a.label }));
