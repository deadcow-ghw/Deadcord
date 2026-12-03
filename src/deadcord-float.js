(function injectDeadcordFloatingButton() {
    if (document.getElementById("deadcord-floating-btn")) return;

    function createButton() {
        if (document.getElementById("deadcord-floating-btn")) return;

        // --- Bouton flottant ---
        const btn = document.createElement("button");
        btn.id = "deadcord-floating-btn";
        btn.innerHTML = "⚡ Deadcord";
        btn.title = "Paramètres Deadcord";
        btn.style.cssText = "position:fixed;bottom:24px;right:24px;z-index:2147483647;background:linear-gradient(135deg,#5865F2,#4752C4);color:#fff;border:none;border-radius:50%;width:56px;height:56px;font-size:15px;font-weight:700;cursor:pointer;box-shadow:0 6px 20px rgba(88,101,242,0.5);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,0.12);display:flex;align-items:center;justify-content:center;transition:transform .15s,box-shadow .15s;";
        btn.onmouseenter = () => { btn.style.transform = "scale(1.1)"; btn.style.boxShadow = "0 8px 24px rgba(88,101,242,0.6)"; };
        btn.onmouseleave = () => { btn.style.transform = "scale(1)"; btn.style.boxShadow = "0 6px 20px rgba(88,101,242,0.5)"; };

        // --- Panneau de paramètres ---
        const panel = document.createElement("div");
        panel.id = "deadcord-settings-panel";
        panel.style.cssText = "position:fixed;bottom:96px;right:24px;z-index:2147483646;width:340px;background:#18191c;border:1px solid rgba(255,255,255,0.1);border-radius:12px;box-shadow:0 10px 40px rgba(0,0,0,0.6);color:#dbdee1;font-family:var(--font-primary,sans-serif);padding:16px;display:none;flex-direction:column;gap:12px;backdrop-filter:blur(12px);";

        // Titre
        const title = document.createElement("div");
        title.style.cssText = "font-size:16px;font-weight:700;color:#f2f3f5;margin-bottom:4px;display:flex;align-items:center;gap:8px;";
        title.innerHTML = "⚡ <strong>Deadcord v1.5.7</strong>";
        panel.appendChild(title);

        // Badge Tor
        const torBadge = document.createElement("div");
        torBadge.id = "deadcord-tor-badge";
        torBadge.style.cssText = "font-size:12px;padding:4px 10px;border-radius:12px;background:rgba(237,66,69,0.15);color:#f23f43;border:1px solid rgba(237,66,69,0.3);font-weight:600;margin-bottom:8px;";
        torBadge.textContent = "Vérification Tor…";
        panel.appendChild(torBadge);

        // Section E2EE
        const e2eeSection = document.createElement("div");
        e2eeSection.style.cssText = "display:flex;flex-direction:column;gap:6px;";
        e2eeSection.innerHTML = `
            <div style="font-size:13px;font-weight:600;color:#f2f3f5;">Chiffrement E2EE (DMs)</div>
            <div style="display:flex;gap:6px;">
                <input type="password" id="deadcord-e2ee-key" placeholder="Clé secrète partagée…" style="flex:1;padding:6px 10px;background:#1e1f22;border:1px solid rgba(255,255,255,0.1);border-radius:6px;color:#dbdee1;font-size:12px;">
                <button id="deadcord-save-e2ee" style="padding:6px 12px;background:#5865F2;color:#fff;border:none;border-radius:6px;font-weight:600;cursor:pointer;">Enregistrer</button>
            </div>
            <div style="font-size:11px;color:#949ba4;margin-top:2px;">Commencez vos messages par !e pour les chiffrer</div>
        `;
        panel.appendChild(e2eeSection);

        // Actions
        const actions = document.createElement("div");
        actions.style.cssText = "display:flex;flex-direction:column;gap:6px;";
        actions.innerHTML = `
            <button id="deadcord-toggle-vencord" style="padding:8px;background:rgba(88,101,242,0.15);color:#5865F2;border:1px solid rgba(88,101,242,0.3);border-radius:6px;font-weight:600;cursor:pointer;text-align:left;">Vencord: Activer le pack recommandé</button>
            <button id="deadcord-renew-tor" style="padding:8px;background:rgba(88,101,242,0.15);color:#5865F2;border:1px solid rgba(88,101,242,0.3);border-radius:6px;font-weight:600;cursor:pointer;text-align:left;">Renouveler le circuit Tor</button>
            <button id="deadcord-check-update" style="padding:8px;background:rgba(88,101,242,0.15);color:#5865F2;border:1px solid rgba(88,101,242,0.3);border-radius:6px;font-weight:600;cursor:pointer;text-align:left;">Vérifier les mises à jour</button>
            <button id="deadcord-panic" style="padding:8px;background:rgba(242,63,67,0.15);color:#f23f43;border:1px solid rgba(242,63,67,0.3);border-radius:6px;font-weight:600;cursor:pointer;text-align:left;">Panic Button (Ctrl+Shift+X)</button>
        `;
        panel.appendChild(actions);

        // Statut
        const status = document.createElement("div");
        status.id = "deadcord-status";
        status.style.cssText = "font-size:11px;color:#949ba4;margin-top:6px;min-height:24px;";
        panel.appendChild(status);

        document.body.appendChild(panel);
        document.body.appendChild(btn);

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
                    torBadge.textContent = stats.torReady ? "TOR ACTIF [9052]" : "TOR INACTIF";
                    torBadge.style.background = stats.torReady ? "rgba(35,165,90,0.15)" : "rgba(237,66,69,0.15)";
                    torBadge.style.color = stats.torReady ? "#23a55a" : "#f23f43";
                    torBadge.style.borderColor = stats.torReady ? "rgba(35,165,90,0.3)" : "rgba(237,66,69,0.3)";
                }
                if (window.DeadcordNative?.getVencordPresetStatus) {
                    const vencordActive = await window.DeadcordNative.getVencordPresetStatus();
                    document.getElementById("deadcord-toggle-vencord").textContent = vencordActive
                        ? "Vencord: Pack activé ✓"
                        : "Vencord: Activer le pack recommandé";
                }
            } catch (_) {}
        }

        document.getElementById("deadcord-save-e2ee").onclick = async () => {
            const input = document.getElementById("deadcord-e2ee-key");
            const key = input.value.trim();
            if (!key) { status.textContent = "Veuillez entrer une clé"; return; }
            try {
                if (window.DeadcordNative?.setE2EEKey) {
                    await window.DeadcordNative.setE2EEKey(key);
                    status.textContent = "Clé E2EE enregistrée ✓";
                    input.value = "";
                    setTimeout(() => status.textContent = "", 3000);
                }
            } catch (e) { status.textContent = "Erreur: " + e.message; }
        };

        document.getElementById("deadcord-toggle-vencord").onclick = async () => {
            try {
                if (window.DeadcordNative?.applyVencordPreset) {
                    await window.DeadcordNative.applyVencordPreset(true);
                    status.textContent = "Vencord activé ✓";
                    updateStatus();
                }
            } catch (_) {}
        };

        document.getElementById("deadcord-renew-tor").onclick = async () => {
            try {
                if (window.DeadcordNative?.renewTorCircuit) {
                    const ok = await window.DeadcordNative.renewTorCircuit();
                    status.textContent = ok ? "Circuit Tor renouvelé ✓" : "Échec Tor";
                    updateStatus();
                }
            } catch (_) {}
        };

        document.getElementById("deadcord-check-update").onclick = async () => {
            try {
                if (window.DeadcordNative?.checkForUpdates) {
                    const res = await window.DeadcordNative.checkForUpdates();
                    status.textContent = res?.available ? `Mise à jour v${res.latest} disponible` : "À jour";
                }
            } catch (_) {}
        };

        document.getElementById("deadcord-panic").onclick = () => {
            if (confirm("PANIC: Purger toute la mémoire et fermer Deadcord ?")) {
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
