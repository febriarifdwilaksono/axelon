# --- axelon: worker GPU gabungan (klip Wan 2.2 + suara VoxCPM2 dalam satu ComfyUI) ---
# Bagian ini DITARUH DI ATAS on-start template klip (axelon-klip-wan22-i2v) -> template axelon-gpu-wan-voxcpm.
# Memasang node ComfyUI-VoxCPM2 + paket voxcpm (tanpa mengganti torch) + mengunduh model openbmb/VoxCPM2 (±5 GB),
# lalu memulai ulang ComfyUI kalau sudah telanjur jalan supaya node VoxCPM2_TTS / VoxCPM2_Clone terdaftar.
# Log: /var/log/axelon-voxcpm.log (baris akhir "[axelon] VoxCPM2 siap").
cat > /root/axelon-voxcpm.sh <<'EOS'
#!/bin/bash
exec >>/var/log/axelon-voxcpm.log 2>&1
C=""
for i in $(seq 1 360); do
  for d in "${COMFYUI_INSTALL_PATH:-}" /workspace/ComfyUI /opt/workspace-internal/ComfyUI; do
    if [ -n "$d" ] && [ -d "$d/custom_nodes" ]; then C="$d"; break 2; fi
  done
  sleep 5
done
[ -z "$C" ] && { echo "[axelon] ComfyUI tidak ketemu"; exit 1; }
echo "[axelon] ComfyUI di $C"
PIP=/venv/main/bin/pip; PY=/venv/main/bin/python
[ -x "$PIP" ] || { PIP=pip; PY=python3; }
# Node & model dikunci ke versi yang sudah diperiksa (jangan ikut main terbaru tanpa ditinjau).
NODE_SHA=0e52a6cd006769e030d0e1ae907ffebbbfac4f5f
HF_REV=7936080b41163874f38610f46f438e2c0757f9fd
cd "$C/custom_nodes" && { [ -d ComfyUI-VoxCPM2 ] || { git clone https://github.com/Saganaki22/ComfyUI-VoxCPM2.git && git -C ComfyUI-VoxCPM2 checkout -q "$NODE_SHA"; }; }
"$PIP" freeze | grep -iE '^(torch|torchaudio|torchvision|numpy|transformers|huggingface.hub|safetensors)==' > /tmp/pin.txt
"$PIP" install --no-deps voxcpm==2.0.3
"$PIP" install -c /tmp/pin.txt einops inflect addict wetext simplejson sortedcontainers soundfile librosa argbind
mkdir -p "$C/models/tts/VoxCPM"
for i in 1 2 3; do
  "$PY" -c "from huggingface_hub import snapshot_download as s; s('openbmb/VoxCPM2', revision='$HF_REV', local_dir='$C/models/tts/VoxCPM/VoxCPM2')" && break
  sleep 15
done
if pgrep -f "main.py" >/dev/null; then supervisorctl restart comfyui || pkill -f "ComfyUI/main.py"; fi
echo "[axelon] VoxCPM2 siap"
EOS
chmod +x /root/axelon-voxcpm.sh
nohup /root/axelon-voxcpm.sh >/dev/null 2>&1 &
# --- akhir bagian axelon VoxCPM2; di bawah ini on-start template klip apa adanya ---
