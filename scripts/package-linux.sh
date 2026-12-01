#!/usr/bin/env bash
# ==============================================================================
# Script de packaging Linux - Deadcord v1.5.0
# Produit : dist/Deadcord-Linux-x64.tar.gz
# Contenu : structure AppImage-ready + install.sh (setup auto Tor)
# Note : Pour un vrai .AppImage, utilisez electron-builder (voir README)
# ==============================================================================
set -e

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DIST_DIR="$ROOT/dist/Deadcord-Linux"
TAR_OUT="$ROOT/dist/Deadcord-Linux-x64.tar.gz"

echo "=== Packaging Linux Deadcord v1.5.0 ==="

rm -rf "$DIST_DIR" "$TAR_OUT"
mkdir -p "$DIST_DIR"

# --- Copie de l'application ---
cp -r "$ROOT/src" "$DIST_DIR/src"
cp -r "$ROOT/vencord" "$DIST_DIR/vencord"
cp -r "$ROOT/bin" "$DIST_DIR/bin"
cp "$ROOT/package.json" "$DIST_DIR/package.json"
cp "$ROOT/deadcord.svg" "$DIST_DIR/deadcord.svg"
[ -f "$ROOT/deadcord.png" ] && cp "$ROOT/deadcord.png" "$DIST_DIR/deadcord.png"

# --- Lanceur principal (equivalent AppRun pour structure AppImage) ---
cp "$ROOT/bin/deadcord" "$DIST_DIR/AppRun"
chmod +x "$DIST_DIR/AppRun"

# --- Fichier desktop pour integration menu ---
cp "$ROOT/deadcord.desktop" "$DIST_DIR/deadcord.desktop"

# --- Script d'installation automatique (Tor auto, lanceur, Vencord) ---
cp "$ROOT/install.sh" "$DIST_DIR/install.sh"
chmod +x "$DIST_DIR/install.sh"

# --- README ---
cp "$ROOT/README.md" "$DIST_DIR/README.md"

# --- Fichier LISEZ-MOI Linux specifique ---
cat > "$DIST_DIR/LISEZ-MOI.txt" << 'EOF'
================================================================================
DEADCORD LINUX v1.5.0 - Installation rapide
================================================================================

1. DECOMPRESSEZ ce tar.gz dans un dossier
2. OUVREZ un terminal dans ce dossier
3. EXECUTEZ : ./install.sh
   (ou : ./install.sh --with-plugins pour activer Vencord automatiquement)
4. Le script installe :
   - Deadcord dans ~/.local/share/deadcord
   - Le lanceur dans ~/.local/bin/deadcord
   - Tor (binaire ou paquet systeme) avec routage fail-closed
   - L'icone et le lanceur .desktop (menu applications)
   - Le pack d'extensions Vencord (confidentialite)
5. Lancez Deadcord depuis votre menu ou tapez : deadcord

STRUCTURE APPICE (optionnel) :
- Ce dossier est structure comme un AppImage (AppRun, deadcord.desktop,
  deadcord.png). Pour produire un vrai fichier .AppImage, utilisez
  electron-builder ou linuxdeploy (voir README.md section compilation).

================================================================================
EOF

# --- Creation de l'archive ---
cd "$ROOT/dist"
tar -czf "$TAR_OUT" --exclude='.DS_Store' Deadcord-Linux/

echo ""
echo "========================================================================"
echo "OK : Linux package cree : $TAR_OUT"
echo "Contenu : AppRun (lanceur) + install.sh (setup auto Tor) + ressources"
echo "========================================================================"