# ANT1+ player checkpoint — 4 December 2026

The original television frontend has rendered its Welcome page, QR/device-code sign-in screen and anonymous Guest catalog on Linux. Those earlier trials did **not** complete account linking or play media. See [navigation evidence](NAVIGATION.md) and [existing limitations](FINDINGS.md).

This checkpoint adds static evidence and a subsequent Linux runtime trial. The user completed normal account linking and confirmed video with picture and sound. The HTML video reported 1920×1080 with ready state 4, no current media error and advancing frames. The chosen title and encrypted/clear status were not recorded; full-catalog, DRM-profile and Steam Deck compatibility remain unverified.

## Source identity and coverage

Two public scripts referenced by the retained official frontend were acquired for focused inspection. Original scripts remain outside the distributed source tree.

| Source path | Bytes | SHA-256 |
| --- | ---: | --- |
| `/lg/assets/libs/GENERAL/storage.js` | 3,544 | `9fc47d45599af91ae11fae6b445e71649bd2657913f8f6b0f76521cf5d7c5d00` |
| `/lg/assets/libs/ANT1/BRIGHTCOVE/arxPlayer.js` | 51,807 | `f3a015f404f28a9d722e85c18647aae90eb5da1bfd0e049a2f5e2d337ed2d8bb` |

REA parent evidence: `ev_7e85ae1060ab347b9009d4a28f133689265759e3b7696e503212c8aab1237ab8`; summary: `ev_b278af0dab4a6b7b9f82a08db2b0f19f9a915e4aec1007d43e34b2418cec8764`. Both scripts parsed, yielding 6,431 AST nodes. Semantic/application coverage remains partial with unresolved relations. The scripts were inspected as inert code; this analysis did not execute them or contact an account endpoint.

## Observed contracts

- The retained login flow requests a device code, polls for authorization, obtains the normal frontend device identifier, authenticates to the platform and navigates to profiles. Showing the QR screen proves only initialization of this flow.
- The original webOS identity request has a failure path that calls `getUID()`. In `storage.js:84`, this function reuses a local-storage UUID or generates and stores a random identifier through browser cryptography. A stable private profile supports this existing fallback; it does not require copying or fabricating an LG identifier. The subsequent ordinary account-linking trial completed, as confirmed by the user.
- `arxPlayer.js:32` constructs the Brightcove web player, attaches it to the page and obtains an HTML video element. At line 194, it requests a Brightcove video model through the normal Playback API and loads that model. These sources do not establish a dependency on a native webOS media process.
- At lines 200–248, the player isolates PlayReady sources only when the user-agent identifies legacy Tizen or webOS versions. An ordinary Linux user-agent does not satisfy those conditions. No legacy television user-agent is needed for this browser path.
- CDN and license-server destinations are supplied dynamically by the media model; these two scripts do not provide a complete destination inventory. DRM robustness, output-protection requirements and server acceptance remain unknown.
- The original player emits `onShakaError` events. Numeric codes can support bounded diagnostics without retaining error objects, media URLs, authorization values, device identifiers or license material.

## Host requirements and next validation

The previous view-only host deliberately blocked media requests, muted audio and created a new profile for each launch. Those settings cannot validate playback.

A playback-capable trial needs persistent private application storage, normal audio and media access, a real supported CDM, faithful pointer/keyboard handling, and diagnostics that distinguish account completion, manifest loading, license acceptance and decoded frames. Network access should follow observed legitimate player dependencies rather than guessed endpoints or unrestricted request rewriting. Browser sandboxing, context isolation and normal certificate validation must remain enabled.

The dedicated host subsequently loaded the unchanged frontend with native components ready. The user confirmed account completion and one playback session with picture and sound. Scalar observations recorded 1920×1080 and decoded frames; the specific title and encryption mode were not retained. The renderer remained configured with sandbox/context isolation and no Node integration. A separate local runtime view selected the existing administrator-installed sandbox helper; shared runtime files and system configuration were not modified.

All 27 owned Node tests and the resource check pass. Next: confirm session reuse after a user-approved restart, keyboard/controller input, live/VOD transitions, and physical Steam Deck operation. This is a functioning development trial, not broad release readiness. The app remains open without a timed close.
