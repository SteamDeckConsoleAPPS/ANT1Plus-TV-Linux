# Original navigation results

These are the earlier bounded view-only trials. For the subsequent standalone account-linking and 1080p playback result, see the [4 December player checkpoint](PLAYER-CHECKPOINT-2026-12-04.md).

## Sign-in screen

Selecting the actual visible **Σύνδεση** control opened the original `#!/login` route. The provider rendered its real QR/device-code linking screen. The original controller initializes the normal device-code session and polling when that page opens; it does not first display an email/password form.

REA runtime: `ev_cdd0d6d9c068665c3c0dd4f356e918331f1df5b01243d70e097677aab32b3def`. The bounded process exited 0 with verified owned-process cleanup. No account was approved, linked or submitted, no credentials or code were entered, no consent was accepted and no media was selected. This verifies **screen initialization**, not account completion. Its actual pairing image/code and browser state are not public artifacts.

## Anonymous Guest catalog

![Original anonymous Guest catalog](screenshots/ant1-original-guest-catalog.png)

A fresh trial used normal mouse move/down/up events at the actual visible **Συνέχεια σαν Guest** control. The original handler changed to `#!/browse/home`. The original sidebar, promotion/banner carousel and catalog artwork loaded, with 52 successful Brightcove API request completions recorded. No catalog data or user profile was fabricated.

REA runtime: `ev_066dfd1527286f52d1315cfde9e66ef11f962730e8b14692a427c544e66d461c`. Route samples at 8, 12 and 18 seconds agreed. Exit 0; owned-process cleanup verified; no TypeError diagnostics. Screenshot: 1,013,298 bytes, SHA256 `844541ae165c43ab4c712dc7880afcecfc98592162dc0dbee01df973ce5a58d9`.

The screenshot is generic anonymous catalog content. Locked content still displays its provider lock indicators. No account, QR or pairing data appears in the published image.

## Input lesson and boundaries

The original CAPH UI tracks a selected control separately from a DOM element. An earlier synthetic Guest `element.click()` omitted pointer hover, leaving the original selection on Login and opening that screen instead. That attempt is retained privately as `ev_f3c281cd4fb7538c4f1fda20f559e24c3e693d9fd65cf064d2c24463f92513bd`; it is not counted as Guest success. The corrected trial used ordinary pointer events and verified the resulting route. The frontend, route handlers and selection functions were not replaced or bypassed.

These are view-only navigation trials through the unchanged original frontend. Media requests remained blocked and audio muted. Analytics blocking and some resource errors remain recorded, so this does not prove every request or function works. No movie/episode detail, player, authorized account completion, controller or physical Steam Deck test is claimed. The next step is a clean standalone host with faithful input handling, followed by separately authorized account and media validation.
