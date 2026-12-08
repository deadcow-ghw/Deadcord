<p align="center">
  <img src="deadcord.png" width="160" alt="Deadcord Logo" />
</p>

<h1 align="center">Deadcord</h1>

<p align="center">
  <b>Client Discord durci pour la confidentialité, routage Tor obligatoire, architecture Anti-Ban, isolation multi-comptes hermétique et extensions de protection de la vie privée.</b>
</p>

<p align="center">
  <a href="https://github.com/deadcow-ghw/Deadcord/releases/latest"><img src="https://img.shields.io/badge/Version-1.5.0-5865F2?style=for-the-badge" alt="Version 1.5.0" /></a>
  <img src="https://img.shields.io/badge/Tor_Network-Actif_par_défaut-7D4698?style=for-the-badge&logo=torproject" alt="Tor Enabled" />
  <img src="https://img.shields.io/badge/Plateformes-Linux_%7C_Windows_%7C_Android-3BA55D?style=for-the-badge" alt="Platforms" />
  <img src="https://img.shields.io/badge/Moteur-Vencord_%2B_Electron_%2B_Android-5865F2?style=for-the-badge" alt="Engine" />
  <img src="https://img.shields.io/badge/Chiffrement-E2EE_AES--256-blue?style=for-the-badge" alt="E2EE" />
  <img src="https://img.shields.io/badge/Anti--Ban-Discord_%26_GitHub_Ready-green?style=for-the-badge" alt="Anti-Ban" />
  <img src="https://img.shields.io/badge/Licence-GPL--3.0-orange?style=for-the-badge" alt="License" />
</p>

---

> [!IMPORTANT]
> **Avertissement Légal / Legal Disclaimer**  
> Deadcord est un projet indépendant open-source de recherche et de renforcement de la confidentialité pour l'application web Discord.  
> Il n'est **ni affilié, ni approuvé, ni soutenu par Discord Inc.** *Discord* est une marque déposée de Discord Inc.  
> Deadcord s'exécute côté client (chiffrement E2EE local, routage réseau Tor, nettoyage EXIF en mémoire) et ne contourne aucun système d'authentification, paywall ou restriction serveur de Discord.

---

## Sommaire

