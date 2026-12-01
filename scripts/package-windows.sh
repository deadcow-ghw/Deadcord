#!/usr/bin/env bash
# ==============================================================================
# Script de packaging Windows - Deadcord v1.5.0
# Produit : dist/Deadcord-Windows-x64.zip
# Contenu : deadcord.bat (lanceur) + install.ps1 (setup auto Tor + tout le reste)
# ==============================================================================
set -e

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DIST_DIR="$ROOT/dist/Deadcord-Windows"
ZIP_OUT="$ROOT/dist/Deadcord-Windows-x64.zip"

echo "=== Packaging Windows Deadcord v1.5.0 ==="

rm -rf "$DIST_DIR" "$ZIP_OUT"
mkdir -p "$DIST_DIR"

# --- Lanceur Windows (équivalent .exe pour le user) ---
cp "$ROOT/deadcord.bat" "$DIST_DIR/"

# --- Script d'installation automatique (Tor auto, raccourci, Vencord) ---
cp "$ROOT/install.ps1" "$DIST_DIR/"

# --- Code source (main.js, preload.js, renderer, etc.) ---
cp -r "$ROOT/src" "$DIST_DIR/src"

# --- Extensions Vencord (integrees dans tous les builds) ---
cp -r "$ROOT/vencord" "$DIST_DIR/vencord"

# --- Ressources ---
[ -f "$ROOT/deadcord.ico" ] && cp "$ROOT/deadcord.ico" "$DIST_DIR/"
[ -f "$ROOT/deadcord.png" ] && cp "$ROOT/deadcord.png" "$DIST_DIR/"
[ -f "$ROOT/deadcord.svg" ] && cp "$ROOT/deadcord.svg" "$DIST_DIR/"
cp "$ROOT/README.md" "$DIST_DIR/"

# --- Fichier LISEZ-MOI Windows spécifique ---
cat > "$DIST_DIR/LISEZ-MOI.txt" << 'EOF'
================================================================================
DEADCORD WINDOWS v1.5.0 - Installation rapide
================================================================================

1. DECOMPRESSEZ ce ZIP dans un dossier (ex: C:\Deadcord)
2. FAITES UN CLIC DROIT sur install.ps1 -> "Exécuter avec PowerShell"
   (ou ouvrez PowerShell dans ce dossier et tapez : .\install.ps1)
3. Le script installe automatiquement :
   - Le binaire Tor officiel (routage onion, fail-closed)
   - Le raccourci Bureau Deadcord
   - Le pack d'extensions Vencord (confidentialité)
4. Lancez Deadcord via le raccourci Bureau ou deadcord.bat

IMPORTANT : Orbot n'est utile que sur Android. Sur Windows, Tor est
installe automatiquement par install.ps1 (binaire expert bundle).

================================================================================
EOF

# --- Création du ZIP ---
cd "$ROOT/dist"
zip -rq "$ZIP_OUT" Deadcord-Windows/ -x '*.DS_Store'

echo ""
echo "========================================================================"
echo "OK : Windows package cree : $ZIP_OUT"
echo "Contenu : deadcord.bat + install.ps1 (setup auto Tor) + ressources"
echo "========================================================================"