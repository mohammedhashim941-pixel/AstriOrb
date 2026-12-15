#!/usr/bin/env sh
# Renders design/og/og.html to public/og-image.jpg (1200x630) with headless Chrome.
# Run from the repository root: sh design/og/render.sh
set -e
CHROME="${CHROME:-/c/Program Files/Google/Chrome/Application/chrome.exe}"
ROOT="$(cd "$(dirname "$0")/../.." && pwd -W 2>/dev/null || pwd)"
"$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
  --allow-file-access-from-files --virtual-time-budget=3000 \
  --window-size=1200,630 --screenshot="$ROOT/design/og/og-render.png" \
  "file:///$ROOT/design/og/og.html"
# Social apps skip heavy previews (WhatsApp at about 300 KB), so ship a JPEG.
PY="${PYTHON:-$LOCALAPPDATA/Programs/Python/Python312/python.exe}"
"$PY" -c "from PIL import Image; Image.open(r'$ROOT/design/og/og-render.png').convert('RGB').save(r'$ROOT/public/og-image.jpg', 'JPEG', quality=88, optimize=True, progressive=True)"
rm -f "$ROOT/design/og/og-render.png"
