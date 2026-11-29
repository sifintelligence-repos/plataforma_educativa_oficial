#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

if ! command -v node >/dev/null 2>&1; then
  echo "Instalá Node.js 22 o más nuevo: https://nodejs.org"
  exit 1
fi

cd "$ROOT"
npm install
cd "$ROOT/desktop"
npm install

mkdir -p "$HOME/.local/bin" "$HOME/.local/share/applications"
cat > "$HOME/.local/bin/sif-campus" << EOF
#!/usr/bin/env bash
cd "$ROOT/desktop"
exec npx electron .
EOF
chmod +x "$HOME/.local/bin/sif-campus"

cat > "$HOME/.local/share/applications/sif-campus.desktop" << EOF
[Desktop Entry]
Name=Campus SIF
Comment=Strategic Intelligence Firm
Exec=$HOME/.local/bin/sif-campus
Terminal=false
Type=Application
Categories=Education;
StartupNotify=true
EOF

update-desktop-database "$HOME/.local/share/applications" >/dev/null 2>&1 || true
echo "Listo. En el menú de aplicaciones buscá Campus SIF."
