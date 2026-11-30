<p align="center">
  <img src="deadcord.png" width="160" alt="Deadcord Logo" />
</p>

<h1 align="center">Deadcord</h1>

<p align="center">
  <b>Client Discord durci — confidentialité, Tor obligatoire, Anti-Ban, multi-comptes isolés et protection de la vie privée.</b>
</p>

<p align="center">
  <a href="https://github.com/deadcow-ghw/Deadcord/releases/latest"><img src="https://img.shields.io/badge/Version-1.4.0-5865F2?style=for-the-badge" alt="Version 1.4.0" /></a>
  <img src="https://img.shields.io/badge/Tor_Network-Actif_par_défaut-7D4698?style=for-the-badge&logo=torproject" alt="Tor Enabled" />
  <img src="https://img.shields.io/badge/Plateformes-Linux_%7C_Windows_%7C_Android-3BA55D?style=for-the-badge" alt="Platforms" />
  <img src="https://img.shields.io/badge/Moteur-Vencord_%2B_Electron_%2B_Android-5865F2?style=for-the-badge" alt="Engine" />
  <img src="https://img.shields.io/badge/Chiffrement-E2EE_AES--256-blue?style=for-the-badge" alt="E2EE" />
  <img src="https://img.shields.io/badge/Sandbox-Renderer_Oui-green?style=for-the-badge" alt="Renderer Sandbox" />
  <img src="https://img.shields.io/badge/Transparence-OpenSource-green?style=for-the-badge" alt="Transparence" />
  <img src="https://img.shields.io/badge/Licence-GPL--3.0-orange?style=for-the-badge" alt="License" />
</p>

---

## Pourquoi Deadcord est meilleur que Discord, Vesktop ou WebCord

Deadcord ne se contente pas d'être un client Discord alternatif : il est conçu dès l'origine pour protéger votre vie privée, empêcher le traçage et réduire les risques de suspension de compte. Voici ce qu'il apporte concrètement par rapport à la concurrence :

