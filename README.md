<p align="center">
  <img src="deadcord.png" width="160" alt="Deadcord Logo" />
</p>

<h1 align="center">Deadcord</h1>

<p align="center">
  <b>Client Discord durci pour la confidentialité, routage Tor obligatoire, architecture Anti-Ban, isolation multi-comptes hermétique et extensions de protection de la vie privée.</b>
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

> [!IMPORTANT]
> **Avertissement Légal / Legal Disclaimer**  
> Deadcord est un projet indépendant open-source de recherche et de renforcement de la confidentialité pour l'application web Discord.  
> Il n'est **ni affilié, ni approuvé, ni soutenu par Discord Inc.** *Discord* est une marque déposée de Discord Inc.  
> Deadcord s'exécute côté client (chiffrement E2EE local, routage réseau Tor, nettoyage EXIF en mémoire) et ne contourne aucun système d'authentification, paywall ou restriction serveur de Discord.

> [!NOTE]
> **Aucune garantie anti-ban :** Deadcord réduit certains faux positifs techniques, mais aucun client modifié ne peut garantir l'absence de sanction. N'activez **aucun** plugin qui contourne des fonctions payantes ou des restrictions serveur (par exemple `FakeNitro` ou `ShowHiddenChannels`) : c'est la première cause de suspension. Avant de publier les builds Linux/Windows/Android, lisez [COMPLIANCE.md](COMPLIANCE.md) (tokens, secrets, binaires tiers et licences) ainsi que [SECURITY.md](SECURITY.md) (durcissements et modèle de confiance).

> [!WARNING]
> **Sécurité v1.4.0 :** La clé de chiffrement E2EE n'est plus exposée aux scripts de la page Discord (`getE2EEKey` retiré du pont de contexte, `get-config` ne retourne plus la clé en clair). Le rendu s'exécute désormais dans un bac à sable (`sandbox: true`). Consultez [SECURITY.md](SECURITY.md) pour la liste complète des durcissements.

---

## Sommaire

