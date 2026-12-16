# Encapsulated Universe + Detached Time-Process Signal Oscillators — review note

**Author:** Erik Ivan Rivera, DBA D3M13N 𖤐 CAPSULECRAFT
**Status:** pushed on branch `feature/encapsulated-universe-oscillators` for Erik's review — not merged to `main`, not on the live Pages site until he merges.
**Source:** [`universe_osc_patch.js`](../universe_osc_patch.js) (standalone reviewable copy) integrated into `index.html` before the `THREE.Clock` / `animate()` section.

## What it does

1. **Encapsulated universe** — creates `universeGroup` named `ENCAPSULATED_CRANIAL_UNIVERSE`, adds it to `scene`, and reparents `avatarGroup`, `orbGroup`, `telemetryParticles`, and each data node's cubicle group into it with three.js `attach()`, preserving world transforms. The group sits at the origin (identity transform), so all existing `animate()` math is unchanged.
2. **Boundary cage** — wireframe icosahedron, radius 26, centred at y = 4, violet (`COLORS.purple`), opacity 0.08, rotating slowly (`0.04 rad/s`).
3. **Detached oscillators** — one oscillator per synthetic unit. Defaults supplied by Erik: `STA_GUANGJI_RF` (bucket 17, −85 dBm) and `STA_ANONA_IPC_RF` (bucket 11, −78 dBm). Each drives a small wireframe octahedron marker orbiting the avatar at head height (y = 2.58). `stepDetachedOscillators()` is called exactly once per frame inside `animate()`.
4. **HUD** — two new rows in the Compartment Reservation panel: oscillator count / mean |signal|, and the simulated CPU-load estimate, both labelled SIM.

Erik's pasted patch assumed globals (`T`, `S`, `av`, `orb`, `pts`, `nodes`, `bleUnits`, `bleMeshes`, `pulse`, `secCpu`, `V`) from a local `Cubicle_Matrix_HD.html` that do not exist in the live build; they were mapped to the real names (`THREE`, `scene`, `avatarGroup`, `orbGroup`, `telemetryParticles`, `dataNodes[].coreMesh`, `pulseIntensity`, `simulatedCpuLoadPct`, `COLORS.purple`) with formulas unchanged. The full mapping is in the header of `universe_osc_patch.js`.

## Formulas (Erik's, unchanged)

- `normRssi = clamp((rssi_dbm + 95) / 65, 0.1, 1.0)`
- `freqHz = 0.25 + ((channel % 13) * 0.09) + normRssi * 0.4`
- `phase₀ = i * π / 2`, `amp = 0.25 + normRssi * 0.75`, `signal = sin(phase) * amp`
- `dt` clamped to `[0.001, 0.1]` s from `performance.now()`
- Marker orbit radius `1.85 + signal * 0.35`, angle `phase + i * 0.7`, height `2.58 + sin(phase * 1.5) * 0.22`
- Simulated CPU estimate: `clamp(10 + 5.5·n + 12·pulseIntensity + 18·mean|signal|, 0, 100)`

## Honest labelling — read before citing any number

- **Everything is SIMULATED.** No Bluetooth, RF, or sensor connection is made or claimed; `external_actions_enabled=false` is unchanged and nothing leaves the tab.
- `rf_channel` is a **synthetic/derived bucket** used only to seed oscillator frequency — it is **not a measured BLE channel**.
- `rssi_dbm` values are **supplied/simulated inputs** — **not live measurements**.
- `simulatedCpuLoadPct` is an arithmetic HUD estimate — **not a measured CPU metric**.
- No MAC addresses or real device identifiers appear anywhere.

## Injecting synthetic units for review

From the browser console on the page:

```js
applyBleUnits([{ station_id: 'STA_EXAMPLE_RF', rf_channel: 5, rssi_dbm: -70 }])
```

Input is validated (non-objects tolerated, strings truncated, non-finite numbers fall back to Erik's defaults) and capped at 32 units. `applyBleUnits([])` restores the two default synthetic units. The hook reads no device, radio, or network source; it only reseeds the simulation and returns a summary marked `simulated: true`.

## Known limits

- Markers orbit `avatarGroup.position` in universe space; because the universe group is identity-transformed this equals world space today — if the group is ever moved/rotated, marker and particle math must be revisited.
- The boundary cage (radius 26) encloses the cubicle field but the camera can leave it in orb mode; that is cosmetic.
- Oscillator frequency/amp are presentation parameters derived from the synthetic bucket/RSSI inputs, not a physical model of any radio.
- Verified by unit tests + JS syntax check only; visual behaviour in a real browser still needs Erik's eyes on the PR preview/merge.
