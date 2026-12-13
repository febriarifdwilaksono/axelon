#!/bin/bash
# Skrip provisioning worker GPU klip video (Wan 2.2 image-to-video 14B fp8 + LoRA 4 langkah).
# Dipakai template "ComfyUI (Serverless)" lewat env PROVISIONING_SCRIPT=https://axelon.online/gpu/klip-i2v.sh
# Hanya mengunduh model publik (Comfy-Org, lisensi Apache-2.0) + workflow benchmark. Tidak berisi kunci apa pun.
# Total unduhan ±35 GB, sekali per worker (worker yang "tidur" menyimpan disk-nya, jadi tidak unduh ulang).
set -euo pipefail

COMFY="${COMFYUI_INSTALL_PATH:-${WORKSPACE:-/workspace}/ComfyUI}"
HF="https://huggingface.co/Comfy-Org"
mkdir -p "$COMFY/models/diffusion_models" "$COMFY/models/loras" "$COMFY/models/text_encoders" "$COMFY/models/vae"

unduh() { # unduh <url> <folder>; lewati kalau sudah ada & ukurannya wajar
  local url="$1" dir="$2" f
  f="$dir/$(basename "$url")"
  if [ -s "$f" ] && [ "$(stat -c %s "$f")" -gt 100000000 ]; then echo "ada: $f"; return; fi
  echo "unduh: $f"
  for i in 1 2 3 4; do
    if wget -q -c -O "$f.part" ${HF_TOKEN:+--header="Authorization: Bearer $HF_TOKEN"} "$url"; then mv "$f.part" "$f"; return; fi
    sleep $((i * 10))
  done
  echo "[ERROR] Provisioning Script failed: gagal unduh $url"; exit 1
}

R22="$HF/Wan_2.2_ComfyUI_Repackaged/resolve/main/split_files"
R21="$HF/Wan_2.1_ComfyUI_repackaged/resolve/main/split_files"
unduh "$R22/diffusion_models/wan2.2_i2v_high_noise_14B_fp8_scaled.safetensors" "$COMFY/models/diffusion_models" &
unduh "$R22/diffusion_models/wan2.2_i2v_low_noise_14B_fp8_scaled.safetensors" "$COMFY/models/diffusion_models" &
unduh "$R21/text_encoders/umt5_xxl_fp8_e4m3fn_scaled.safetensors" "$COMFY/models/text_encoders" &
wait
unduh "$R22/loras/wan2.2_i2v_lightx2v_4steps_lora_v1_high_noise.safetensors" "$COMFY/models/loras"
unduh "$R22/loras/wan2.2_i2v_lightx2v_4steps_lora_v1_low_noise.safetensors" "$COMFY/models/loras"
# VAE kecil (±250 MB): lewati cek ukuran minimum
f="$COMFY/models/vae/wan_2.1_vae.safetensors"
[ -s "$f" ] || wget -q -c -O "$f" "$R22/vae/wan_2.1_vae.safetensors"

# Workflow benchmark (dipakai PyWorker saat pemanasan; set env BENCHMARK_JSON_PATH=/workspace/axelon-bench.json)
wget -q -O "${WORKSPACE:-/workspace}/axelon-bench.json" "https://axelon.online/gpu/klip-i2v-benchmark.json" || true
echo "Provisioning Wan 2.2 I2V selesai"
