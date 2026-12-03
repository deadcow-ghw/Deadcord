"use strict";

const path = require("path");
const fs = require("fs");
const { contextBridge, ipcRenderer, webFrame } = require("electron");
const { getMainWorldIdentityPatchScript } = require("./clientIdentity");
const { getMainWorldExifStripperScript } = require("./exifCleaner");

let bootConfig = {
    torEnabled: true,
    clientIdentity: process.platform === "win32" ? "discord-windows" : "discord-linux",
    exifCleanerEnabled: true,
    streamFps: 60,
    streamResolution: "1080",
    streamQualityUnlock: true
};
try {
    const cfg = ipcRenderer.sendSync("deadcord:get-boot-config");
    if (cfg && typeof cfg === "object") {
        bootConfig = { ...bootConfig, ...cfg };
    }
} catch (_) {}

function buildMainWorldShieldScript(cfg) {
    const streamCfgJson = JSON.stringify({
        streamFps: Number(cfg.streamFps) || 60,
        streamResolution: cfg.streamResolution || "1080"
    });
    const exifEnabled = cfg.exifCleanerEnabled !== false ? "true" : "false";
    const torEnabled = cfg.torEnabled ? "true" : "false";
    return `
(function() {
    window.__deadcordStreamConfig = ${streamCfgJson};
    window.__deadcordExifEnabled = ${exifEnabled};
    window.__deadcordTorEnabled = ${torEnabled};
    if (window.__deadcordMainShieldInstalled) return;
    window.__deadcordMainShieldInstalled = true;
    try {
        if (typeof navigator.sendBeacon === "function") {
            const origBeacon = navigator.sendBeacon.bind(navigator);
            navigator.sendBeacon = function(url, data) {
                const s = String(url || "").toLowerCase();
                if (
                    s.includes("/science") ||
                    s.includes("/track") ||
                    s.includes("/metrics") ||
                    s.includes("sentry") ||
                    s.includes("analytics")
                ) {
                    return true;
                }
                return origBeacon(url, data);
            };
        }
        if (typeof window.RTCPeerConnection === "function") {
            const OrigRTC = window.RTCPeerConnection;
            window.RTCPeerConnection = function(config, constraints) {
                if (window.__deadcordTorEnabled && config && typeof config === "object") {
                    config = Object.assign({}, config, { iceTransportPolicy: "relay" });
                }
                return new OrigRTC(config, constraints);
            };
            window.RTCPeerConnection.prototype = OrigRTC.prototype;
        }
    } catch (_) {}
    try {
        if (navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) {
            const origGetDisplayMedia = navigator.mediaDevices.getDisplayMedia.bind(navigator.mediaDevices);
            navigator.mediaDevices.getDisplayMedia = async function(constraints) {
                constraints = constraints || {};
                const sc = window.__deadcordStreamConfig || {};
                if (!constraints.video || typeof constraints.video !== "object") {
                    constraints.video = {};
                }
                const targetFps = Number(sc.streamFps) || 60;
                const targetRes = sc.streamResolution || "1080";
                constraints.video.frameRate = { ideal: targetFps, max: targetFps };
                if (targetRes === "720") {
                    constraints.video.width = { ideal: 1280, max: 1280 };
                    constraints.video.height = { ideal: 720, max: 720 };
                } else if (targetRes === "1080") {
                    constraints.video.width = { ideal: 1920, max: 1920 };
                    constraints.video.height = { ideal: 1080, max: 1080 };
                } else if (targetRes === "1440") {
                    constraints.video.width = { ideal: 2560, max: 2560 };
                    constraints.video.height = { ideal: 1440, max: 1440 };
                } else if (targetRes === "source") {
                    delete constraints.video.width;
                    delete constraints.video.height;
                }
                if (constraints.video.mandatory) {
                    constraints.video.mandatory.maxFrameRate = targetFps;
                    if (targetRes === "720") {
                        constraints.video.mandatory.maxWidth = 1280;
                        constraints.video.mandatory.maxHeight = 720;
                    } else if (targetRes === "1080") {
                        constraints.video.mandatory.maxWidth = 1920;
                        constraints.video.mandatory.maxHeight = 1080;
                    } else if (targetRes === "1440") {
                        constraints.video.mandatory.maxWidth = 2560;
                        constraints.video.mandatory.maxHeight = 1440;
                    } else if (targetRes === "source") {
                        delete constraints.video.mandatory.maxWidth;
                        delete constraints.video.mandatory.maxHeight;
                    }
                }
                const stream = await origGetDisplayMedia(constraints);
                if (stream && stream.getVideoTracks) {
                    const targetFps = Number(sc.streamFps) || 60;
                    stream.getVideoTracks().forEach(track => {
                        const origApply = track.applyConstraints ? track.applyConstraints.bind(track) : null;
                        if (origApply) {
                            track.applyConstraints = async function(c) {
                                c = c || {};
                                if (c.frameRate) c.frameRate = targetFps;
                                return origApply(c);
                            };
                        }
                    });
                }
                return stream;
            };
        }
    } catch (_) {}
})();
`;
}

