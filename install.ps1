# Deadcord v1.4.0 - Script d'installation Windows
$ErrorActionPreference = "Stop"

$ProjectDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$LocalApp = [System.IO.Path]::Combine($env:LOCALAPPDATA, "Deadcord")
$TorDir = [System.IO.Path]::Combine($LocalApp, "tor")

Write-Host "=== Installation de Deadcord v1.3.0 pour Windows ===" -ForegroundColor Cyan

if (-not (Test-Path $TorDir)) {
    New-Item -ItemType Directory -Path $TorDir -Force | Out-Null
}

$TorExe = [System.IO.Path]::Combine($TorDir, "tor.exe")
if (-not (Test-Path $TorExe)) {
    Write-Host "-> Telechargement du binaire officiel Tor Expert Bundle..." -ForegroundColor Yellow
    try {
        $TorZip = [System.IO.Path]::Combine($env:TEMP, "tor-win64.tar.gz")
        $TorUrl = "https://archive.torproject.org/tor-package-archive/torbrowser/14.0.1/tor-expert-bundle-windows-x86_64-14.0.1.tar.gz"
        Invoke-WebRequest -Uri $TorUrl -OutFile $TorZip -UseBasicParsing
        tar -xzf $TorZip -C $TorDir
        Remove-Item -Path $TorZip -Force -ErrorAction SilentlyContinue
        Write-Host "-> Tor installe avec succes dans $TorDir" -ForegroundColor Green
    } catch {
        Write-Host "[!] Impossible de telecharger Tor automatiquement. Vous pouvez placer tor.exe manuellement dans $TorDir" -ForegroundColor Red
    }
}

# Raccourci Bureau
try {
    $WshShell = New-Object -ComObject WScript.Shell
    $DesktopPath = [System.Environment]::GetFolderPath("Desktop")
    $BatPath = [System.IO.Path]::Combine($ProjectDir, "deadcord.bat")
    $Shortcut = $WshShell.CreateShortcut([System.IO.Path]::Combine($DesktopPath, "Deadcord.lnk"))
    $Shortcut.TargetPath = $BatPath
    $Shortcut.WorkingDirectory = $ProjectDir
    $IconPath = [System.IO.Path]::Combine($ProjectDir, "deadcord.ico")
    if (Test-Path $IconPath) {
        $Shortcut.IconLocation = $IconPath
    }
    $Shortcut.Save()
    Write-Host "-> Raccourci Deadcord cree sur votre Bureau." -ForegroundColor Green
} catch {}

$setupPlugins = Read-Host "Activer automatiquement le pack des extensions Vencord recommandees (NoTrack, ClearURLs, Translate, VoiceMessages...) ? [O/n]"
if ([string]::IsNullOrWhiteSpace($setupPlugins) -or $setupPlugins -match "^[oOyY]") {
    $vencordDir = [System.IO.Path]::Combine($env:APPDATA, "Deadcord", "vencordData", "settings")
    if (-not (Test-Path $vencordDir)) {
        New-Item -ItemType Directory -Path $vencordDir -Force | Out-Null
    }
    $settingsFile = [System.IO.Path]::Combine($vencordDir, "settings.json")
    # Compatible Windows PowerShell 5.1 (pas de -AsHashtable).
    $settings = $null
    if (Test-Path $settingsFile) {
        try {
            $settings = Get-Content -Path $settingsFile -Raw -Encoding UTF8 | ConvertFrom-Json
        } catch {
            $settings = $null
        }
    }
    if ($null -eq $settings) { $settings = New-Object PSCustomObject }
    if ($null -eq $settings.PSObject.Properties["plugins"]) {
        $settings | Add-Member -NotePropertyName plugins -NotePropertyValue (New-Object PSCustomObject)
    }
    $recommended = @(
        "Translate", "NoTrack", "VoiceMessages", "BetterFolders", "ClearURLs",
        "ValidUser", "PermissionsViewer", "SilentMessageToggle", "CallTimer",
        "VolumeBooster", "RelationshipNotifier", "BiggerStreamPreview", "ImageZoom",
        "TypingTweaks", "FixCodeblockGap", "FixImagesQuality", "FixSpotifyEmbeds",
        "FixYoutubeEmbeds", "OpenInApp", "WebKeybinds", "WebScreenShareFixes",
        "BadgeAPI", "CommandsAPI", "MessageAccessoriesAPI", "UserSettingsAPI",
        "CrashHandler"
    )
    foreach ($name in $recommended) {
        $plugins = $settings.plugins
        if ($null -eq $plugins.PSObject.Properties[$name]) {
            $plugins | Add-Member -NotePropertyName $name -NotePropertyValue (New-Object PSCustomObject)
        }
        $entry = $plugins.$name
        if ($null -eq $entry -or $entry -isnot [PSCustomObject]) {
            $entry = New-Object PSCustomObject
            $plugins.$name = $entry
        }
        $entry | Add-Member -NotePropertyName enabled -NotePropertyValue $true -Force
    }
    $settingsJson = $settings | ConvertTo-Json -Depth 100
    [System.IO.File]::WriteAllText($settingsFile, $settingsJson, [System.Text.Encoding]::UTF8)
    Write-Host "-> Pack Vencord active (reglages existants conserves)." -ForegroundColor Green
}

Write-Host "=== Installation terminee avec succes ! ===" -ForegroundColor Cyan
