# Steam Deck preview installation

Download `ANT1Plus-TV-Linux-0.1.0-preview.1-x86_64.AppImage` from [the release](https://github.com/SteamDeckConsoleAPPS/ANT1Plus-TV-Linux/releases/tag/v0.1.0-preview.1).

1. In Desktop Mode, save the AppImage in a permanent location and allow it to execute. From Konsole:

   ```sh
   chmod +x "$HOME/Downloads/ANT1Plus-TV-Linux-0.1.0-preview.1-x86_64.AppImage"
   ```

2. Open it once in Desktop Mode and complete the normal ANT1+ QR account link. Internet access is required. Native playback-component setup may restart the app once on its first launch.
3. Add the AppImage to Steam as a non-Steam game. It is a native Linux program: leave Steam's forced compatibility tool/Proton setting off.
4. Open it from Gaming Mode. The launcher detects the Steam Gaming Mode environment and requests fullscreen. `--fullscreen` can also be supplied explicitly; F11 toggles it in Desktop Mode.

Use the trackpad as a mouse or configure Steam Input with arrow keys for navigation and Enter for selection. Direct gamepad navigation has not yet been verified on physical Deck hardware. This preview does not include a separate native gamepad input bridge.

## If it does not open

Run the resource check from Konsole. This checks packaged files without opening a window, creating an account session or making network requests:

```sh
"$HOME/Downloads/ANT1Plus-TV-Linux-0.1.0-preview.1-x86_64.AppImage" --check
```

If the system cannot mount an AppImage through FUSE, use the runtime's extraction fallback:

```sh
"$HOME/Downloads/ANT1Plus-TV-Linux-0.1.0-preview.1-x86_64.AppImage" --appimage-extract-and-run
```

That option can also be added to the shortcut's Steam launch options. The Chromium renderer sandbox remains required. The launcher does not retry without a sandbox or change system security settings.

Compare the downloaded file with the release's `SHA256SUMS` file. When reporting a problem, include the preview version, Desktop/Gaming Mode, and the fixed startup error code. Do not post browser profiles, QR/pairing codes, tokens or raw account/DRM logs.

## What this preview establishes

Normal account linking and one user-selected playback session with picture and sound were confirmed on Linux; the video reported 1920×1080 with advancing frames. The specific title and encryption mode were not retained. Full-catalog support, long sessions and physical Steam Deck compatibility still need testing.

The AppImage contains the independently written host and an unmodified playback runtime. It does not contain a signed-in profile, original TV package, copied television identity or CDM provisioning. ANT1+ serves its original frontend dynamically. A valid account and access rights are required for subscription content.

## Σύντομες οδηγίες

Στο Desktop Mode κάνε το AppImage εκτελέσιμο, άνοιξέ το και συνδέσου με το κανονικό QR του ANT1+. Πρόσθεσέ το ως non-Steam game χωρίς Proton. Στο Gaming Mode ζητά αυτόματα fullscreen. Για αρχική πλοήγηση χρησιμοποίησε trackpad ή Steam Input με βελάκια/Enter. Αν αποτύχει το FUSE, δοκίμασε `--appimage-extract-and-run`. Πρόκειται για πρώτη δοκιμαστική έκδοση· η επιβεβαίωση σε πραγματικό Steam Deck εκκρεμεί.
