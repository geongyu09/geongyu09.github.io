#!/bin/bash
# 사용법: generate.sh <프롬프트 파일> <출력 webp 경로> [가로x세로]
# codex CLI의 이미지 생성 도구로 그림을 한 장 만들고 webp로 변환해 저장한다.
set -euo pipefail

prompt_file=$1
out=$2
size=${3:-}

skill_dir=$(cd "$(dirname "$0")/.." && pwd)
ref=$(find "$skill_dir" -maxdepth 1 -name 'reference.*' | head -1)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

{
  echo "이미지 생성 도구로 아래 프롬프트의 이미지를 한 장 생성하고, 생성된 파일을 현재 디렉토리의 out.png로 복사하세요. 셸로 그림을 그리거나 SVG를 만들지 말고 반드시 이미지 생성 도구를 쓰세요."
  echo
  cat "$prompt_file"
} > "$work/prompt.txt"

run_codex() {
  # -i는 값을 여러 개 받으므로 다른 옵션보다 앞에 두어야 프롬프트 자리의 "-"를 삼키지 않는다.
  codex exec "$@" --skip-git-repo-check -s workspace-write -C "$work" - \
    < "$work/prompt.txt" > "$work/codex.log" 2>&1
}

if [ -n "$ref" ]; then run_codex -i "$ref"; else run_codex; fi || true

if [ ! -s "$work/out.png" ]; then
  echo "이미지가 생성되지 않았습니다. codex 출력의 마지막 부분은 다음과 같습니다." >&2
  tail -20 "$work/codex.log" >&2
  exit 1
fi

if [ -n "$size" ]; then
  magick "$work/out.png" -resize "${size}^" -gravity center -extent "$size" "$work/out.png"
fi

mkdir -p "$(dirname "$out")"
cwebp -quiet -q 90 "$work/out.png" -o "$out"
echo "$out"
