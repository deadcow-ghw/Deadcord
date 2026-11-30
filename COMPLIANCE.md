# Conformité & sécurité des releases

Ce document résume les règles à respecter avant de publier Deadcord (Linux, Windows, Android)
ou de l'utiliser avec un compte Discord. Il ne s'agit pas d'une garantie : aucun client tiers
ne peut garantir l'absence de sanction.

## 1. Règles Discord (compte)

- **N'activez pas** de plugin qui contourne une fonction payante ou une restriction serveur.
  Dans le profil Vencord local, `FakeNitro` et `ShowHiddenChannels` sont à désactiver :
  ce sont les causes les plus fréquentes de suspension.
- Ne rejoignez pas/ne quittez pas massivement de serveurs, n'envoyez pas de messages
  automatisés et ne créez pas plusieurs comptes pour contourner une limitation.
- Le passage par Tor peut déclencher des vérifications supplémentaires de la part de Discord.
  C'est un comportement normal d'un réseau anonymisant, pas un bug de l'application.
- Pour que Spotify, les jeux et les RPC (VS Code, Minecraft...) soient visibles, gardez
  l'identité client sur **`discord-linux` / `discord-windows`** (valeur par défaut). Le mode
  `web-chrome` est volontairement plus discret mais désactive ces fonctionnalités.

## 2. Règles GitHub (dépôt & releases)

- Ne versionnez **jamais** : token GitHub (`ghp_`, `github_pat_`), cookie de session,
  jeton Discord, clé privée, fichier `.env`, `node_modules/`, ni données de profil
  (`vencordData/`, `tor_runtime/`, `config.json`). Tous ces chemins sont déjà dans `.gitignore`.
- N'utilisez pas plusieurs comptes GitHub pour contourner une suspension de dépôt :
  cela aggrave la situation. En cas de faux positif, utilisez le formulaire d'appel officiel.
- Activez la protection des secrets et la vérification des signatures sur les releases.
- Les archives `dist/` doivent être générées uniquement depuis les scripts du `package.json`
  (`npm run package:linux`, `npm run package:windows`) et l'APK depuis `./gradlew assembleRelease`.

## 3. Composants tiers et licences

| Composant | Origine | Licence | Présent dans le dépôt |
| :--- | :--- | :--- | :--- |
| Vencord (`vencord/`) | Vendicated/Vencord | GPL-3.0 | Oui, avec `*.LEGAL.txt` |
| Electron | electron/electron | MIT | Non (dépendance système) |
| Tor | torproject.org | BSD-3-Clause | Non (téléchargé à l'installation) |
| AndroidX WebKit / Orbot | Google / Tor Project | Apache-2.0 / BSD | Non (SDK / application externe) |

Ne redistribuez pas le binaire Tor dans le dépôt : `install.sh` et `install.ps1` le
récupèrent depuis l'archive officielle et `bin/tor` est ignoré par Git.

## 4. Checklist avant upload

```bash
# 1. Aucun secret dans l'arbre git
git grep -nEi 'ghp_|github_pat_|discord.*token|authorization:|password|BEGIN (RSA|OPENSSH|EC) PRIVATE KEY' -- . ':!vencord/*.map' || true

# 2. Aucun artefact sensible
find . -maxdepth 3 \( -name '.env' -o -name '*.pem' -o -name 'config.json' \) -print

# 3. Construire les paquets propres
npm run package:linux
npm run package:windows
cd android && ./gradlew assembleRelease

# 4. Vérifier les noms de fichiers attendus
ls -lh dist/
```

Attendu dans `dist/` : `Deadcord-Linux-x64.tar.gz`, `Deadcord-Windows-x64.zip`,
`Deadcord-Android.apk`. Les anciennes archives versionnées (`*-v1.3.0.*`) sont obsolètes.

## 5. Ce que fait réellement Deadcord

- Routage Tor avec kill-switch : aucun trafic si Tor n'a pas terminé son bootstrap.
- Nettoyage EXIF en mémoire, blocage des trackers et des requêtes HTTP en clair.
- Isolation des profils par partitions Electron séparées.
- E2EE local `!e` avec AES-GCM 256 (le serveur ne voit que le chiffré).
- Rich Presence locale via un socket IPC `discord-ipc-*`.

Deadcord **ne** modifie **pas** les serveurs Discord, **ne** fournit **pas** de Nitro,
**ne** contourne **pas** les paywalls et **ne** récupère **aucune** session ou cookie.