try {
    webFrame.executeJavaScript(getMainWorldIdentityPatchScript(bootConfig.clientIdentity));
    webFrame.executeJavaScript(buildMainWorldShieldScript(bootConfig));
    webFrame.executeJavaScript(getMainWorldExifStripperScript());
} catch (_) {}

let e2eeSecretPassphrase = "";
const derivedKeyCache = new Map();
const E2EE_V2_AAD = new TextEncoder().encode("deadcord-e2ee-v2");
const MAX_E2EE_CIPHER_LEN = 16384;

ipcRenderer.invoke("deadcord:get-e2ee-key").then(key => {
    if (key && typeof key === "string") {
        e2eeSecretPassphrase = key;
        derivedKeyCache.clear();
    }
}).catch(() => {});

ipcRenderer.invoke("deadcord:get-config").then(cfg => {
    if (cfg && cfg.hasE2EEKey && !e2eeSecretPassphrase) {
    }
}).catch(() => {});

function bytesToBase64(bytes) {
    let binary = "";
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
        binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
    }
    return btoa(binary);
}

function base64ToBytes(b64) {
    const binary = atob(b64);
    const out = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        out[i] = binary.charCodeAt(i);
    }
    return out;
}

async function deriveE2EEKey(passphrase, saltBytes, iterations) {
    const saltHex = Array.from(saltBytes).map(b => b.toString(16).padStart(2, "0")).join("");
    const cacheKey = `${passphrase.length}:${iterations}:${saltHex}`;
    if (derivedKeyCache.has(cacheKey)) {
        return derivedKeyCache.get(cacheKey);
    }
    const enc = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
        "raw",
        enc.encode(passphrase),
        { name: "PBKDF2" },
        false,
        ["deriveKey"]
    );
    const key = await crypto.subtle.deriveKey(
        {
            name: "PBKDF2",
            salt: saltBytes,
            iterations,
            hash: "SHA-256"
        },
        keyMaterial,
        { name: "AES-GCM", length: 256 },
        false,
        ["encrypt", "decrypt"]
    );
    if (derivedKeyCache.size > 128) {
        derivedKeyCache.clear();
    }
    derivedKeyCache.set(cacheKey, key);
    return key;
}

async function encryptE2EEMessage(text, passphrase) {
    if (!passphrase) return text;
    try {
        const salt = crypto.getRandomValues(new Uint8Array(16));
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const key = await deriveE2EEKey(passphrase, salt, 210000);
        const encoded = new TextEncoder().encode(text);
        const ciphertext = new Uint8Array(
            await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: E2EE_V2_AAD }, key, encoded)
        );
        const combined = new Uint8Array(salt.length + iv.length + ciphertext.length);
        combined.set(salt, 0);
        combined.set(iv, salt.length);
        combined.set(ciphertext, salt.length + iv.length);
        return `[DEAD-E2EE2:${bytesToBase64(combined)}]`;
    } catch (_) {
        return text;
    }
}

