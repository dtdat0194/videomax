#!/usr/bin/env bash
# ./fetch_models.sh [runtime|qa|all]   Official GitHub release assets only, sha256-pinned, each in its own directory.
set -euo pipefail
cd "$(dirname "$0")"; want=${1:-runtime}; B=https://github.com
get() { # dir url sha256
  local f="models/$1/$(basename "$2")"; mkdir -p "models/$1"
  [ -e "models/$1/.$3" ] && { echo "have $f"; return; }
  curl -fL --retry 3 -o "$f" "$2"
  echo "$3  $f" | sha256sum -c - || { rm -f "$f"; exit 1; }
  case $f in *.tar.bz2) tar xjf "$f" -C "models/$1" --no-same-owner; rm "$f";; esac
  touch "models/$1/.$3"
}
K=$B/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.1   # v1.1 exports report durations; v1.0 ones do not
S=$B/k2-fsa/sherpa-onnx/releases/download
get kokoro $K/kokoro-v1.0.onnx beb0d1848dee9a49da392cc3df26958d46cfa35d321edf434f52949153f0df3a
get kokoro $K/voices-v1.0.bin bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d
if [ "$want" != runtime ]; then
  get parakeet $S/asr-models/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8.tar.bz2 32138e576b4f074155bb3c51f3a7c242c741948b5fce2c6e670cfbf43ccd4775
fi
if [ "$want" = all ]; then  # bake-off ASR, Vietnamese voice
  get whisper $S/asr-models/sherpa-onnx-whisper-base.en.tar.bz2 475bc7052ce299c007f6d5d5407ba8601f819a2867f6eecee510ed17df581542
  get piper-vi $S/tts-models/vits-piper-vi_VN-vais1000-medium.tar.bz2 fa1367710767d36ed5cf13b4a449e20c35ffd12791c2e47c2e64142bfa55551a
fi
