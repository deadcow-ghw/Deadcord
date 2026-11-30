# Politique de sécurité - Deadcord

## Versions supportées

| Version | Supportée | Détails |
|---------|-----------|---------|
| 1.4.0   | ✅ Oui    | Dernière version stable (sandbox, durcissement E2EE, anti-XSS) |
| 1.3.0   | ⚠️ Partiel| Correctifs de sécurité limités, migration vers 1.4.0 recommandée |
| < 1.3.0 | ❌ Non    | Plus de correctifs de sécurité |

## Signaler une vulnérabilité

Merci de nous contacter via les [issues GitHub](https://github.com/deadcow-ghw/Deadcord/issues) en utilisant le modèle "Rapport de sécurité". Ne publiez pas de détails de vulnérabilité publiquement avant qu'un correctif ne soit publié.

## Durcissements appliqués (v1.4.0)

- **Sandbox renderer** : `sandbox: true` dans les webPreferences Electron pour isoler le processus de rendu du système hôte.
- **Clé E2EE non exposée** : `getE2EEKey()` a été retiré de `contextBridge.exposeInMainWorld`. `deadcord:get-config` ne retourne plus la clé E2EE en clair (remplacée par `hasE2EEKey` booléen). Aucun script de la page Discord ne peut lire la clé de chiffrement.
- **Origine des appels IPC restreinte** : `about:blank` n'est plus acceptée comme expéditeur IPC ; seules les origines Discord de confiance sont autorisées.
- **Écriture de config robuste** : `saveConfig` retourne la config en mémoire en cas d'échec d'écriture sur disque (pas de rechargement silencieux qui masquerait l'erreur).
- **Changement de profil sans race condition** : `switchProfile` attend la fermeture effective de l'ancienne fenêtre avant d'en créer une nouvelle.
- **Certificats TLS stricts** : rejet de tout certificat invalide (`certificate-error` → `callback(false)`).
- **WebViews bloquées** : `will-attach-webview` systématiquement prévenu.
- **Remote module désactivé** : `enableRemoteModule: false`.
- **Node integration désactivée** : `nodeIntegration: false`, `contextIsolation: true`, `nodeIntegrationInWorker: false`, `webviewTag: false`.
- **Nettoyage EXIF** : suppression des métadonnées GPS/EXIF/XMP des images avant envoi.
- **Quarantaine téléchargements** : fichiers exécutables dirigés vers `~/Downloads/Deadcord_Quarantine/` sans droits d'exécution (`chmod 600`).
- **Routage Tor fail-closed** : kill-switch coupe tout trafic si Tor est indisponible.
- **WebRTC forcé en relay** sous Tor pour éviter les fuites IP.
- **Permissions liste blanche** : seules les permissions média/notifications/presse-papiers sont acceptées sur les origines Discord.

## Modèle de confiance

Deadcord est un client tiers open-source non affilié à Discord Inc. Il s'exécute côté client uniquement et ne contourne aucun système d'authentification, paywall ou restriction serveur de Discord. L'utilisation de Tor peut déclencher des vérifications supplémentaires de la part de Discord (comportement normal d'un réseau anonymisant).

## Binaires tiers

- **Tor** : téléchargé depuis l'archive officielle du Tor Project lors de l'installation (`install.sh` / `install.ps1`). Jamais versionné dans le dépôt Git.
- **Vencord** : sous licence GPL-3.0, inclus dans `vencord/` avec ses fichiers `*.LEGAL.txt`.
- **Electron** : dépendance système, non incluse dans le dépôt.