async function decryptE2EEMessage(cipherText, passphrase) {
    if (!passphrase || !cipherText || cipherText.length > MAX_E2EE_CIPHER_LEN) return null;
    try {
        const v2Match = cipherText.match(/\[DEAD-E2EE2:([A-Za-z0-9+/=]+)\]/);
        if (v2Match) {
            const raw = base64ToBytes(v2Match[1]);
            if (raw.length < 29) return null;
            const salt = raw.slice(0, 16);
            const iv = raw.slice(16, 28);
            const data = raw.slice(28);
            const key = await deriveE2EEKey(passphrase, salt, 210000);
            try {
                const decrypted = await crypto.subtle.decrypt(
                    { name: "AES-GCM", iv, additionalData: E2EE_V2_AAD },
                    key,
                    data
                );
                return new TextDecoder().decode(decrypted);
            } catch (_) {
                const fallbackDecrypted = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, data);
                return new TextDecoder().decode(fallbackDecrypted);
            }
        }
        const v1Match = cipherText.match(/\[DEAD-E2EE:([A-Za-z0-9+/=]+)\]/);
        if (v1Match) {
            const raw = base64ToBytes(v1Match[1]);
            if (raw.length < 13) return null;
            const iv = raw.slice(0, 12);
            const data = raw.slice(12);
            const salt = new TextEncoder().encode("deadcord_e2ee_salt");
            const key = await deriveE2EEKey(passphrase, salt, 100000);
            const decrypted = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, data);
            return new TextDecoder().decode(decrypted);
        }
        return null;
    } catch (_) {
        return null;
    }
}

function renderSafeE2EEBadge(el, text, kind) {
    const span = document.createElement("span");
    if (kind === "ok") {
        span.style.cssText = "color:#3BA55D;background:rgba(59,165,93,0.15);border-left:3px solid #3BA55D;padding:2px 8px;border-radius:4px;font-weight:500;white-space:pre-wrap;word-break:break-word;display:inline-block;";
        span.textContent = `[E2EE] ${text}`;
    } else if (kind === "warn") {
        span.style.cssText = "color:#FAA81A;background:rgba(250,168,26,0.15);border-left:3px solid #FAA81A;padding:2px 8px;border-radius:4px;font-family:monospace;font-size:12px;";
        span.textContent = "[Message chiffre E2EE - Cle requise dans Parametres Deadcord]";
    } else {
        span.style.cssText = "color:#ED4245;background:rgba(237,66,69,0.15);border-left:3px solid #ED4245;padding:2px 8px;border-radius:4px;font-family:monospace;font-size:12px;";
        span.textContent = "[E2EE Erreur : Cle invalide ou message corrompu]";
    }
    el.textContent = "";
    el.appendChild(span);
}

function processMessageNode(node) {
    if (!node || node.nodeType !== 1) return;
    const content = node.textContent;
    if (!content || (!content.includes("[DEAD-E2EE:") && !content.includes("[DEAD-E2EE2:"))) return;
    const targets = node.querySelectorAll
        ? node.querySelectorAll("div[id^='message-content-'], span[class*='messageContent']")
        : [];
    for (let i = 0; i < targets.length; i++) {
        const el = targets[i];
        if (el.dataset.deadcordProcessed) continue;
        const text = el.textContent;
        if (text && (text.includes("[DEAD-E2EE:") || text.includes("[DEAD-E2EE2:"))) {
            el.dataset.deadcordProcessed = "true";
            if (!e2eeSecretPassphrase) {
                renderSafeE2EEBadge(el, "", "warn");
            } else {
                decryptE2EEMessage(text, e2eeSecretPassphrase).then((plaintext) => {
                    if (plaintext !== null) {
                        renderSafeE2EEBadge(el, plaintext, "ok");
                    } else {
                        renderSafeE2EEBadge(el, "", "err");
                    }
                }).catch(() => renderSafeE2EEBadge(el, "", "err"));
            }
        }
    }
}

