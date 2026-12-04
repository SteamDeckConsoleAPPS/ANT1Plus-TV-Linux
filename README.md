# ANT1+ TV for Linux

The original, dynamically served ANT1+ television interface in an independent Linux host.

**Verified on Linux:** normal QR account linking and user-selected video playback with picture and sound. The running HTML video reported **1920×1080**, ready state 4 and advancing decoded frames. This is a working development checkpoint, not a finished Steam Deck release.

[Ελληνικά](README.el.md) · [Player investigation](docs/PLAYER-CHECKPOINT-2026-12-04.md) · [Earlier package findings](docs/FINDINGS.md) · [Navigation evidence](docs/NAVIGATION.md)

## Features

- Original ANT1+ TV frontend loaded dynamically from the provider, without replacing its screens or catalog.
- Normal QR/device-code sign-in and persistent private application storage.
- Real native playback-component preparation before opening the frontend.
- Enabled audio and video; provider-selected HTTPS media destinations are handled without individual-title CDN exceptions.
- Resizable 1920×1080 logical interface, proportional scaling and F11 fullscreen.
- Sandboxed renderer, context isolation, no Node integration in remote content, and normal TLS verification.
- Bounded scalar diagnostics without account data, pairing codes, media URLs or DRM payloads.

## Current validation

On 4 December 2026, the user completed the ordinary account-linking flow and confirmed picture and sound. Runtime observations recorded 1920×1080 video with no current HTML media error and advancing frame totals. The title and whether that item used encrypted playback were not recorded. This does not establish support for every title, live/VOD transition, DRM profile or resolution.

The owned source passes **37 Node tests** and the resource check. Physical Steam Deck use, controller input, long viewing sessions, resume after restart and the complete catalog remain unverified. An AppImage preview is available for testing; physical Steam Deck compatibility remains unverified.

## AppImage preview

[Download v0.1.0-preview.1](https://github.com/SteamDeckConsoleAPPS/ANT1Plus-TV-Linux/releases/tag/v0.1.0-preview.1) · [Steam Deck setup and troubleshooting](docs/STEAM-DECK.md)

Make the file executable, run it once in Desktop Mode, then add it to Steam as a native Linux non-Steam game without Proton. The first playback-component setup may restart once. The image includes the runtime and creates its own local application profile; sign in with your own account.

## Run from source

Use an installed Linux x86_64 **Electron for Content Security 44.10.1+wvcus** distribution with a correctly configured Chromium sandbox. The launcher checks the pinned executable and FFmpeg hashes.

```sh
npm run check
npm test
ANT1_ELECTRON_PATH=/absolute/path/to/electron npm start
```

Add `-- --fullscreen` to `npm start` for fullscreen startup. F11 toggles fullscreen during use. Steam Gaming Mode environment detection also requests fullscreen.

The launcher permits one genuine process restart if native component registration requests it. It rejects arbitrary browser flags and does not install a system sandbox helper. Sessions and diagnostics remain under the private `ant1plus-tv-linux` configuration directory; each launch reuses the same application profile. Do not copy a browser profile or television provisioning into the project.

## Research screenshots

These earlier captures show the original Welcome and anonymous Guest catalog. They document the frontend and are not screenshots of the newly confirmed playback session.

| Welcome | Guest catalog |
| --- | --- |
| ![Original ANT1+ Welcome](docs/screenshots/ant1-original-welcome.png) | ![Original ANT1+ Guest catalog](docs/screenshots/ant1-original-guest-catalog.png) |

## Package inspection

```sh
python3 -m unittest discover -s tools -p 'test_*.py'
python3 tools/inspect_ipk.py /path/to/your-original.ipk --output build/research
```

The original bootstrap established the official frontend entry. Source inspection identified the client's normal local UUID fallback when the native LG identity service is unavailable, and its Brightcove HTML video path. No television identity or DRM capability is fabricated. See the findings for source hashes, REA evidence and partial-analysis limits.

## Credits and material boundaries

Owned host, adapter, tools and documentation: [MIT](LICENSE). Playback runtime: [Electron for Content Security](https://github.com/castlabs/electron-releases). ANT1+, its interface and service belong to their owners. This independent project is unaffiliated with Antenna. Original packages/scripts, account state, television provisioning and DRM material are not distributed. A valid account and access rights remain necessary for subscription content.
