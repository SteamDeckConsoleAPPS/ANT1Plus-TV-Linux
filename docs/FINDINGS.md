# Findings, limits and next action

## Exact retained package

The original ANT1+ package is 1,201,058 bytes, SHA256 `99bf3144bb572297e64c8399b407afa13af9fc499ecf9a03dd2d2d357c9b4486`. Application/control metadata agree on version **3.0.5**, ID `tv.antenna.svod`, type `web`, entry `index.html` and resolution 1920×1080. The bounded inventory contains 14 regular files and no native ELF executable.

Two files have NCG application-code headers: the 3,912-byte entry and named webOS SDK script. This packaging is a separate layer from the service's video DRM. Original protected files and private reader implementation are excluded from Git.

## Bootstrap acquisition and official frontend

The first authorized connection attempt timed out after approximately 5.77 seconds. It returned no process PID or plaintext result; its exact last phase and remote cleanup were unconfirmed. That historical record was preserved, without acting on an unverified PID or assuming remote leftovers.

A later, separately authorized normal application-file read succeeded. It recovered a **2,888-byte original bootstrap**, SHA256 `912b6c60281327fce611e78a874caa4d68d42ce33ccd0aa44c73db90dffe100c`, and confirmed termination and owned workspace removal. It exported no key and did not launch the TV UI. REA evidence: `ev_c613b80de387f7a09d93b634a8f2820d4ba24e1f7fc54acd0a48b3c8e6c21943`.

The original bootstrap established `https://prod.antennaplus.gr/lg/`; no frontend URL was guessed. The official HTML and three selected app/service/SDK scripts were inspected as inert code. REA parent evidence `ev_5393d8ef6a3669bba890b4f06fbbe4dab1de107d94b27f40547e798e14749ab3` retains the source identity and graph limitations. This is focused, partial coverage; unrelated vendor/player code was not exhaustively reversed. No native Ghidra import was appropriate for these web sources.

## Initialization failure and actual fix

The original `webosService.getOSVersion` callback forwards a native request failure object unchanged. `getModelYear` then treats that value as a string and calls `split('.')`, causing startup to stop. Its original implementation explicitly accepts **`'Unknown'`** as an unavailable SDK version.

Our owned asynchronous bridge handles only selected metadata calls:

| Original request | Linux behavior |
| --- | --- |
| `getSystemInfo`, selected model/firmware/SDK keys | Real Linux model/release, SDK string `Unknown`, UHD capability false, `nativeServiceAvailable:false` |
| Native device-ID request | Explicit unsupported failure; no LG ID is created or copied |
| Browser network status | Browser online indicator, explicitly not independent WAN verification or a native LG service |
| Other native routes | Asynchronous unsupported failure |

A private offline test executes the exact original service factory and confirms its `Unknown` branch returns no model year. Four public tests cover asynchronous typed metadata, unsupported identity/routes and cancellation. The original source itself is not distributed in those public tests.

## Actual Linux Welcome

The baseline sandboxed Electron 44.8.0 trial stopped at the original splash with the type error above: REA `ev_13631a141662008f80f61af4f89db342ca2ee6a8bb3b24acc9e3fcf1dac7fe29`.

One subsequent bounded trial, using the typed Linux bridge, reached the original Greek Welcome with **Σύνδεση** and **Συνέχεια σαν Guest**. The official frontend was unchanged. No TypeError diagnostics remained in that run. The screenshot is a real 1280×720 capture, 1,131,509 bytes, SHA256 `bdf8f9fcaa58b6c99bd749ee9aa7cb7b3a00d1321741cfaa0e4add440c8b59d6`.

REA evidence `ev_fc2ea00b989ec0179daeeedb1bbe3c8695348a3bafff2eadb1a5d82c1acb2c1c` recorded exit 0 and verified owned-process-group cleanup. One other sampled process could not be independently inspected because `/proc` access was denied; that limitation remains in the retained evidence. Captures at 10 and 20 seconds matched. Media was blocked and muted; no button was selected or account submitted. A blocked analytics script and some resource errors remain recorded; the screenshot does not establish that every request or function succeeds.

## Subsequent standalone playback checkpoint

The earlier trials above established view-only navigation. On 4 December 2026 a standalone host loaded the unchanged frontend with native playback components ready, enabled audio/media and persistent private application storage. The user completed normal account linking and confirmed picture and sound. Scalar observations recorded 1920×1080 video, ready state 4, no current HTML media error and advancing frame totals. See [the player checkpoint](PLAYER-CHECKPOINT-2026-12-04.md) for exact new public-source identities and the separate static/runtime boundaries.

The chosen title and encrypted/clear status were not retained. Full-catalog support, DRM profiles, long viewing sessions, session reuse after restart, live/VOD transitions, controller operation and physical Steam Deck remain unverified. No AppImage or stable release is claimed. Original scripts, browser profiles, device metadata and raw diagnostics remain private.