function hookE2EESend() {
    window.addEventListener("keydown", async (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            const target = e.target;
            if (target && (target.tagName === "TEXTAREA" || target.getAttribute("role") === "textbox")) {
                const val = target.value || target.innerText;
                if (val && val.startsWith("!e ")) {
                    e.preventDefault();
                    e.stopPropagation();
                    const rawMsg = val.slice(3).trim();
                    if (!rawMsg) return;
                    if (!e2eeSecretPassphrase) {
                        alert("Veuillez d'abord configurer votre cle E2EE dans Parametres > Deadcord.");
                        return;
                    }
                    const encrypted = await encryptE2EEMessage(rawMsg, e2eeSecretPassphrase);
                    document.execCommand("selectAll", false, null);
                    document.execCommand("insertText", false, encrypted);
                    const enterEvent = new KeyboardEvent("keydown", {
                        bubbles: true,
                        cancelable: true,
                        key: "Enter",
                        code: "Enter",
                        keyCode: 13
                    });
                    target.dispatchEvent(enterEvent);
                }
            }
        }
    }, true);
}

function hookUniversalFileUpload() {
    function dispatchUploadedFiles(files, targetElement) {
        if (!files || files.length === 0) return;
        try {
            const uploadEvt = new CustomEvent("deadcord:upload-files", {
                detail: { files },
                cancelable: true
            });
            window.dispatchEvent(uploadEvt);
            if (uploadEvt.defaultPrevented || uploadEvt.detail?.handled) {
                return;
            }
        } catch (_) {}
        let dt;
        try {
            dt = new DataTransfer();
            for (const f of files) {
                dt.items.add(f);
            }
        } catch (_) {}
        if (!dt) return;
        const target =
            targetElement ||
            document.activeElement ||
            document.querySelector('[data-slate-editor="true"]') ||
            document.body;
        try {
            const pasteEvt = new ClipboardEvent("paste", {
                bubbles: true,
                cancelable: true,
                clipboardData: dt
            });
            pasteEvt.__deadcordSynthetic = true;
            target.dispatchEvent(pasteEvt);
        } catch (_) {}
    }
    window.addEventListener("dragenter", (e) => {
        if (e.dataTransfer) {
            const types = Array.from(e.dataTransfer.types || []);
            if (types.includes("text/uri-list") || types.includes("Files")) {
                e.dataTransfer.dropEffect = "copy";
                e.preventDefault();
            }
        }
    }, true);
    window.addEventListener("dragover", (e) => {
        if (e.dataTransfer) {
            const types = Array.from(e.dataTransfer.types || []);
            if (types.includes("text/uri-list") || types.includes("Files")) {
                e.dataTransfer.dropEffect = "copy";
                e.preventDefault();
            }
        }
    }, true);
    window.addEventListener("drop", async (e) => {
        if (e.__deadcordSynthetic) return;
        const dt = e.dataTransfer;
        if (!dt) return;
        if (dt.files && dt.files.length > 0) return;
        const uriList = dt.getData("text/uri-list") || dt.getData("text/plain") || "";
        const lines = uriList.split(/[\r\n]+/).map(s => s.trim()).filter(Boolean);
        const fileUris = lines.filter(s => s.startsWith("file://"));
        if (fileUris.length === 0) return;
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        const filesToUpload = [];
        for (const uri of fileUris) {
            try {
                const res = await ipcRenderer.invoke("deadcord:read-file-for-upload", uri);
                if (res && res.data) {
                    filesToUpload.push(new File([res.data], res.name, { type: res.type }));
                }
            } catch (_) {}
        }
        if (filesToUpload.length > 0) {
            dispatchUploadedFiles(filesToUpload, e.target);
        }
    }, true);
    window.addEventListener("paste", async (e) => {
        if (e.__deadcordSynthetic) return;
        const cb = e.clipboardData;
        if (cb) {
            if (cb.files && cb.files.length > 0) return;
            if (cb.items) {
                for (let i = 0; i < cb.items.length; i++) {
                    const item = cb.items[i];
                    if (item.kind === "file" || (item.type && item.type.startsWith("image/"))) {
                        return;
                    }
                }
            }
        }
        let uriList = "";
        let plainText = "";
        if (cb) {
            uriList = cb.getData("text/uri-list") || "";
            plainText = cb.getData("text/plain") || "";
            if (!uriList && plainText.startsWith("file://")) {
                uriList = plainText;
            }
        }
        const lines = uriList ? uriList.split(/[\r\n]+/).map(s => s.trim()).filter(Boolean) : [];
        const fileUris = lines.filter(s => s.startsWith("file://"));
        if (fileUris.length > 0) {
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();
            const filesToUpload = [];
            for (const uri of fileUris) {
                try {
                    const res = await ipcRenderer.invoke("deadcord:read-file-for-upload", uri);
                    if (res && res.data) {
                        filesToUpload.push(new File([res.data], res.name, { type: res.type }));
                    }
                } catch (_) {}
            }
            if (filesToUpload.length > 0) {
                dispatchUploadedFiles(filesToUpload, e.target);
            }
            return;
        }
        if (!plainText || plainText.trim().length === 0) {
            try {
                const imgRes = await ipcRenderer.invoke("deadcord:get-clipboard-image");
                if (imgRes && imgRes.data && imgRes.data.length > 0) {
                    e.preventDefault();
                    e.stopPropagation();
                    e.stopImmediatePropagation();
                    const fileObj = new File([imgRes.data], imgRes.name, { type: imgRes.type });
                    dispatchUploadedFiles([fileObj], e.target);
                }
            } catch (_) {}
        }
    }, true);
}

