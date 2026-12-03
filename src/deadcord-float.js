(function injectDeadcordFloatingButton() {
    if (document.getElementById("deadcord-floating-btn")) return;

    // ============================================================
    // MÉTHODES D'ACTIVATION VENCORD (fallback en cascade avec retry)
    // ============================================================
    async function waitForVencord(maxAttempts = 20, delayMs = 500) {
        for (let i = 0; i < maxAttempts; i++) {
            // Vérifier si l'une des API Vencord est disponible
            if (window.DeadcordNative?.applyVencordPreset) return "deadcordNative";
            if (window.VencordNative?.settings?.set) return "vencordNative";
            if (window.Vencord?.Plugins?.plugins?.Settings) return "vencordWebpack";
            await new Promise(r => setTimeout(r, delayMs));
        }
        return null;
    }

    async function activateVencord() {
        const method = await waitForVencord();
        if (!method) return { ok: false, error: "Vencord non détecté après 10s. Rechargez Discord (Ctrl+R)." };

        // Méthode 1 : DeadcordNative (IPC vers le processus main)
        if (method === "deadcordNative" && window.DeadcordNative?.applyVencordPreset) {
            try {
                const ok = await window.DeadcordNative.applyVencordPreset(true);
                if (ok) return { ok: true, method: "DeadcordNative" };
            } catch (_) {}
        }

        // Méthode 2 : VencordNative (API directe de Vencord)
        if (method === "vencordNative" && window.VencordNative?.settings?.set) {
            try {
                await window.VencordNative.settings.set("plugins", {
                    NoTrack: { enabled: true },
                    ClearURLs: { enabled: true },
                    Translate: { enabled: true },
                    VoiceMessages: { enabled: true },
                    VolumeBooster: { enabled: true },
                    BetterFolders: { enabled: true },
                    TypingTweaks: { enabled: true },
                    ImageZoom: { enabled: true },
                    FixImagesQuality: { enabled: true },
                    FixSpotifyEmbeds: { enabled: true },
                    FixYoutubeEmbeds: { enabled: true },
                    OpenInApp: { enabled: true },
                    WebKeybinds: { enabled: true },
                    WebScreenShareFixes: { enabled: true },
                    BadgeAPI: { enabled: true },
                    CommandsAPI: { enabled: true },
                    MessageAccessoriesAPI: { enabled: true },
                    UserSettingsAPI: { enabled: true },
                    CrashHandler: { enabled: true }
                });
                return { ok: true, method: "VencordNative" };
            } catch (_) {}
        }

        // Méthode 3 : Vencord.Webpack (accès direct aux plugins)
        if (method === "vencordWebpack" && window.Vencord?.Plugins?.plugins?.Settings) {
            try {
                const Settings = window.Vencord.Plugins.plugins.Settings;
                if (!Settings.customEntries) Settings.customEntries = [];
                const recommended = [
                    "NoTrack", "ClearURLs", "Translate", "VoiceMessages",
                    "VolumeBooster", "BetterFolders", "TypingTweaks", "ImageZoom",
                    "FixImagesQuality", "FixSpotifyEmbeds", "FixYoutubeEmbeds",
                    "OpenInApp", "WebKeybinds", "WebScreenShareFixes",
                    "BadgeAPI", "CommandsAPI", "MessageAccessoriesAPI",
                    "UserSettingsAPI", "CrashHandler"
                ];
                for (const p of recommended) {
                    const prev = Settings.plugins?.[p] || {};
                    Settings.plugins[p] = { ...prev, enabled: true };
                }
                if (Settings.saveSettings) await Settings.saveSettings();
                return { ok: true, method: "Vencord.Webpack" };
            } catch (_) {}
        }

        return { ok: false, error: "Aucune méthode Vencord n'a fonctionné" };
    }

    async function getVencordStatus() {
        if (window.DeadcordNative?.getVencordPresetStatus) {
            try { return await window.DeadcordNative.getVencordPresetStatus(); } catch (_) {}
        }
        if (window.VencordNative?.settings?.get) {
            try {
                const s = await window.VencordNative.settings.get();
                return Boolean(s?.plugins?.NoTrack?.enabled);
            } catch (_) {}
        }
        return null;
    }

    // ============================================================
    // CRÉATION DU BOUTON
    // ============================================================
    function createButton() {
        if (document.getElementById("deadcord-floating-btn")) return;

        // --- Bouton flottant (plus beau, avec badge de statut) ---
        const btn = document.createElement("button");
        btn.id = "deadcord-floating-btn";
        btn.title = "Paramètres Deadcord";
        btn.innerHTML = `
            <div style="display:flex;align-items:center;justify-content:center;gap:4px;">
                <span style="font-size:16px;">⚡</span>
                <span id="deadcord-btn-badge" style="font-size:10px;font-weight:800;color:#fff;background:rgba(0,0,0,0.3);padding:1px 5px;border-radius:8px;">DC</span>
            </div>
        `;
        btn.style.cssText = "position:fixed;bottom:26px;right:26px;z-index:2147483647;background:linear-gradient(135deg,#5865F2 0%,#4752C4 100%);color:#fff;border:none;border-radius:50px;width:52px;height:52px;font-size:14px;font-weight:700;cursor:pointer;box-shadow:0 8px 24px rgba(88,101,242,0.55);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,0.18);display:flex;align-items:center;justify-content:center;transition:all .2s ease;";
        btn.onmouseenter = () => {
            btn.style.transform = "scale(1.12) rotate(-3deg)";
            btn.style.boxShadow = "0 12px 28px rgba(88,101,242,0.65)";
            btn.style.borderColor = "rgba(255,255,255,0.3)";
        };
        btn.onmouseleave = () => {
            btn.style.transform = "scale(1) rotate(0deg)";
            btn.style.boxShadow = "0 8px 24px rgba(88,101,242,0.55)";
            btn.style.borderColor = "rgba(255,255,255,0.18)";
        };
        btn.onmousedown = () => { btn.style.transform = "scale(0.95) rotate(-3deg);"; };
        btn.onmouseup = () => { btn.style.transform = "scale(1.12) rotate(-3deg);"; };

        // --- Panneau de paramètres ---
        const panel = document.createElement("div");
        panel.id = "deadcord-settings-panel";
        panel.style.cssText = "position:fixed;bottom:96px;right:26px;z-index:2147483646;width:350px;background:rgba(24,25,28,0.95);border:1px solid rgba(255,255,255,0.12);border-radius:14px;box-shadow:0 16px 48px rgba(0,0,0,0.7);color:#dbdee1;font-family:var(--font-primary,sans-serif);padding:18px;display:none;flex-direction:column;gap:14px;backdrop-filter:blur(16px);";

        // Titre
        const title = document.createElement("div");
        title.style.cssText = "font-size:17px;font-weight:700;color:#f2f3f5;margin:0;display:flex;align-items:center;gap:8px;letter-spacing:-0.5px;";
        title.innerHTML = "⚡ <strong style='color:#5865F2'>Deadcord</strong> <span style='font-size:12px;font-weight:500;color:#949ba4;'>v1.5.9</span>";
        panel.appendChild(title);

        // Ligne séparatrice
        const sep = document.createElement("div");
        sep.style.cssText = "height:1px;background:rgba(255,255,255,0.08);margin:4px 0;";
        panel.appendChild(sep);

        // Badge Tor
        const torBadge = document.createElement("div");
        torBadge.id = "deadcord-tor-badge";
        torBadge.style.cssText = "font-size:11.5px;padding:5px 12px;border-radius:10px;background:rgba(237,66,69,0.18);color:#f23f43;border:1px solid rgba(237,66,69,0.35);font-weight:700;text-align:center;";
        torBadge.textContent = "● Tor : vérification…";
        panel.appendChild(torBadge);

        // Badge Vencord
        const vencordBadge = document.createElement("div");
        vencordBadge.id = "deadcord-vencord-badge";
        vencordBadge.style.cssText = "font-size:11.5px;padding:5px 12px;border-radius:10px;background:rgba(88,101,242,0.18);color:#5865F2;border:1px solid rgba(88,101,242,0.35);font-weight:700;text-align:center;";
        vencordBadge.textContent = "● Vencord : chargement…";
        panel.appendChild(vencordBadge);

        // Section E2EE
        const e2eeSection = document.createElement("div");
        e2eeSection.style.cssText = "display:flex;flex-direction:column;gap:8px;";
        e2eeSection.innerHTML = `
            <div style="display:flex;align-items:center;justify-content:space-between;">
                <div style="font-size:13px;font-weight:600;color:#f2f3f5;">Chiffrement E2EE (DMs)</div>
                <span id="deadcord-e2ee-status" style="font-size:10px;color:#949ba4;">—</span>
            </div>
            <div style="display:flex;gap:8px;">
                <input type="password" id="deadcord-e2ee-key" placeholder="Clé secrète…" style="flex:1;padding:9px 12px;background:rgba(30,31,34,0.8);border:1px solid rgba(255,255,255,0.1);border-radius:8px;color:#dbdee1;font-size:12px;outline:none;transition:border .2s;">
                <button id="deadcord-save-e2ee" style="padding:9px 16px;background:#5865F2;color:#fff;border:none;border-radius:8px;font-weight:700;cursor:pointer;transition:background .2s;">Enregistrer</button>
            </div>
            <div style="font-size:11px;color:#949ba4;">Commencez vos messages par <code style="color:#5865F2;">!e </code> pour les chiffrer</div>
        `;
        panel.appendChild(e2eeSection);

        // Actions
        const actions = document.createElement("div");
        actions.style.cssText = "display:flex;flex-direction:column;gap:10px;";
        actions.innerHTML = `
            <button id="deadcord-toggle-vencord" style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:rgba(88,101,242,0.12);color:#5865F2;border:1px solid rgba(88,101,242,0.3);border-radius:8px;font-weight:700;cursor:pointer;text-align:left;transition:all .2s;">
                <span>Vencord : Activer le pack recommandé</span>
                <span id="deadcord-vencord-icon" style="font-size:10px;">▶</span>
            </button>
            <button id="deadcord-renew-tor" style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:rgba(88,101,242,0.12);color:#5865F2;border:1px solid rgba(88,101,242,0.3);border-radius:8px;font-weight:700;cursor:pointer;text-align:left;transition:all .2s;">
                <span>Renouveler le circuit Tor</span>
                <span id="deadcord-tor-icon" style="font-size:10px;">🔄</span>
            </button>
            <button id="deadcord-check-update" style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:rgba(88,101,242,0.12);color:#5865F2;border:1px solid rgba(88,101,242,0.3);border-radius:8px;font-weight:700;cursor:pointer;text-align:left;transition:all .2s;">
                <span>Vérifier les mises à jour</span>
                <span id="deadcord-update-icon" style="font-size:10px;">🔍</span>
            </button>
            <button id="deadcord-panic" style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:rgba(242,63,67,0.12);color:#f23f43;border:1px solid rgba(242,63,67,0.3);border-radius:8px;font-weight:700;cursor:pointer;text-align:left;transition:all .2s;">
                <span>Panic Button (Ctrl+Shift+X)</span>
                <span style="font-size:10px;">🚨</span>
            </button>
        `;
        panel.appendChild(actions);

        // Statut
        const status = document.createElement("div");
        status.id = "deadcord-status";
        status.style.cssText = "font-size:11px;color:#949ba4;margin-top:4px;min-height:20px;text-align:center;";
        panel.appendChild(status);

        document.body.appendChild(panel);
        document.body.appendChild(btn);

        // ============================================================
        // ÉVÉNEMENTS
        // ============================================================
        let panelOpen = false;
        btn.onclick = () => {
            panelOpen = !panelOpen;
            panel.style.display = panelOpen ? "flex" : "none";
            if (panelOpen) updateStatus();
        };
        document.addEventListener("click", (e) => {
            if (panelOpen && !btn.contains(e.target) && !panel.contains(e.target)) {
                panelOpen = false;
                panel.style.display = "none";
            }
        });

        async function updateStatus() {
            try {
                if (window.DeadcordNative?.getPrivacyStats) {
                    const stats = await window.DeadcordNative.getPrivacyStats();
                    torBadge.textContent = stats.torReady ? "● Tor : ACTIF [9052]" : "● Tor : INACTIF";
                    torBadge.style.background = stats.torReady ? "rgba(35,165,90,0.18)" : "rgba(237,66,69,0.18)";
                    torBadge.style.color = stats.torReady ? "#23a55a" : "#f23f43";
                    torBadge.style.borderColor = stats.torReady ? "rgba(35,165,90,0.35)" : "rgba(237,66,69,0.35)";
                }
                const vencordActive = await getVencordStatus();
                vencordBadge.textContent = vencordActive === true ? "● Vencord : ACTIF" : vencordActive === false ? "● Vencord : INACTIF" : "● Vencord : ?";
                vencordBadge.style.background = vencordActive === true ? "rgba(35,165,90,0.18)" : "rgba(237,66,69,0.18)";
                vencordBadge.style.color = vencordActive === true ? "#23a55a" : "#f23f43";
                vencordBadge.style.borderColor = vencordActive === true ? "rgba(35,165,90,0.35)" : "rgba(237,66,69,0.35)";

                const btnText = document.querySelector("#deadcord-toggle-vencord span:first-child");
                const btnIcon = document.getElementById("deadcord-vencord-icon");
                if (vencordActive === true) {
                    btnText.textContent = "Vencord : Pack activé ✓";
                    btnText.style.color = "#23a55a";
                    btnIcon.textContent = "✓";
                    btn.style.background = "linear-gradient(135deg,#23a55A 0%,#1d8a4a 100%)";
                } else {
                    btnText.textContent = "Vencord : Activer le pack recommandé";
                    btnText.style.color = "#5865F2";
                    btnIcon.textContent = "▶";
                    btn.style.background = "linear-gradient(135deg,#5865F2 0%,#4752C4 100%)";
                }
            } catch (_) {}
        }

        function showStatus(msg, type) {
            status.textContent = msg;
            status.style.color = type === "success" ? "#23a55a" : type === "error" ? "#f23f43" : type === "warning" ? "#faa81a" : type === "info" ? "#5865F2" : "#949ba4";
        }

        document.getElementById("deadcord-save-e2ee").onclick = async () => {
            const input = document.getElementById("deadcord-e2ee-key");
            const key = input.value.trim();
            if (!key) { showStatus("Veuillez entrer une clé", "warning"); return; }
            try {
                if (window.DeadcordNative?.setE2EEKey) {
                    await window.DeadcordNative.setE2EEKey(key);
                    showStatus("Clé E2EE enregistrée ✓", "success");
                    input.value = "";
                    setTimeout(() => showStatus("", "none"), 3000);
                } else {
                    showStatus("API E2EE indisponible", "error");
                }
            } catch (e) { showStatus("Erreur : " + e.message, "error"); }
        };

        document.getElementById("deadcord-toggle-vencord").onclick = async () => {
            const btnText = document.querySelector("#deadcord-toggle-vencord span:first-child");
            const btnIcon = document.getElementById("deadcord-vencord-icon");
            btnText.textContent = "Activation en cours…";
            btnIcon.textContent = "⟳";
            btnText.style.color = "#949ba4";
            try {
                const result = await activateVencord();
                if (result.ok) {
                    showStatus("Vencord activé ✓ (" + result.method + ")", "success");
                    btnText.textContent = "Vencord : Pack activé ✓";
                    btnText.style.color = "#23a55a";
                    btnIcon.textContent = "✓";
                    btn.style.background = "linear-gradient(135deg,#23a55A 0%,#1d8a4a 100%)";
                    updateStatus();
                } else {
                    showStatus(result.error || "Impossible d'activer Vencord", "error");
                    btnText.textContent = "Vencord : Activer le pack recommandé";
                    btnText.style.color = "#5865F2";
                    btnIcon.textContent = "▶";
                }
            } catch (_) {
                showStatus("Erreur lors de l'activation Vencord", "error");
                btnText.textContent = "Vencord : Activer le pack recommandé";
                btnText.style.color = "#5865F2";
                btnIcon.textContent = "▶";
            }
        };

        document.getElementById("deadcord-renew-tor").onclick = async () => {
            const btnText = document.querySelector("#deadcord-renew-tor span:first-child");
            const btnIcon = document.getElementById("deadcord-tor-icon");
            btnText.textContent = "Renouvellement…";
            btnIcon.textContent = "⟳";
            try {
                if (window.DeadcordNative?.renewTorCircuit) {
                    const ok = await window.DeadcordNative.renewTorCircuit();
                    showStatus(ok ? "Circuit Tor renouvelé ✓" : "Échec Tor", ok ? "success" : "error");
                    updateStatus();
                } else {
                    showStatus("API Tor indisponible", "error");
                }
            } catch (_) { showStatus("Erreur Tor", "error"); }
            btnText.textContent = "Renouveler le circuit Tor";
            btnIcon.textContent = "🔄";
        };

        document.getElementById("deadcord-check-update").onclick = async () => {
            const btnText = document.querySelector("#deadcord-check-update span:first-child");
            const btnIcon = document.getElementById("deadcord-update-icon");
            btnText.textContent = "Vérification…";
            btnIcon.textContent = "⟳";
            try {
                if (window.DeadcordNative?.checkForUpdates) {
                    const res = await window.DeadcordNative.checkForUpdates();
                    showStatus(res?.available ? "Mise à jour v" + res.latest + " disponible" : "À jour", res?.available ? "success" : "info");
                } else {
                    showStatus("API mise à jour indisponible", "error");
                }
            } catch (_) { showStatus("Erreur vérification", "error"); }
            btnText.textContent = "Vérifier les mises à jour";
            btnIcon.textContent = "🔍";
        };

        document.getElementById("deadcord-panic").onclick = () => {
            if (confirm("PANIC BUTTON\nPurger toute la mémoire et fermer Deadcord ?")) {
                window.DeadcordNative?.triggerPanic?.();
            }
        };

        setInterval(updateStatus, 5000);
    }

    // Attendre le DOM et réinjecter si Discord supprime le bouton (SPA)
    function waitAndInject() {
        if (document.body) {
            createButton();
            setInterval(() => {
                if (!document.getElementById("deadcord-floating-btn")) {
                    createButton();
                }
            }, 2000);
        } else {
            setTimeout(waitAndInject, 200);
        }
    }
    waitAndInject();
})();