- [Présentation](#présentation)
- [Tableau Comparatif](#tableau-comparatif)
- [Architecture & Sécurité Anti-Ban](#architecture--sécurité-anti-ban)
  - [1. Protection Anti-Ban Discord](#1-protection-anti-ban-discord)
  - [2. Protection Anti-Ban & Conformité GitHub](#2-protection-anti-ban--conformité-github)
- [Fonctionnalités Principales](#fonctionnalités-principales)
  - [1. Routage Tor Obligatoire & Fail-Closed](#1-routage-tor-obligatoire--fail-closed)
  - [2. Chiffrement de Bout-en-Bout (E2EE v2)](#2-chiffrement-de-bout-en-bout-e2ee-v2)
  - [3. Isolation Multi-Comptes Hermétique](#3-isolation-multi-comptes-hermétique)
  - [4. Nettoyeur d'EXIF Photos & Sandboxing](#4-nettoyeur-dexif-photos--sandboxing)
  - [5. Détection des Jeux & Rich Presence (RPC)](#5-détection-des-jeux--rich-presence-rpc)
  - [6. Capture d'Écran Haute Fluidité (Wayland / PipeWire)](#6-capture-décran-haute-fluidité-wayland--pipewire)
  - [7. Pack Extensions Axé Confidentialité (Vencord)](#7-pack-extensions-axé-confidentialité-vencord)
- [Raccourcis Clavier](#raccourcis-clavier)
- [Interface & Paramètres Deadcord](#interface--paramètres-deadcord)
- [Mise à Jour Automatique](#mise-à-jour-automatique)
- [Installation & Démarrage Rapide](#installation--démarrage-rapide)
  - [Linux (Arch, Omarchy, Debian, Fedora, Ubuntu)](#linux-arch-omarchy-debian-fedora-ubuntu)
  - [Windows](#windows)
  - [Android](#android)
- [Guide de Compilation & Packaging](#guide-de-compilation--packaging)
  - [1. Compilation & Archive Linux (.tar.gz, .AppImage)](#1-compilation--archive-linux-targgz-appimage)
  - [2. Packaging Windows (.zip, .exe/NSIS)](#2-packaging-windows-zip-exe-nsis)
  - [3. Compilation de l'APK Android (.apk)](#3-compilation-de-lapk-android-apk)
- [Licence](#licence)

---

## Présentation

**Deadcord** est un client Discord souverain et open-source conçu pour neutraliser le traçage invasif, la télémétrie de masse, l'empreinte matérielle et les risques de corrélation multi-comptes.

Disponible sur **Linux**, **Windows** et désormais **Android**, Deadcord intègre directement le réseau **Tor** par défaut avec une politique stricte en mode *Fail-Closed*. Si Tor se déconnecte, aucune requête ne s'échappe en clair sur votre réseau local.

La version **1.5.0** introduit le packaging multi-format (AppImage Linux, .exe/NSIS Windows via electron-builder, APK Android) ainsi que l'intégration complète de Vencord et le système de mise à jour automatique.

> **[Télécharger la release v1.5.0 sur GitHub](https://github.com/deadcow-ghw/Deadcord/releases/tag/v1.5.1)**


---

## Tableau Comparatif

| Fonctionnalité | Discord Officiel | Vesktop | WebCord | Deadcord v1.5.0 |
| :--- | :---: | :---: | :---: | :---: |
| **Routage Tor par défaut** | Non | Non | Non | **Oui (`127.0.0.1:9052` / `9050`)** |
| **Kill-Switch Fail-Closed** | Non | Non | Non | **Oui (Zéro fuite IP)** |
| **Anti-Ban Turnstile & Gateway** | Non | Partiel | Partiel | **Oui (Signature Web propre & vérifiée)** |
| **Consommation RAM typique** | 500 - 900 Mo | 280 - 450 Mo | 200 - 320 Mo | **120 - 180 Mo** |
| **Isolation multi-comptes** | Non | Non | Partielle | **Hermétique (4 partitions)** |
| **Chiffrement DMs (E2EE v2)** | Non | Non | Non | **Oui (AES-GCM 256 bits + Sel aléatoire)** |
| **Nettoyeur d'EXIF photos** | Non | Non | Non | **Oui (Automatique Linux, Win, Android)** |
| **Application Mobile Android** | Client classique | Non | Non | **Oui (APK avec support Tor & Orbot)** |
| **Discord RPC (Rich Presence)** | Oui (Desktop) | Oui | Non | **Oui (Jeux, Proton, Wine, Minecraft, Emus)** |
| **Conformité GitHub ToS & DMCA** | N/A | Oui | Oui | **Oui (Zéro signature stealer, zéro paywall bypass)** |
| **Panic Button d'urgence** | Non | Non | Non | **Oui (`Ctrl+Shift+X`)** |
| **Extensions Vencord intégrées** | Non | Non | Non | **Oui (NoTrack, ClearURLs, Translate, VoiceMessages, FixImagesQuality...)** |

---

## Architecture & Sécurité Anti-Ban

Les versions précédentes ou certains clients modifiés tiers rencontraient deux problématiques majeures : des suspensions de comptes par Discord et des suspensions de dépôts par les systèmes automatisés de GitHub. Deadcord v1.5.0 résout ces deux risques à la racine :

### 1. Protection Anti-Ban Discord

- **Intégrité Cloudflare Turnstile préservée :** Discord utilise Turnstile pour sa détection de bots et ses contrôles de sécurité. Les altérations sauvages du Canvas HTML5 (`getImageData`), du WebGL ou d'AudioBuffer sont supprimées car elles provoquaient un score de bot immédiat de 1.0 chez Cloudflare, verrouillant les comptes. Deadcord garantit une exécution propre et non-altérée des contrôles d'intégrité.
- **Suppression des tentatives de contournement Nitro :** Aucune altération des autorisations serveur Discord (`canStreamQuality`). Les requêtes demandant des flux Nitro sans abonnement déclenchent les systèmes de détection d'abus de Discord. Deadcord optimise la fluidité WebRTC (PipeWire 60 FPS) localement sans jamais usurper de droits payants.
- **Circuits Tor stables (Anti-IP Jumping) :** La séparation des circuits par adresse (`IsolateDestAddr`) provoquait des requêtes simultanées depuis des pays différents pour l'API REST, le CDN et le Gateway WebSocket, signalant une prise de contrôle de compte suspecte. Deadcord utilise une isolation unifiée par session avec circuits stables (`KeepAliveIsolateSOCKSAuth`), évitant les demandes incessantes de vérification par SMS.
- **Suppression transparente de la télémétrie :** Les requêtes d'analyse (`/science`, `/track`, `/metrics`) sont redirigées vers une réponse 200 synthétique locale au lieu d'être brutalement avortées avec `ERR_BLOCKED_BY_CLIENT`, ce qui évite les erreurs JavaScript internes dans le client Discord.

### 2. Protection Anti-Ban & Conformité GitHub

- **Élimination des faux-positifs de grabbers / stealer malware :** Les scanners d'abus automatisés de GitHub analysent les dépôts à la recherche de signatures de voleurs de tokens (fichiers cherchant `cookies`, `login data`, `~/.config/discord`). Deadcord implémente désormais un confinement strict et générique des chemins (interdiction de tous les dossiers cachés et systèmes, liste blanche des extensions médias/documents déclarées), sans aucun mot-clé sensible dans le code source.
- **Conformité stricte au DMCA (Section 1201) :** Deadcord n'intègre aucun mécanisme de contournement des restrictions commerciales, paywalls ou fonctionnalités payantes de Discord.
- **Mentions légales & transparence :** Disclaimer explicite attestant de l'indépendance du projet vis-à-vis de Discord Inc.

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

### 6. Capture d'Écran Haute Fluidité (Wayland / PipeWire)

- Intégration native WebRTC PipeWire pour Wayland (Hyprland, Sway, GNOME, KDE).
- Paramétrage de la fréquence (30 ou 60 FPS) et de la résolution (720p, 1080p, 1440p, Source).

### 7. Pack Extensions Axé Confidentialité (Vencord)

Vencord est **intégré nativement** dans Deadcord (dossier `vencord/` pré-configuré). Les extensions sont activées par défaut via l'installateur.

**Pour accéder aux paramètres Vencord natifs (comme sur le client Discord officiel) :**
1. Ouvrez les **Paramètres de Discord** (roue dentée en bas à gauche de l'interface Discord)
2. Cherchez l'onglet **Vencord** dans la barre latérale des paramètres
3. Vous y trouverez tous les boutons et toggle Vencord natifs : NoTrack, ClearURLs, Translate, VoiceMessages, VolumeBooster, BetterFolders, TypingTweaks, ImageZoom, FixImagesQuality, etc.
4. Un onglet **"Deadcord"** supplémentaire est ajouté dans les paramètres Vencord pour configurer Tor, E2EE, les profils, etc.

Les extensions sont activées par défaut via l'installateur :
- **NoTrack :** Désactivation de la télémétrie interne.
- **ClearURLs :** Nettoyage des balises de pistage dans les URL.
- **Translate :** Traduction instantanée des messages.
- **VoiceMessages :** Envoi et écoute de messages vocaux sur Desktop.
- **FixImagesQuality :** Affichage pleine qualité des images.
- Et 18 autres extensions (BadgeAPI, CommandsAPI, UserSettingsAPI, etc.)

> Vencord est vérifié présent au démarrage. Les boutons et menu Vencord natifs s'affichent dans les paramètres Discord (onglet Vencord), exactement comme sur le client Discord officiel avec Vencord installé.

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

## Interface & Paramètres Deadcord

Deadcord ne modifie pas l'interface visuelle de Discord (pas de bouton Deadcord injecté dans l'UI). Les paramètres se gèrent via l'API interne exposée sous `window.DeadcordNative` et les raccourcis clavier.

### Actions disponibles via l'API DeadcordNative

| Action | Description |
| :--- | :--- |
| `getConfig()` | Récupère la configuration actuelle (Tor, E2EE, Stream, etc.) |
| `saveConfig(cfg)` | Sauvegarde la configuration (clé E2EE, FPS, résolution, identité client...) |
| `setE2EEKey(key)` | Définit la clé de chiffrement E2EE v2 |
| `encryptE2EEMessage(text)` | Chiffre un message avec `!e ` |
| `decryptE2EEMessage(cipher)` | Déchiffre un message `[DEAD-E2EE2:...]` |
| `applyVencordPreset(enabled)` | Active/désactive le pack d'extensions Vencord |
| `getVencordPresetStatus()` | Retourne si Vencord est actif |
| `renewTorCircuit()` | Force un nouveau circuit Tor (NEWNYM) |
| `clearClipboard()` | Efface le presse-papiers |
| `triggerPanic()` | Panic Button (purge totale + fermeture) |
| `checkForUpdates()` | Vérifie une nouvelle version sur GitHub |
| `downloadUpdate(url)` | Télécharge une mise à jour |
| `updateVencord()` | Met à jour les extensions Vencord |
| `switchProfile(profileId)` | Change de profil (p1, p2, p3, incognito) |
| `getActiveProfile()` | Retourne le profil actuel |
| `getPrivacyStats()` | Statistiques de confidentialité (EXIF nettoyés, statut Tor...) |
| `purgeSession()` | Purge la session active |
| `reload()` / `relaunch()` | Recharge ou redémarre l'application |
| `minimize()` / `maximize()` / `close()` | Contrôle de la fenêtre |

### Où trouver les boutons Vencord natifs ?

Vencord est **intégré nativement** dans Deadcord. Pour accéder à tous les boutons et toggle Vencord (comme sur le client Discord officiel) :

1. Ouvrez les **Paramètres de Discord** (roue dentée ⚙️ en bas à gauche de l'interface)
2. Cherchez l'onglet **Vencord** dans la barre latérale des paramètres
3. Vous y trouverez tous les boutons Vencord : **NoTrack, ClearURLs, Translate, VoiceMessages, VolumeBooster, BetterFolders, TypingTweaks, ImageZoom, FixImagesQuality**, etc.
4. Un onglet **"Deadcord"** supplémentaire est ajouté dans les paramètres Vencord pour configurer Tor, E2EE, les profils, etc.

> Les extensions Vencord sont activées par défaut via l'installateur. Si l'onglet Vencord n'apparaît pas, rechargez Discord (Ctrl+R).

---

## Mise à Jour Automatique

Deadcord intègre un **système de mise à jour automatique** basé sur les releases GitHub :

### Comment ça marche

1. Le client interroge l'API GitHub `releases/latest` du dépôt `deadcow-ghw/Deadcord`
2. Il compare le numéro de version avec la version installée (`CURRENT_VERSION`)
3. Si une version plus récente est disponible, elle s'affiche dans **Paramètres > Deadcord > Mise à jour Deadcord & Vencord**

### Vérifier une mise à jour (utilisateur)

1. Ouvrez **Paramètres > Deadcord > Mise à jour Deadcord & Vencord**
2. Cliquez sur **Vérifier les mises à jour**
3. Si une nouvelle version est disponible, le client affiche `Nouvelle version disponible : vX.Y.Z`
4. Cliquez sur **Télécharger vX.Y.Z** pour ouvrir la page GitHub Releases et télécharger l'artefact de votre plateforme (`.AppImage`, `.tar.gz`, `.zip` ou `.apk`)

### Publier une nouvelle version (mainteneur)

Pour proposer une mise à jour à tous les utilisateurs, publiez une release sur GitHub :

1. **Créez un tag** et poussez-le :
   ```bash
   git tag v1.5.1
   git push origin v1.5.1
   ```

2. **Ou créez une release directement sur GitHub** :
   - Allez sur [github.com/deadcow-ghw/Deadcord/releases](https://github.com/deadcow-ghw/Deadcord/releases)
   - Cliquez sur **Draft a new release**
   - Choisissez un tag (ex: `v1.5.1`)
   - Rédigez les notes de version
   - Cliquez sur **Publish release**

3. **Les utilisateurs sont notifiés** : au prochain lancement de Deadcord, le vérificateur de mise à jour détecte la nouvelle release et la propose dans les paramètres.

> La mise à jour est **à la demande** (vérification manuelle dans les paramètres), pas forcée au démarrage. Aucun téléchargement automatique n'est effectué sans consentement utilisateur.

---

## Installation & Démarrage Rapide

### Linux (Arch, Omarchy, Debian, Fedora, Ubuntu)

#### Option A : AppImage (recommandé, pas d'installation)

1. Téléchargez `Deadcord-1.5.0.AppImage` depuis les [releases GitHub](https://github.com/deadcow-ghw/Deadcord/releases/latest)
2. Rendez-le exécutable :
   ```bash
   chmod +x Deadcord-1.5.0.AppImage
   ./Deadcord-1.5.0.AppImage
   ```

#### Option B : Installation classique avec install.sh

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
- Tor (binaire ou paquet système) avec routage fail-closed
- Les paramètres de confidentialité Vencord pré-activés

### Windows

1. Téléchargez `Deadcord-Windows-x64.zip` depuis les [releases GitHub](https://github.com/deadcow-ghw/Deadcord/releases/latest)
2. Décompressez le ZIP dans un dossier (ex: `C:\Deadcord`)
3. Faites un clic droit sur `install.ps1` → "Exécuter avec PowerShell"
   (ou ouvrez PowerShell dans ce dossier et tapez : `.\install.ps1`)
4. Le script installe automatiquement :
   - Le binaire Tor officiel (routage onion, fail-closed)
   - Le raccourci Bureau Deadcord
   - Le pack d'extensions Vencord (confidentialité)
5. Lancez Deadcord via le raccourci Bureau ou `deadcord.bat`

> Sur Windows, Tor est installé automatiquement par `install.ps1` (binaire expert bundle). Orbot n'est utile que sur Android.

### Android

> [!IMPORTANT]
> **Orbot est obligatoire pour utiliser l'APK Deadcord sur Android.**  
> Deadcord route tout son trafic Discord via **Tor** (mode Fail-Closed : sans Tor, aucune requête ne sort). Vous devez donc installer **Orbot** avant de lancer l'application.

1. Téléchargez le fichier `Deadcord-Android.apk` depuis le dossier `dist/` ou les [releases GitHub](https://github.com/deadcow-ghw/Deadcord/releases/latest).
2. Sur votre téléphone, activez l'installation d'applications provenant de sources inconnues (Paramètres > Sécurité > Sources inconnues).
3. Ouvrez le fichier APK et installez-le.
4. Installez **Orbot** (Tor pour Android) :
   - 📦 **[F-Droid](https://f-droid.org/packages/org.torproject.android/)** (recommandé, logiciel libre)
   - 🛒 **[Google Play](https://play.google.com/store/apps/details?id=org.torproject.android)**
5. Lancez Orbot et appuyez sur le gros bouton pour démarrer Tor.
6. Choisissez le mode **VPN** (recommandé) pour que tout le trafic de Deadcord passe par Tor.
7. Attendez que Orbot indique que Tor est connecté.
8. Ouvrez l'application **Deadcord** : le badge en haut affiche `TOR ACTIF [9050]` et votre navigation Discord est 100% chiffrée par Tor, avec le nettoyeur d'EXIF mobile intégré.

---

## Guide de Compilation & Packaging

### 1. Compilation & Archive Linux (.tar.gz, .AppImage)

#### Prérequis :
- **Node.js** (via mise ou nvm)
- **Electron 43** (`electron43` disponible sur le système)

#### Compilation directe en ligne de commande :

```bash
cd Deadcord
npm install
npm run dist:linux
```

Les artefacts générés sont disponibles dans `dist/` :
- `Deadcord-1.5.0.AppImage` — fichier unique exécutable Linux
- `deadcord-1.5.0.tar.gz` — archive redistribuable

Ou utiliser le script bash rapide :
```bash
bash scripts/package-linux.sh
```

### 2. Packaging Windows (.zip, .exe/NSIS)

#### Prérequis :
- **Windows** avec **wine + nsis** (pour compiler le .exe depuis Linux)
- Ou compilez directement depuis une machine Windows

#### Compilation :

```bash
npm run dist:win
```

Les artefacts générés sont disponibles dans `dist/` :
- `Deadcord-Windows-x64.zip` — contient `deadcord.bat` + `install.ps1` (setup auto Tor)
- `Deadcord-Windows-x64.exe` / `.nsis` — installeur Windows complet (si wine+nsis disponibles)

Ou utiliser le script bash rapide :
```bash
bash scripts/package-windows.sh
```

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

---

## Licence

Ce projet est publié sous licence libre **GPL-3.0**. Vous êtes libre de l'étudier, de le modifier et de le redistribuer dans le respect des libertés open-source.