hookUniversalFileUpload();

document.addEventListener("DOMContentLoaded", () => {
    hookE2EESend();
    const observer = new MutationObserver((mutations) => {
        for (let i = 0; i < mutations.length; i++) {
            const mut = mutations[i];
            for (let j = 0; j < mut.addedNodes.length; j++) {
                processMessageNode(mut.addedNodes[j]);
            }
        }
    });
    if (document.body) {
        observer.observe(document.body, { childList: true, subtree: true });
    }
});

const vesktopNative = {
    app: {
        relaunch: () => ipcRenderer.invoke("deadcord:relaunch"),
        getVersion: () => "1.5.0",
        setBadgeCount: () => {},
        supportsWindowsTransparency: () => false,
        getEnableHardwareAcceleration: () => true,
        isOutdated: () => Promise.resolve(false),
        openUpdater: () => {},
        getRendererCss: () => Promise.resolve(""),
        onRendererCssUpdate: () => {}
    },
    autostart: {
        isEnabled: () => false,
        enable: () => {},
        disable: () => {}
    },
    fileManager: {
        isUsingCustomVencordDir: () => false,
        showCustomVencordDir: () => {},
        selectVencordDir: () => Promise.resolve("ok"),
        chooseUserAsset: () => Promise.resolve("ok")
    },
    settings: {
        get: () => ({}),
        set: () => {}
    },
    spellcheck: {
        getAvailableLanguages: () => [],
        onSpellcheckResult: () => {},
        offSpellcheckResult: () => {},
        replaceMisspelling: () => {},
        addToDictionary: () => {}
    },
    win: {
        focus: () => {},
        close: () => ipcRenderer.send("deadcord:close"),
        minimize: () => ipcRenderer.send("deadcord:minimize"),
        maximize: () => ipcRenderer.send("deadcord:maximize"),
        flashFrame: () => {},
        setDevtoolsCallbacks: () => {}
    },
    capturer: {
        getLargeThumbnail: () => Promise.resolve("")
    },
    virtmic: {
        list: () => Promise.resolve({ ok: false, isGlibCxxOutdated: false }),
        start: () => {},
        startSystem: () => {},
        unmute: () => {},
        stop: () => {}
    },
    clipboard: {
        copyImage: (buf) => ipcRenderer.invoke("deadcord:copy-image", buf)
    },
    debug: {
        launchGpu: () => {},
        launchWebrtcInternals: () => {}
    },
    rpc: {
        ready: () => ipcRenderer.send("deadcord:request-reemit-activities"),
        send: () => {},
        close: () => {}
    },
    commands: {
        onCommand: () => {},
        respond: () => {}
    }
};