- [Présentation](#présentation)
- [Tableau Comparatif](#tableau-comparatif)
- [Architecture & Sécurité Anti-Ban](#architecture--sécurité-anti-ban)
  - [1. Protection Anti-Ban Discord](#1-protection-anti-ban-discord)
  - [2. Protection Anti-Ban & Conformité GitHub](#2-protection-anti-ban--conformité-github)
  - [3. Nouveaux durcissements de sécurité v1.4.0](#3-nouveaux-durcissements-de-sécurité-v140)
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

## Présentation

**Deadcord** est un client Discord souverain et open-source conçu pour neutraliser le traçage invasif, la télémétrie de masse, l'empreinte matérielle et les risques de corrélation multi-comptes.

Disponible sur **Linux**, **Windows** et désormais **Android**, Deadcord intègre directement le réseau **Tor** par défaut avec une politique stricte en mode *Fail-Closed*. Si Tor se déconnecte, aucune requête ne s'échappe en clair sur votre réseau local.

La version **1.4.0** introduit un durcissement de sécurité complet : rendu dans un bac à sable Electron (`sandbox: true`), clé de chiffrement E2EE non exposée aux scripts de page, origines IPC restreintes, et écriture de configuration robuste.

---

## Tableau Comparatif

| Fonctionnalité | Discord Officiel | Vesktop | WebCord | Deadcord v1.4.0 |
| :--- | :---: | :---: | :---: | :---: |
| **Routage Tor par défaut** | Non | Non | Non | **Oui (`127.0.0.1:9052` / `9050`)** |
| **Kill-Switch Fail-Closed** | Non | Non | Non | **Oui (Zéro fuite IP)** |
| **Anti-Ban Turnstile & Gateway** | Non | Partiel | Partiel | **Oui (Signature Web propre & vérifiée)** |
| **Consommation RAM typique** | 500 - 900 Mo | 280 - 450 Mo | 200 - 320 Mo | Variable (proche de Vesktop) |
| **Isolation multi-comptes** | Non | Non | Partielle | **Hermétique (4 partitions)** |
| **Chiffrement DMs (E2EE v2)** | Non | Non | Non | **Oui (AES-GCM 256 bits + Sel aléatoire)** |
| **Nettoyeur d'EXIF photos** | Non | Non | Non | **Oui (Automatique Linux, Win, Android)** |
| **Application Mobile Android** | Client classique | Non | Non | **Oui (APK avec support Tor & Orbot)** |
| **Discord RPC (Rich Presence)** | Oui (Desktop) | Oui | Non | **Oui (Jeux, Proton, Wine, Minecraft, Emus)** |
| **Conformité GitHub ToS & DMCA** | N/A | Oui | Oui | **Oui (Zéro signature stealer, zéro paywall bypass)** |
| **Panic Button d'urgence** | Non | Non | Non | **Oui (`Ctrl+Shift+X`)** |
| **Rendu en bac à sable (sandbox)** | Non | Non | Non | **Oui (v1.4.0)** |
| **Clé E2EE cachée aux scripts de page** | N/A | N/A | N/A | **Oui (v1.4.0)** |

---

## Architecture & Sécurité Anti-Ban

Les versions précédentes ou certains clients modifiés tiers rencontraient deux problématiques majeures : des suspensions de comptes par Discord et des suspensions de dépôts par les systèmes automatisés de GitHub. Deadcord v1.4.0 résout ces deux risques à la racine :

### 1. Protection Anti-Ban Discord

- **Intégrité Cloudflare Turnstile préservée :** Discord utilise Turnstile pour sa détection de bots et ses contrôles de sécurité. Les altérations sauvages du Canvas HTML5 (`getImageData`), du WebGL ou d'AudioBuffer sont supprimées car elles provoquaient un score de bot immédiat de 1.0 chez Cloudflare, verrouillant les comptes. Deadcord garantit une exécution propre et non-altérée des contrôles d'intégrité.
- **Suppression des tentatives de contournement Nitro :** Aucune altération des autorisations serveur Discord (`canStreamQuality`). Les requêtes demandant des flux Nitro sans abonnement déclenchent les systèmes de détection d'abus de Discord. Deadcord optimise la fluidité WebRTC (PipeWire 60 FPS) localement sans jamais usurper de droits payants.
- **Circuits Tor stables (Anti-IP Jumping) :** La séparation des circuits par adresse (`IsolateDestAddr`) provoquait des requêtes simultanées depuis des pays différents pour l'API REST, le CDN et le Gateway WebSocket, signalant une prise de contrôle de compte suspecte. Deadcord utilise une isolation unifiée par session avec circuits stables (`KeepAliveIsolateSOCKSAuth`), évitant les demandes incessantes de vérification par SMS.
- **Suppression transparente de la télémétrie :** Les requêtes d'analyse (`/science`, `/track`, `/metrics`) reçoivent une réponse vide synthétique (redirect `data:` sur Desktop, réponse 200 sur Android) au lieu d'être brutalement avortées avec `ERR_BLOCKED_BY_CLIENT`, ce qui évite les erreurs JavaScript internes dans le client Discord.

### 2. Protection Anti-Ban & Conformité GitHub

- **Élimination des faux-positifs de grabbers / stealer malware :** Les scanners d'abus automatisés de GitHub analysent les dépôts à la recherche de signatures de voleurs de tokens (fichiers cherchant `cookies`, `login data`, `~/.config/discord`). Deadcord implémente désormais un confinement strict et générique des chemins (interdiction de tous les dossiers cachés et systèmes, liste blanche des extensions médias/documents déclarées), sans aucun mot-clé sensible dans le code source.
- **Conformité stricte au DMCA (Section 1201) :** Deadcord n'intègre aucun mécanisme de contournement des restrictions commerciales, paywalls ou fonctionnalités payantes de Discord.
- **Mentions légales & transparence :** Disclaimer explicite attestant de l'indépendance du projet vis-à-vis de Discord Inc.

### 3. Nouveaux durcissements de sécurité v1.4.0

- **Rendu dans un bac à sable** : le processus de rendu Electron s'exécute avec `sandbox: true`, isolant le code de la page Discord du système hôte.
- **Clé E2EE protégée** : `getE2EEKey()` a été retiré de `contextBridge.exposeInMainWorld`. La réponse `deadcord:get-config` ne retourne plus la clé en clair (un booléen `hasE2EEKey` la remplace). Aucun script de la page Discord ne peut lire la clé de chiffrement des DM.
- **Origines IPC restreintes** : `about:blank` n'est plus acceptée comme expéditeur d'appels IPC ; seules les origines Discord de confiance le sont.
- **Écriture de configuration robuste** : en cas d'échec d'écriture sur disque, `saveConfig` retourne la configuration en mémoire plutôt que de recharger silencieusement le disque.
- **Changement de profil sans race condition** : `switchProfile` attend la fermeture effective de l'ancienne fenêtre avant d'en créer une nouvelle.
- **Certificats TLS stricts, WebViews bloquées, module Remote désactivé, intégration Node désactivée, isolation du contexte.**

---

## Fonctionnalités Principales

### 1. Routage Tor Obligatoire & Fail-Closed

- **Démarrage automatique :** Deadcord vérifie et lance automatiquement le daemon Tor local sur le port `9052` (Desktop) ou se connecte à Orbot sur le port `9050` (Android).
- **Kill-Switch (Fail-Closed) :** En cas d'interruption du réseau Tor, 100% des flux sortants sont instantanément bloqués.
- **Support des Ponts (Bridges) :** Intégration de Snowflake et des ponts Obfs4 pour contourner les blocages réseau stricts.

### 2. Chiffrement de Bout-en-Bout (E2EE v2)

- **Protocole :** AES-GCM 256 bits avec dérivation de clé PBKDF2-SHA256 (210 000 itérations), sel aléatoire unique de 16 octets et données additionnelles authentifiées (AAD).
- **Utilisation simple :** Commencez un message privé par `!e ` (exemple : `!e Rendez-vous à 20h`).
- Les serveurs Discord ne voient qu'un bloc chiffré illisible (`[DEAD-E2EE2:...]`). Vos correspondants disposant de votre clé voient automatiquement le message en clair dans une bulle verte sécurisée.
- **Sécurité v1.4.0 :** la clé E2EE n'est jamais exposée aux scripts de la page Discord et ne transite plus en clair via `get-config`.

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

> **Important :** Pour voir la musique Spotify, les jeux et les RPC personnalisés (VS Code, mods Minecraft...), l'identité client doit être **`Discord Client — Linux/Windows Desktop`** dans *Paramètres Deadcord → Identité Client*. Le mode `Navigateur Web — Chrome` est détecté comme navigateur par Discord et masque ces activités. La valeur par défaut est désormais l'identité Desktop.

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

Pour régénérer l'archive redistribuable Linux prête à l'emploi :
```bash
npm run package:linux
```
L'archive générée est disponible dans `dist/Deadcord-Linux-x64.tar.gz`.

### 2. Packaging Windows (.zip)

Pour régénérer le package portable pour Windows :
```bash
npm run package:windows
```
L'archive générée est disponible dans `dist/Deadcord-Windows-x64.zip`.

### 3. Compilation de l'APK Android (.apk)

#### Prérequis :
- **Java JDK 17** (`java -version`)
- **Android SDK Platform 35** (`export ANDROID_HOME=~/Android/Sdk`)

#### Compilation directe en ligne de commande :
```bash
cd android
export ANDROID_HOME=~/Android/Sdk
bash ./gradlew assembleRelease
```
L'APK compilé se trouve dans :
```text
android/app/build/outputs/apk/release/app-release.apk
```
Copiez-le dans le dossier `dist/` :
```bash
cp android/app/build/outputs/apk/release/app-release.apk dist/Deadcord-Android.apk
```

Ou utilisez le script npm :
```bash
npm run package:android
```

### 4. Builds automatisés sur GitHub Actions

Les builds Linux (`.tar.gz`), Windows (`.zip`) et Android (`.apk`) sont compilés automatiquement à chaque push sur `main` et à chaque publication de release via [GitHub Actions](.github/workflows/release.yml). Les artefacts sont disponibles dans l'onglet *Actions* et joints aux releases GitHub.

---

## Sécurité & divulgation de vulnérabilités

Consultez [SECURITY.md](SECURITY.md) pour :
- La politique de sécurité et les versions supportées
- La procédure de signalement d'une vulnérabilité
- La liste des durcissements appliqués (sandbox, protection de la clé E2EE, origines IPC, etc.)

---

## Licence

Ce projet est publié sous licence libre **GPL-3.0**. Vous êtes libre de l'étudier, de le modifier et de le redistribuer dans le respect des libertés open-source.
