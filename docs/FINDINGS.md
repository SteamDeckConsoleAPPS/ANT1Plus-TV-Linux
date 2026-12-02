# Findings, limits and next action

The exact retained IPK is1,201,058bytes, SHA256`99bf3144bb572297e64c8399b407afa13af9fc499ecf9a03dd2d2d357c9b4486`. Its control and application metadata agree on version3.0.5 and app ID`tv.antenna.svod`. The retained catalog independently identifies the same application ID.

## Application layers

The application declares `type:web`, `main:index.html` and resolution1920×1080. A complete bounded ar/tar inventory found14 regular files and no native ELF. The entry and `webOSTVjs-1.2.4/webOSTV.js` carry NCG headers. Other retained files are metadata and imagery.

The protected entry is3,912bytes, SHA256`f4fa49050a3fd6f17165b4d8f1beb35daec9d66c452443233da04f90965dd618`. The named SDK file is97,191bytes, SHA256`4b077ef234394893b424b0f1eb538287e99af06b626bf58f441279b95c499ecd`. These are opaque original bytes, copied and hashed privately without decryption. A filename does not establish a library's actual implementation or version.

A small HTML entry plus SDK and images suggests a possible remote bootstrap. Its original redirect, script list, bridge calls and welcome architecture remain unknown. No frontend URL was guessed. Native Ghidra import is not the appropriate next step for these protected web files.

## Evidence coverage

REA process evidence `ev_c01ff913111ba3abc5315eee83ff95c2f0fa0d2b64f05ef16e786b817c814c70` records the owned bounded offline inspector, exact package hash and counts. It exited0 with verified owned-process cleanup. That is inspector execution, not execution of ANT1+.

REA selected-directory metadata evidence `ev_820d8865f63b679e930655e16f3ce38d21b797a9e067be47cf282caeb078cc27` covers paths and filesystem metadata. Its detector probed zero file-content bytes; it does not recover the protected frontend. The complete ar/tar inventory and selected-member hashes come from the separate bounded parser, not that directory detector.

## Fixed-reader preparation and attempted connection

A private reader was prepared for exactly this app/version/index hash and the previously reviewed six-method native adapter. Its host verifies the input, adapter, firmware-provider identity and reviewed driver/bus source before access. It plans one normal application-file license exchange, retains opaque native handles, bounds output to64KiB, discards device stdout/stderr and exports no key material. No app/UI/account/media operation or region/device-identity override is included.

Preparation tests: eight mocked JavaScript cases and nine Python helper cases pass, covering identity mismatch before access, forbidden options, response limits/timeouts, opaque-handle closure, fixed errors, reviewed-source pins and termination-marker cleanup guards. The host driver was subsequently invoked once for the authorized device attempt described below; the preparation tests remain offline tests.

## First attempt: connection timeout

REA evidence `ev_b455d3e0a85f69aea8e47da65beb72370ef4d6c4edfd8ef8544f586a613afb85` records the first authorized host attempt. The saved result is `ok:false`, `TRANSPORT_OR_PROBE_FAILURE`, `TimeoutError`. It contains no remote exit status, process PID or plaintext-bootstrap result. The connection attempt was reported to time out at approximately 5.77 seconds.

Source order is explicit: local identity guards and an exclusive local attempt record come first; `connect()` must return successfully before `open_sftp()`, remote directory creation, file upload or launcher execution. The connection helper sets a 5-second connection/banner deadline, consistent with the observed failure timing. If the reported exception arose from that call, device writes could not have begun.

The saved attempt lacks a last-successful-phase marker, so it cannot independently establish exactly how far the transport progressed. Its planned remote workspace string is written locally before connection; it is not evidence that a remote directory exists. No remote write or launch was confirmed. Device termination and cleanup flags remain false because neither was confirmed. Those flags do not themselves prove leftover files or a running process.

No retry, reconnection, remote PID kill or cleanup command was issued during this review. The private failed-attempt record and reader remain unchanged. Preserve that record and coordinate connectivity before any further authorized device operation; do not act on an unverified PID or assume that cleanup succeeded.

Once an actual normal bootstrap read succeeds, inspect the original entry as inert HTML/JavaScript. Establish its real remote route, platform bridge, navigation and renderer first. Account, media/CDM, codecs and quality remain separate validations. No welcome, login or playback result is claimed.
