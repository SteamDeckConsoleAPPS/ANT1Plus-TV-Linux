# ANT1+ TV for Linux — interoperability research

A bounded investigation of the original LG/webOS ANT1+ television application for a future Linux and Steam Deck host. This checkpoint contains offline inspection tools and evidence; it does not yet include a working television UI or player.

[Ελληνικά](README.el.md) · [Findings and next step](docs/FINDINGS.md) · [Artifact manifest](research/manifest.json)

## Current checkpoint

The first authorized attempt to read the application bootstrap stopped with a **TV connection timeout** after approximately 5.77 seconds. No plaintext bootstrap or remote process PID was obtained. Device termination and cleanup were not confirmed; the local planned scratch pathname does not prove a remote directory was created.

The reader connects before it creates or uploads anything on the TV. The reported timing is consistent with that connection deadline, but its saved result does not contain a last-successful-phase marker. No retry, reconnection or remote cleanup/kill was performed during review.

## Confirmed artifact

The retained package is **ANT1+ 3.0.5**, app ID `tv.antenna.svod`, declared as a 1920×1080 web application with `index.html` entry. Its 14 regular files include two NCG-marked application-code files: the entry and the named webOS SDK script. No ELF executable was identified in the package.

The original HTML is still opaque. No remote welcome URL, login flow, playback, DRM behavior, image quality or Steam Deck compatibility is claimed. NCG application-code packaging is distinct from a service's video DRM.

## Offline checks

```sh
python3 -m unittest discover -s tools -p 'test_*.py'
python3 tools/inspect_ipk.py /path/to/your-original.ipk --output build/research
```

The inspector bounds archive expansion, inventories regular files and reads selected metadata without executing the app, decrypting members or contacting a TV. Original resources and the prepared device reader remain private under ignored research paths.

The failed attempt is retained for review. TV connectivity and the existing result must be checked before any further authorized device operation. The fixed reader remains private; no retry or unverified remote cleanup is implied. Its preparation tests use mocks and do not establish device-read success. The original redirect and platform bridge can be analyzed after an actual bootstrap is obtained.

Our tools and documentation use the [MIT license](LICENSE). ANT1+ and its service belong to their owners. This independent project is unaffiliated with Antenna. No original package, proprietary code, account/device credentials or DRM material is included.

<!-- screenshots:start -->

## Screenshots

<table>
<tr><td width="50%"><img src="docs/screenshots/ant1-original-welcome.png" alt="Original ANT1+ welcome screen." width="480" /><br />Original ANT1+ welcome screen.</td><td width="50%"><img src="docs/screenshots/ant1-original-guest-catalog.png" alt="Original ANT1+ guest catalog; locked content remains marked." width="480" /><br />Original ANT1+ guest catalog; locked content remains marked.</td></tr>
</table>

<!-- screenshots:end -->

