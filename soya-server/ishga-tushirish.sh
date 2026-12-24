#!/usr/bin/env bash
# Serverni yoqadi. Kutubxona yo‘q bo‘lsa, bir marta yuklab oladi.
cd "$(dirname "$0")" || exit 1
if [ -x ../node/bin/node ]; then PATH="$PWD/../node/bin:$PATH"; fi

if ! command -v node >/dev/null; then
  echo "Node.js topilmadi. https://nodejs.org saytidan LTS nusxasini o‘rnating."
  exit 1
fi
if [ ! -f node_modules/ws/package.json ]; then
  echo "Kutubxona yuklanmoqda. Bu faqat birinchi safar, internet kerak..."
  npm install --no-audit --no-fund --no-update-notifier || { echo "Kutubxona yuklanmadi. Internetni tekshirib, qayta urinib ko‘ring."; exit 1; }
fi
exec node server.js
