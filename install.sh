#!/usr/bin/env bash
set -e

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
INSTALL_DIR="$HOME/.local/share/deadcord"

echo "=== Installation de Deadcord v1.5.0 ==="

mkdir -p "$HOME/.local/bin"
mkdir -p "$HOME/.local/share/applications"
mkdir -p "$HOME/.local/share/icons/hicolor/scalable/apps"
mkdir -p "$HOME/.local/share/icons/hicolor/512x512/apps"
mkdir -p "$INSTALL_DIR"

# 1. Copie des fichiers applicatifs dans ~/.local/share/deadcord
echo "-> Copie des composants de l'application..."
rm -rf "$INSTALL_DIR/src" "$INSTALL_DIR/vencord" "$INSTALL_DIR/bin"
cp -r "$DIR/src" "$INSTALL_DIR/src"
cp -r "$DIR/vencord" "$INSTALL_DIR/vencord"
cp -r "$DIR/bin" "$INSTALL_DIR/bin"
cp "$DIR/package.json" "$INSTALL_DIR/package.json"
cp "$DIR/deadcord.svg" "$INSTALL_DIR/deadcord.svg"
[ -f "$DIR/deadcord.png" ] && cp "$DIR/deadcord.png" "$INSTALL_DIR/deadcord.png"

chmod +x "$INSTALL_DIR/bin/deadcord"
ln -sf "$INSTALL_DIR/bin/deadcord" "$HOME/.local/bin/deadcord"

# 2. Verification / Installation de Tor
if [ -f "$DIR/bin/tor" ]; then
    cp "$DIR/bin/tor" "$HOME/.local/bin/tor"
    chmod +x "$HOME/.local/bin/tor"
elif ! command -v tor >/dev/null 2>&1 && [ ! -f "$HOME/.local/bin/tor" ]; then
    echo "-> Tor non detecte. Recherche d'un binaire ou paquet..."
    if command -v pacman >/dev/null 2>&1; then
        MIRROR_URL="https://stable-mirror.omarchy.org/extra/os/x86_64/tor-0.4.9.14-1-x86_64.pkg.tar.zst"
        curl -sSL "$MIRROR_URL" -o /tmp/tor.pkg.tar.zst 2>/dev/null || true
        if [ -f /tmp/tor.pkg.tar.zst ]; then
            tar -I zstd -xf /tmp/tor.pkg.tar.zst usr/bin/tor -O > "$HOME/.local/bin/tor" 2>/dev/null || true
            chmod +x "$HOME/.local/bin/tor" 2>/dev/null || true
            rm -f /tmp/tor.pkg.tar.zst
        fi
    fi
fi

# 3. Installation des icones et du lanceur .desktop
cp "$DIR/deadcord.svg" "$HOME/.local/share/icons/hicolor/scalable/apps/deadcord.svg"
if [ -f "$DIR/deadcord.png" ]; then
    cp "$DIR/deadcord.png" "$HOME/.local/share/icons/hicolor/512x512/apps/deadcord.png"
fi

cat << DESKTOP_EOF > "$HOME/.local/share/applications/deadcord.desktop"
[Desktop Entry]
Name=Deadcord
GenericName=Client Discord Securise & Anti-Tracking
Comment=Client Discord durci avec routage Tor fail-closed, multi-comptes et anti-telemetrie
Exec=$HOME/.local/bin/deadcord %U
Icon=deadcord
Terminal=false
Type=Application
Categories=Network;InstantMessaging;Chat;
Keywords=discord;deadcord;vencord;privacy;tor;chat;
StartupNotify=true
StartupWMClass=deadcord
DESKTOP_EOF

command -v gtk-update-icon-cache >/dev/null 2>&1 && gtk-update-icon-cache -f -t "$HOME/.local/share/icons/hicolor" 2>/dev/null || true
command -v update-desktop-database >/dev/null 2>&1 && update-desktop-database "$HOME/.local/share/applications" 2>/dev/null || true

# 4. Configuration du pack d'extensions Vencord Confidentialite
SETUP_PLUGINS="O"
if [ "$1" == "--no-plugins" ]; then
    SETUP_PLUGINS="N"
elif [ "$1" == "--with-plugins" ]; then
    SETUP_PLUGINS="O"
elif [ -t 0 ]; then
    read -r -p "Activer automatiquement le pack des extensions Vencord recommandees (NoTrack, ClearURLs, Translate, VoiceMessages...) ? [O/n] : " USER_CHOICE
    [ -n "$USER_CHOICE" ] && SETUP_PLUGINS="$USER_CHOICE"
fi

if [[ "$SETUP_PLUGINS" =~ ^[oOyY] ]]; then
    SETTINGS_FILE="$HOME/.config/deadcord/vencordData/settings/settings.json"
    mkdir -p "$(dirname "$SETTINGS_FILE")"
    if command -v python3 >/dev/null 2>&1; then
        # Fusionner au lieu d'ecraser : les reglages personnels des plugins
        # (et les plugins non recommandes) doivent survivre a une reinstallation.
        python3 - "$SETTINGS_FILE" <<'PY'
import json, os, sys
path = sys.argv[1]
recommended = [
    "Translate", "NoTrack", "VoiceMessages", "BetterFolders", "ClearURLs",
    "ValidUser", "PermissionsViewer", "SilentMessageToggle", "CallTimer",
    "VolumeBooster", "RelationshipNotifier", "BiggerStreamPreview", "ImageZoom",
    "TypingTweaks", "FixCodeblockGap", "FixImagesQuality", "FixSpotifyEmbeds",
    "FixYoutubeEmbeds", "OpenInApp", "WebKeybinds", "WebScreenShareFixes",
    "BadgeAPI", "CommandsAPI", "MessageAccessoriesAPI", "UserSettingsAPI",
    "CrashHandler"
]
try:
    with open(path, encoding="utf-8") as f:
        data = json.load(f)
except Exception:
    data = {}
if not isinstance(data, dict):
    data = {}
data.setdefault("plugins", {})
if not isinstance(data["plugins"], dict):
    data["plugins"] = {}
for name in recommended:
    entry = data["plugins"].get(name)
    if not isinstance(entry, dict):
        entry = {}
    entry["enabled"] = True
    data["plugins"][name] = entry
tmp = path + ".tmp"
with open(tmp, "w", encoding="utf-8") as f:
    json.dump(data, f, indent=4, ensure_ascii=False)
os.replace(tmp, path)
PY
        echo "-> Pack Vencord recommande active (reglages existants conserves)."
    else
        echo "[!] python3 introuvable : pack Vencord non modifie pour eviter d'ecraser vos reglages." >&2
    fi
fi

echo "=== Deadcord installe avec succes ! Lancez 'deadcord' pour demarrer. ==="