contextBridge.exposeInMainWorld("VesktopNative", vesktopNative);

const activityListeners = new Set();
const torStatusListeners = new Set();

ipcRenderer.on("deadcord:activity-update", (_, payload) => {
    for (const cb of activityListeners) {
        try { cb(payload); } catch (_) {}
    }
});

ipcRenderer.on("deadcord:tor-status", (_, status) => {
    for (const cb of torStatusListeners) {
        try { cb(status); } catch (_) {}
    }
});

contextBridge.exposeInMainWorld("DeadcordNative", {
    switchProfile: (profileId) => ipcRenderer.send("deadcord:switch-profile", profileId),
    purgeSession: () => ipcRenderer.invoke("deadcord:purge-session"),
    getPrivacyStats: () => ipcRenderer.invoke("deadcord:get-privacy-stats"),
    getActiveProfile: () => ipcRenderer.invoke("deadcord:get-active-profile"),
    getConfig: () => ipcRenderer.invoke("deadcord:get-config"),
    saveConfig: (cfg) => {
        if (cfg && cfg.e2eeKey !== undefined) {
            e2eeSecretPassphrase = cfg.e2eeKey;
            derivedKeyCache.clear();
        }
        try {
            if (cfg && (cfg.streamFps !== undefined || cfg.streamResolution !== undefined)) {
                const patch = {};
                if (cfg.streamFps !== undefined) patch.streamFps = Number(cfg.streamFps) || 60;
                if (cfg.streamResolution !== undefined) patch.streamResolution = cfg.streamResolution;
                webFrame.executeJavaScript(`window.__deadcordStreamConfig = Object.assign(window.__deadcordStreamConfig || {}, ${JSON.stringify(patch)});`);
            }
            if (cfg && cfg.exifCleanerEnabled !== undefined) {
                webFrame.executeJavaScript(`window.__deadcordExifEnabled = ${cfg.exifCleanerEnabled ? "true" : "false"};`);
            }
            if (cfg && cfg.torEnabled !== undefined) {
                webFrame.executeJavaScript(`window.__deadcordTorEnabled = ${cfg.torEnabled ? "true" : "false"};`);
            }
            if (cfg && cfg.clientIdentity !== undefined) {
                webFrame.executeJavaScript(getMainWorldIdentityPatchScript(cfg.clientIdentity));
            }
        } catch (_) {}
        return ipcRenderer.invoke("deadcord:save-config", cfg);
    },
    setE2EEKey: (key) => {
        e2eeSecretPassphrase = key || "";
        derivedKeyCache.clear();
        return ipcRenderer.invoke("deadcord:save-config", { e2eeKey: e2eeSecretPassphrase });
    },
    encryptE2EEMessage: async (text) => {
        if (!e2eeSecretPassphrase || typeof text !== "string") return text;
        return encryptE2EEMessage(text, e2eeSecretPassphrase);
    },
    decryptE2EEMessage: async (cipherText) => {
        if (!e2eeSecretPassphrase || !cipherText) return null;
        return decryptE2EEMessage(cipherText, e2eeSecretPassphrase);
    },
    renewTorCircuit: () => ipcRenderer.invoke("deadcord:renew-tor-circuit"),
    clearClipboard: () => ipcRenderer.invoke("deadcord:clear-clipboard"),
    applyVencordPreset: (enabled) => ipcRenderer.invoke("deadcord:apply-vencord-preset", enabled),
    getVencordPresetStatus: () => ipcRenderer.invoke("deadcord:get-vencord-preset-status"),
    triggerPanic: () => ipcRenderer.send("deadcord:panic"),
    reload: () => ipcRenderer.send("deadcord:reload"),
    relaunch: () => ipcRenderer.invoke("deadcord:relaunch"),
    minimize: () => ipcRenderer.send("deadcord:minimize"),
    maximize: () => ipcRenderer.send("deadcord:maximize"),
    close: () => ipcRenderer.send("deadcord:close"),
    checkForUpdates: () => ipcRenderer.invoke("deadcord:check-for-updates"),
    downloadUpdate: (url) => ipcRenderer.invoke("deadcord:download-update", url),
    updateVencord: () => ipcRenderer.invoke("deadcord:update-vencord"),
    getGameStatus: () => ipcRenderer.invoke("deadcord:get-game-status"),
    getProcesses: () => ipcRenderer.invoke("deadcord:get-processes"),
    syncUser: (user) => ipcRenderer.send("deadcord:sync-user", user),
    needsDetectableRefresh: () => ipcRenderer.invoke("deadcord:needs-detectable-refresh"),
    updateDetectableGames: (games) => ipcRenderer.invoke("deadcord:update-detectable-games", games),
    requestReemitActivities: () => ipcRenderer.send("deadcord:request-reemit-activities"),
    reportExifCleaned: () => ipcRenderer.send("deadcord:report-exif-cleaned"),
    onActivityUpdate: (cb) => {
        if (typeof cb !== "function") return () => {};
        activityListeners.add(cb);
        return () => activityListeners.delete(cb);
    },
    onTorStatus: (cb) => {
        if (typeof cb !== "function") return () => {};
        torStatusListeners.add(cb);
        return () => torStatusListeners.delete(cb);
    }
});

