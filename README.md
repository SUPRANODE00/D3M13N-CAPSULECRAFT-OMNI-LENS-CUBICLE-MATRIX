# 3D Cybernetic Simulation & Omni-Lens Telemetry — Cubicle Matrix

**Author:** Erik Ivan Rivera, DBA **D3M13N 𖤐 CAPSULECRAFT**
**Full Sail University student email:** EIRivera@student.fullsail.edu
**Live site (GitHub Pages):** https://supranode00.github.io/D3M13N-CAPSULECRAFT-OMNI-LENS-CUBICLE-MATRIX/
**Repository:** https://github.com/SUPRANODE00/D3M13N-CAPSULECRAFT-OMNI-LENS-CUBICLE-MATRIX

An active, operational **browser-only service**: a Three.js 3D cybernetic
simulation (Calculus III cubicle matrix, articulated avatar, translucent bot
head compartment with counter-rotating rings, detached omni-lens orb, three
camera modes, oscilloscope, simulated telemetry particle streams) plus a
**Live-on-Air Alignment** panel that aligns the simulation with the operator's
real browser-reported position, compass, network, and manually entered
cell-site information — with honest data-state labelling throughout.

## Honest data states (read this first)

| Data | State | Notes |
|---|---|---|
| 3D scene, avatar, orb, waveform, sync %, packets, spectrum | **SIMULATED** | Generated in-tab by the animation loop. Not a sensor feed. |
| UTC clock | **LIVE (browser clock)** | From the visitor's own device clock. |
| Geolocation (lat/lon/accuracy/altitude/speed/heading) | **LIVE (browser-reported, in-tab only)** after the visitor grants permission; otherwise **UNAVAILABLE** | Never transmitted, stored, or cached. Default display is coarse (2 decimals) so screenshots do not expose a precise position; exact display only if the operator toggles it. |
| Compass heading (DeviceOrientation) | **LIVE (browser-reported)** when the browser reports an absolute heading after permission; otherwise **UNAVAILABLE** | Permission flow used where the platform requires it. |
| Network Information API (effectiveType/downlink/rtt/saveData) | **LIVE (browser-reported)** when present; otherwise **UNAVAILABLE** | Browser estimates, not measurements of a cell site. |
| Cell-site fields (carrier, cell/site label or ID, signal dBm, sector, bearing) | **Manual, operator-supplied** | Blank by default. Browsers do not expose serving-cell data to web pages, so nothing here is guessed or auto-filled. |
| Manual target distance / initial bearing | **LIVE-derived (in-tab)** | Haversine + initial-bearing math computed locally from the granted position and a target the operator types in. Blank by default. |
| Zenith axis +Z = 1.778 m; ring R01L 4179 / SELF-4179 | **Reference labels only** | No Bluetooth connection is claimed or attempted. |

`external_actions_enabled=false`. There is no account server, no analytics,
and no data leaves the tab. The service worker caches only the same-origin
app shell (HTML/manifest/health) so the page can reopen offline; it never
caches location (location is never fetched over the network).

## Controls

- **Keys 1 / 2 / 3** or the header buttons — POV Visor / Follow Cam / Omni-Lens Orb.
- **Drag** — orbit / look around. **WASD / Arrow keys** — fly the orb in Mode 3 (**Q/E** down/up).
- **Click floor/node in Mode 3** — orb auto-travel to that point.
- **Pulse Telemetry Stream / Harvest Node Data / Recall Orb** — simulated actions.
- **ON-AIR ALIGN** — show/hide the alignment panel.
- **GRANT GEOLOCATION** — starts/stops the in-tab position watch (permission-gated).
- **ENABLE COMPASS** — requests device-orientation permission where required.

## Architecture

- `index.html` — self-contained apart from CDN Tailwind, Three.js (r128), and Google Fonts, as supplied in the original build. Two inline scripts: the simulation, and the alignment module (clock, geolocation, compass, Network Information, target math, service-worker registration).
- `health.json` — machine-readable service status and data-state declarations.
- `manifest.webmanifest` + `sw.js` — installable/offline shell (same-origin cache only).
- `CITATION.cff` — citation metadata with full attribution.
- `docs/full-sail-submission.md` — ready-to-send email draft for faculty review.
- `tests/test_project.py` — validation suite (required files, honest labels, no hardcoded precise coordinates/address/secrets, health.json validity).

Run locally: serve the folder with any static server (geolocation and the
service worker require HTTPS or localhost), e.g. `python3 -m http.server`.

## Calculus III / game-development learning notes

- **Coordinate frames:** the arena is a Cartesian grid with colour-coded axes
  (X cyan, Y pink, Z purple); the alignment panel references the operator's
  zenith axis (+Z, 1.778 m standing height) against the scene frame — a
  concrete exercise in mapping a body frame to a world frame.
- **Parametric motion:** the avatar patrols a Lissajous-style path
  `x = 9.5·sin(t)`, `z = 5.5·sin(2t)`; heading comes from the derivative
  direction via `atan2`, the same tangent-vector idea as Calculus III curve analysis.
- **Vectors & interpolation:** telemetry particles travel node→head with
  linear interpolation plus a helical sinusoidal offset; camera follow uses
  spherical coordinates (yaw/pitch/distance) and exponential smoothing (`lerp`).
- **Spherical Earth math:** target distance uses the haversine formula and
  initial bearing uses the standard great-circle bearing equation — applied
  trigonometry tying the simulated matrix to real-world alignment.
- **Game-dev systems:** three camera rigs (first-person, third-person follow,
  detached free camera), articulated limb animation from a walk-cycle phase,
  raycasting for click-to-move, and a HUD with honest state labelling — the
  same separation of simulation state from real telemetry a shipped game
  with live services needs.

## Attribution

Created by **Erik Ivan Rivera, DBA D3M13N 𖤐 CAPSULECRAFT**.
Full Sail University student email: EIRivera@student.fullsail.edu.
Simulation material is labelled SIMULATED wherever it appears; live values
are browser-reported and remain in the visitor's tab.
