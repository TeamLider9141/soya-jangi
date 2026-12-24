#!/usr/bin/env bash
# Soya jangi: Linuxda bitta buyruq bilan yuklab, yoqish.
#   wget -qO- https://raw.githubusercontent.com/TeamLider9141/soya-jangi/main/install.sh | bash
# Hamma narsa ~/soya-jangi ichiga tushadi: sudo so‘ralmaydi, tizimga hech narsa o‘rnatilmaydi.
set -euo pipefail

repo=TeamLider9141/soya-jangi
ref=${SOYA_REF:-main} # boshqa tarmoq yoki commitni sinash uchun
dir=$HOME/soya-jangi
node=https://nodejs.org/dist/latest-v24.x

die() { printf 'Xato: %s\n' "$*" >&2; exit 1; }
get() {
  if command -v curl >/dev/null; then curl -fsSL -o "$2" "$1"; else wget -qO "$2" "$1"; fi ||
    die "yuklab bo‘lmadi: $1. Internetni tekshirib, buyruqni qayta bering."
}
node_ok() { command -v npm >/dev/null && [ "$(node -p 'parseInt(process.versions.node)' 2>/dev/null || echo 0)" -ge 18 ]; }

# Hammasi funksiya ichida: fayl yarmida uzilib qolsa, chala buyruqlar bajarilmaydi.
main() {
  if [ -n "$(ls -A "$dir" 2>/dev/null)" ] && [ ! -f "$dir/soya-server/server.js" ]; then
    die "$dir papkasida boshqa fayllar bor. Uni boshqa joyga ko‘chirib, buyruqni qayta bering."
  fi
  tmp=$(mktemp -d)
  trap 'rm -rf "$tmp"' EXIT

  echo "O‘yin yuklanmoqda..."
  get "https://github.com/$repo/archive/$ref.tar.gz" "$tmp/soya.tar.gz"
  mkdir -p "$dir"
  tar -xzf "$tmp/soya.tar.gz" -C "$dir" --strip-components=1

  if ! node_ok && [ ! -x "$dir/node/bin/node" ]; then
    case $(uname -sm) in
      'Linux x86_64') arch=linux-x64 ;;
      'Linux aarch64') arch=linux-arm64 ;;
      *) die "bu kompyuterga Node.js ni o‘zingiz o‘rnating (18 yoki yangisi, https://nodejs.org), keyin buyruqni qayta bering." ;;
    esac
    echo "Node.js yuklanmoqda (bir marta, taxminan 55 MB)..."
    get "$node/SHASUMS256.txt" "$tmp/sums"
    line=$(grep "$arch.tar.gz\$" "$tmp/sums")
    file=${line##* }
    get "$node/$file" "$tmp/$file"
    (cd "$tmp" && echo "$line" | sha256sum -c --status) || die "Node.js fayli buzuq yuklandi. Buyruqni qayta bering."
    mkdir "$tmp/node"
    tar -xzf "$tmp/$file" -C "$tmp/node" --strip-components=1
    "$tmp/node/bin/node" -v >/dev/null || die "yuklangan Node.js bu tizimda ishlamadi. Node.js ni o‘zingiz o‘rnating (18 yoki yangisi), keyin buyruqni qayta bering."
    mv "$tmp/node" "$dir/node"
  fi
  rm -rf "$tmp"
  trap - EXIT

  echo "Tayyor: $dir"
  echo "Keyingi safar yoqish: $dir/soya-server/ishga-tushirish.sh"
  echo
  exec "$dir/soya-server/ishga-tushirish.sh"
}

main