| Ce que vous obtenez avec Deadcord | Discord Officiel | Vesktop | WebCord |
|---|---|---|---|
| **Routage Tor obligatoire par défaut** | ❌ Non | ❌ Non | ❌ Non |
| **Kill-Switch Fail-Closed (zéro fuite IP si Tor tombe)** | ❌ Non | ❌ Non | ❌ Non |
| **Chiffrement E2EE des DM (AES-GCM 256 bits)** | ❌ Non | ❌ Non | ❌ Non |
| **Clé E2EE cachée aux scripts de page (anti-vol par XSS)** | ❌ N/A | ❌ N/A | ❌ N/A |
| **Rendu dans un bac à sable Electron (`sandbox: true`)** | ❌ Non | ❌ Non | ❌ Non |
| **Isolation multi-comptes hermétique (4 profils séparés)** | ❌ Non | ❌ Non | ⚠️ Partielle |
| **Nettoyage automatique des métadonnées EXIF/GPS des photos** | ❌ Non | ❌ Non | ❌ Non |
| **Application mobile Android (APK avec Tor + Orbot)** | ⚠️ Client classique | ❌ Non | ❌ Non |
| **Rich Presence / Détection des jeux (Steam, Proton, Wine, Minecraft…)** | ✅ Oui (Desktop) | ✅ Oui | ❌ Non |
| **Protection Anti-Ban (Turnstile, circuits Tor stables, pas d'IP jumping)** | ❌ Non | ⚠️ Partiel | ⚠️ Partiel |
| **Conformité GitHub ToS & DMCA (zéro stealer de tokens, zéro contournement paywall)** | N/A | ✅ Oui | ✅ Oui |
| **Panic Button d'urgence (fermeture + purge totale mémoire)** | ❌ Non | ❌ Non | ❌ Non |
| **Open Source sous licence GPL-3.0** | ❌ Propriétaire | ✅ Oui | ✅ Oui |

### En résumé : en quoi Deadcord est supérieur

1. **Votre vie privée est protégée par défaut** : Tor est lancé automatiquement, tout le trafic passe par le réseau onion, et si Tor se déconnecte, le kill-switch coupe immédiatement toute connexion — aucune fuite IP n'est possible.
2. **Vos messages privés sont vraiment privés** : le chiffrement E2EE v2 (AES-GCM 256 bits, sel aléatoire, PBKDF2 210 000 itérations) garantit que ni Discord, ni aucun tiers ne peut lire vos DM. La clé de chiffrement n'est jamais exposée aux scripts de la page Discord, contrairement à un client classique où un script malveillant pourrait la voler.
3. **Votre compte est moins exposé aux suspensions** : Deadcord préserve l'intégrité des contrôles Cloudflare Turnstile, évite l'IP jumping via des circuits Tor stables, et supprime proprement la télémétrie sans provoquer d'erreurs JavaScript dans le client Discord.
4. **Vous gérez plusieurs comptes sans risque de croisement** : 4 profils totalement isolés (cookies, sessions, stockage local séparés), basculables instantanément avec `Ctrl+1` à `Ctrl+4`.
5. **Vous êtes protégé sur Android** : un APK dédié avec support Tor et Orbot apporte le même niveau de confidentialité sur mobile.
6. **Vous gardez toutes les fonctionnalités Discord** : Rich Presence, détection des jeux, voix, vidéo — rien n'est sacrifié.

---

> [!IMPORTANT]
> **Avertissement Légal / Legal Disclaimer**  
> Deadcord est un projet indépendant open-source de recherche et de renforcement de la confidentialité pour l'application web Discord.  
> Il n'est **ni affilié, ni approuvé, ni soutenu par Discord Inc.** *Discord* est une marque déposée de Discord Inc.  
> Deadcord s'exécute côté client (chiffrement E2EE local, routage réseau Tor, nettoyage EXIF en mémoire) et ne contourne aucun système d'authentification, paywall ou restriction serveur de Discord.

> [!NOTE]
> **Aucune garantie anti-ban :** Deadcord réduit certains faux positifs techniques, mais aucun client modifié ne peut garantir l'absence de sanction. N'activez **aucun** plugin qui contourne des fonctions payantes ou des restrictions serveur (par exemple `FakeNitro` ou `ShowHiddenChannels`) : c'est la première cause de suspension. Avant de publier les builds Linux/Windows/Android, lisez [COMPLIANCE.md](COMPLIANCE.md) ainsi que [SECURITY.md](SECURITY.md).

> [!WARNING]
> **Sécurité v1.4.0 :** La clé de chiffrement E2EE n'est plus exposée aux scripts de la page Discord (`getE2EEKey` retiré du pont de contexte, `get-config` ne retourne plus la clé en clair). Le rendu s'exécute désormais dans un bac à sable (`sandbox: true`). Consultez [SECURITY.md](SECURITY.md) pour la liste complète des durcissements.

---

## Sommaire

- [Tableau Comparatif Détaillé](#tableau-comparatif-détaillé)
- [Fonctionnalités Principales](#fonctionnalités-principales)
  - [1. Routage Tor Obligatoire & Fail-Closed](#1-routage-tor-obligatoire--fail-closed)
  - [2. Chiffrement de Bout-en-Bout (E2EE v2)](#2-chiffrement-de-bout-en-bout-e2ee-v2)
  - [3. Isolation Multi-Comptes Hermétique](#3-isolation-multi-comptes-hermétique)
  - [4. Nettoyeur d'EXIF Photos & Sandboxing](#4-nettoyeur-dexif-photos--sandboxing)
  - [5. Détection des Jeux & Rich Presence (RPC)](#5-détection-des-jeux--rich-presence-rpc)
  - [6. Capture d'Écran Haute Fluidité (Wayland / PipeWire)](#6-capture-décran-haute-fluidité-wayland--pipewire)
  - [7. Pack Extensions Axé Confidentialité (Vencord)](#7-pack-extensions-axé-confidentialité-vencord)
- [Raccourcis Clavier](#raccourcis-clavier)
- [Installation & Démarrage Rapide](#installation--démarrage-rapide)
  - [Linux (Arch, Omarchy, Debian, Fedora, Ubuntu)](#linux-arch-omarchy-debian-fedora-ubuntu)
  - [Windows](#windows)
  - [Android](#android)
- [Guide de Compilation & Packaging](#guide-de-compilation--packaging)
  - [1. Compilation & Archive Linux (.tar.gz)](#1-compilation--archive-linux-targz)
  - [2. Packaging Windows (.zip)](#2-packaging-windows-zip)
  - [3. Compilation de l'APK Android (.apk)](#3-compilation-de-lapk-android-apk)
  - [4. Builds automatisés sur GitHub Actions](#4-builds-automatisés-sur-github-actions)
- [Sécurité & divulgation de vulnérabilités](#sécurité--divulgation-de-vulnérabilités)
- [Licence](#licence)

---

## Tableau Comparatif Détaillé

| Fonctionnalité | Discord Officiel | Vesktop | WebCord | Deadcord v1.4.0 |
| :--- | :---: | :---: | :---: | :---: |
| **Routage Tor par défaut** | Non | Non | Non | **Oui** |
| **Kill-Switch Fail-Closed (zéro fuite IP)** | Non | Non | Non | **Oui** |
| **Anti-Ban Turnstile & Gateway** | Non | Partiel | Partiel | **Oui** |
| **Consommation RAM typique** | 500 - 900 Mo | 280 - 450 Mo | 200 - 320 Mo | Variable (proche de Vesktop) |
| **Isolation multi-comptes** | Non | Non | Partielle | **Hermétique (4 partitions)** |
| **Chiffrement DMs (E2EE v2)** | Non | Non | Non | **Oui (AES-GCM 256 bits)** |
| **Clé E2EE cachée aux scripts de page** | N/A | N/A | N/A | **Oui (v1.4.0)** |
| **Nettoyeur d'EXIF photos** | Non | Non | Non | **Oui (Linux, Win, Android)** |
| **Application Mobile Android** | Client classique | Non | Non | **Oui (APK + Tor + Orbot)** |
| **Discord RPC (Rich Presence)** | Oui (Desktop) | Oui | Non | **Oui (Jeux, Proton, Wine, Minecraft, Emus)** |
| **Rendu en bac à sable (sandbox)** | Non | Non | Non | **Oui (v1.4.0)** |
| **Panic Button d'urgence** | Non | Non | Non | **Oui (`Ctrl+Shift+X`)** |
| **Conformité GitHub ToS & DMCA** | N/A | Oui | Oui | **Oui** |
| **Open Source (GPL-3.0)** | Non | Oui | Oui | **Oui** |

---

## Fonctionnalités Principales

### 1. Routage Tor Obligatoire & Fail-Closed

- **Démarrage automatique :** Deadcord vérifie et lance automatiquement le daemon Tor local sur le port `9052` (Desktop) ou se connecte à Orbot sur le port `9050` (Android).
- **Kill-Switch (Fail-Closed) :** En cas d'interruption du réseau Tor, 100% des flux sortants sont instantanément bloqués. Aucune requête ne s'échappe en clair.
- **Support des Ponts (Bridges) :** Intégration de Snowflake et des ponts Obfs4 pour contourner les blocages réseau stricts.

### 2. Chiffrement de Bout-en-Bout (E2EE v2)

- **Protocole :** AES-GCM 256 bits avec dérivation de clé PBKDF2-SHA256 (210 000 itérations), sel aléatoire unique de 16 octets et données additionnelles authentifiées (AAD).
- **Utilisation simple :** Commencez un message privé par `!e ` (exemple : `!e Rendez-vous à 20h`).
- Les serveurs Discord ne voient qu'un bloc chiffré illisible (`[DEAD-E2EE2:...]`). Vos correspondants disposant de votre clé voient automatiquement le message en clair dans une bulle verte sécurisée.
- **Sécurité v1.4.0 :** la clé E2EE n'est jamais exposée aux scripts de la page Discord. Aucun script tiers ne peut la voler par XSS.

### 3. Isolation Multi-Comptes Hermétique

- **4 profils distincts :** `Compte 1`, `Compte 2`, `Compte 3`, et `Éphémère (Incognito)`.
- Chaque profil dispose de son propre conteneur mémoire, cookies, session et stockage local sans fuite croisée.
- Raccourcis instantanés `Ctrl+1` à `Ctrl+4`.

### 4. Nettoyeur d'EXIF Photos & Sandboxing

- **Nettoyage automatique :** Toutes les photos partagées sont nettoyées en mémoire avant envoi (suppression des balises GPS, marque/modèle de l'appareil, date).
- **Sandbox Quarantaine :** Tout téléchargement de fichier exécutable est dirigé vers `~/Downloads/Deadcord_Quarantine/` avec droits d'exécution retirés (`chmod 600`).

### 5. Détection des Jeux & Rich Presence (RPC)

- Détecte vos jeux lancés sous Linux natif, Steam, Proton/Wine, Minecraft/Java, émulateurs et Windows.
- Ouvre un socket IPC local (`discord-ipc-0`) compatible avec les mods et applications Rich Presence.

> **Important :** Pour voir la musique Spotify, les jeux et les RPC personnalisés (VS Code, mods Minecraft...), l'identité client doit être **`Discord Client — Linux/Windows Desktop`** dans *Paramètres Deadcord → Identité Client*. Le mode `Navigateur Web — Chrome` est détecté comme navigateur par Discord et masque ces activités.

### 6. Capture d'Écran Haute Fluidité (Wayland / PipeWire)

- Intégration native WebRTC PipeWire pour Wayland (Hyprland, Sway, GNOME, KDE).
- Paramétrage de la fréquence (30 ou 60 FPS) et de la résolution (720p, 1080p, 1440p, Source).

### 7. Pack Extensions Axé Confidentialité (Vencord)

- **NoTrack :** Désactivation de la télémétrie interne.
- **ClearURLs :** Nettoyage des balises de pistage dans les URL.
- **Translate :** Traduction instantanée des messages.
- **VoiceMessages :** Envoi et écoute de messages vocaux sur Desktop.
- **FixImagesQuality :** Affichage pleine qualité des images.

---

## Raccourcis Clavier

| Raccourci | Action |
| :--- | :--- |
| `Ctrl + 1` | Basculer sur le **Compte 1 (Principal)** |
| `Ctrl + 2` | Basculer sur le **Compte 2 (Secondaire)** |
| `Ctrl + 3` | Basculer sur le **Compte 3 (Discret)** |
| `Ctrl + 4` | Basculer sur le **Mode Éphémère (Zéro Trace)** |
| `Ctrl + Shift + P` | **Purger la session et le cache du profil actif** |
| `Ctrl + Shift + X` | **Panic Button : fermeture d'urgence et purge totale de la mémoire** |
| `Ctrl + R` | Recharger l'application |
| `F11` | Plein écran |

---

## Installation & Démarrage Rapide

### Linux (Arch, Omarchy, Debian, Fedora, Ubuntu)

```bash
git clone git@github.com:deadcow-ghw/Deadcord.git
cd Deadcord
./install.sh --with-plugins
deadcord
```

L'installateur configure :
- Le binaire exécutable dans `~/.local/bin/deadcord`
- Le lanceur d'application de bureau dans `~/.local/share/applications/deadcord.desktop`
- Les icônes SVG et PNG haute définition
- Les paramètres de confidentialité Vencord pré-activés

### Windows

Dans un terminal PowerShell :
```powershell
git clone git@github.com:deadcow-ghw/Deadcord.git
cd Deadcord
powershell -ExecutionPolicy Bypass -File .\install.ps1
```
Vous pouvez ensuite lancer Deadcord en double-cliquant sur le raccourci créé sur votre Bureau ou via `deadcord.bat`.

### Android

1. Téléchargez le fichier `Deadcord-Android.apk` depuis le dossier `dist/` ou les releases GitHub.
2. Installez l'APK sur votre smartphone Android.
3. Installez **Orbot** (Tor pour Android) depuis F-Droid ou Google Play.
4. Lancez Orbot, activez Tor (ou le mode VPN Orbot).
5. Ouvrez **Deadcord** : le badge affiche `TOR ACTIF [9050]` et votre navigation Discord est 100% chiffrée par Tor avec nettoyeur d'EXIF mobile intégré.

---

## Guide de Compilation & Packaging

### 1. Compilation & Archive Linux (.tar.gz)

```bash
npm run package:linux
```
L'archive générée est disponible dans `dist/Deadcord-Linux-x64.tar.gz`.

### 2. Packaging Windows (.zip)

```bash
npm run package:windows
```
L'archive générée est disponible dans `dist/Deadcord-Windows-x64.zip`.

### 3. Compilation de l'APK Android (.apk)

#### Prérequis :
- **Java JDK 17** (`java -version`)
- **Android SDK Platform 35** (`export ANDROID_HOME=~/Android/Sdk`)

```bash
cd android
export ANDROID_HOME=~/Android/Sdk
bash ./gradlew assembleRelease
```
L'APK compilé se trouve dans `android/app/build/outputs/apk/release/app-release.apk`.

Copiez-le dans le dossier `dist/` :
```bash
cp android/app/build/outputs/apk/release/app-release.apk dist/Deadcord-Android.apk
```

Ou utilisez le script npm :
```bash
npm run package:android
```

### 4. Builds automatisés sur GitHub Actions

Les builds Linux (`.tar.gz`), Windows (`.zip`) et Android (`.apk`) sont compilés automatiquement à chaque push sur `main` et à chaque publication de release via [GitHub Actions](.github/workflows/release.yml).

---

## Sécurité & divulgation de vulnérabilités

Consultez [SECURITY.md](SECURITY.md) pour :
- La politique de sécurité et les versions supportées
- La procédure de signalement d'une vulnérabilité
- La liste des durcissements appliqués (sandbox, protection de la clé E2EE, origines IPC, etc.)

---

## Licence

Ce projet est publié sous licence libre **GPL-3.0**. Vous êtes libre de l'étudier, de le modifier et de le redistribuer dans le respect des libertés open-source.