try {
    const vencordPreloadPath = path.join(__dirname, "..", "vencord", "vencordDesktopPreload.js");
    if (fs.existsSync(vencordPreloadPath)) {
        Function("require", "process", fs.readFileSync(vencordPreloadPath, "utf-8"))(require, process);
    }
} catch (_) {}
try {
    const vencordCssPath = path.join(__dirname, "..", "vencord", "vencordDesktopRenderer.css");
    if (fs.existsSync(vencordCssPath)) {
        webFrame.insertCSS(fs.readFileSync(vencordCssPath, "utf-8"));
    }
} catch (_) {}
try {
    const vencordRendererPath = path.join(__dirname, "..", "vencord", "vencordDesktopRenderer.js");
    if (fs.existsSync(vencordRendererPath)) {
        webFrame.executeJavaScript(fs.readFileSync(vencordRendererPath, "utf-8"));
    }
} catch (_) {}
try {
    const deadcordRendererPath = path.join(__dirname, "deadcordRenderer.js");
    if (fs.existsSync(deadcordRendererPath)) {
        webFrame.executeJavaScript(fs.readFileSync(deadcordRendererPath, "utf-8"));
    }
} catch (_) {}

// ============================================================
// BOUTON DEADCORD FLOTTANT - injecté directement dans le DOM Discord
// Attend le DOM et survit aux rechargements SPA
// ============================================================
(function injectDeadcordFloatingButtonFromPreload() {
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
        title.innerHTML = "⚡ <strong>Deadcord v1.5.6</strong>";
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
            // Vérifier toutes les 2 secondes si le bouton a disparu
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
