/* ============================================================================
   Encapsulated Universe + Detached Time-Process Signal Oscillators
   D3M13N 𖤐 CAPSULECRAFT — Erik Ivan Rivera
   ----------------------------------------------------------------------------
   Reviewable source for the block integrated into index.html (identical code;
   this file is NOT loaded by the page — it exists so the patch can be read,
   diffed, and re-spliced without digging through the single-file build).

   Adaptation mapping — Erik's pasted Termux patch assumed globals from
   test_out/Cubicle_Matrix_HD.html that do not exist in the live index.html.
   They were mapped faithfully to the real names, formulas unchanged:
     T            -> THREE          (three.js r128, CDN)
     S            -> scene
     av           -> avatarGroup    (head height 2.58 = headGroup local y)
     orb          -> orbGroup
     pts          -> telemetryParticles
     bleUnitGroup -> (none existed) oscillator markers are created here as
                     oscMarkerGroup / oscMarkers, small wireframe octahedra
     nodes[].core -> dataNodes[].coreMesh (its parent cubicle group is moved)
     bleUnits     -> bleUnits (defined here; synthetic defaults below)
     bleMeshes    -> oscMarkers (created here)
     pulse        -> pulseIntensity
     secCpu       -> simulatedCpuLoadPct (SIMULATED estimate, see below)
     V            -> COLORS.purple
     applyBleUnits-> window.applyBleUnits (defined here; no prior hook existed)

   HONESTY LABELS (do not remove):
   - Everything here is SIMULATED. No Bluetooth, RF, or sensor connection is
     made or claimed. external_actions_enabled=false is unchanged.
   - `rf_channel` is a synthetic/derived bucket number used only to seed an
     oscillator frequency. It is NOT a measured BLE channel.
   - `rssi_dbm` values are supplied/simulated inputs, NOT live measurements.
   - simulatedCpuLoadPct is an arithmetic estimate from oscillator count and
     pulseIntensity. It is NOT a measured CPU metric.
   - No MAC addresses or real device identifiers appear anywhere in this code.
   ============================================================================ */

/* --- Encapsulated universe: one parent group for the cranial scene --- */
const universeGroup = new THREE.Group();
universeGroup.name = "ENCAPSULATED_CRANIAL_UNIVERSE";
scene.add(universeGroup);
/* Reparent with attach() (three r128 supports Object3D.attach) so each
   object's world transform is preserved exactly; universeGroup sits at the
   origin with identity transform, so local == world coordinates afterwards
   and the existing animate() math (avatarGroup.position, headWorld, particle
   positions) keeps working unchanged. */
[avatarGroup, orbGroup, telemetryParticles].forEach(obj => {
  if (obj && obj.parent !== universeGroup) universeGroup.attach(obj);
});
dataNodes.forEach(n => {
  const grp = n.coreMesh && n.coreMesh.parent;
  if (grp && grp.parent !== universeGroup) universeGroup.attach(grp);
});

/* --- Boundary cage: wireframe icosahedron enclosing the universe --- */
const boundRadius = 26.0;
const boundaryCage = new THREE.Mesh(
  new THREE.IcosahedronGeometry(boundRadius, 2),
  new THREE.MeshBasicMaterial({ color: COLORS.purple, wireframe: true, transparent: true, opacity: 0.08 })
);
boundaryCage.position.set(0, 4.0, 0);
universeGroup.add(boundaryCage);

/* --- Detached time-process signal oscillators (SIMULATED) ---
   Default synthetic units supplied by Erik. rf_channel = synthetic bucket,
   rssi_dbm = simulated value; neither is a live measurement. */
const DEFAULT_BLE_UNITS_SIMULATED = [
  { station_id: "STA_GUANGJI_RF", rf_channel: 17, rssi_dbm: -85 },
  { station_id: "STA_ANONA_IPC_RF", rf_channel: 11, rssi_dbm: -78 }
];
const MAX_OSCILLATOR_UNITS = 32;
let bleUnits = DEFAULT_BLE_UNITS_SIMULATED.slice();
const oscillators = [];
let oscLastPerfMs = performance.now();
let simulatedCpuLoadPct = 0; /* SIMULATED estimate only — not measured CPU */

/* Oscillator markers (SIMULATED): small wireframe octahedra orbiting the
   avatar at head height. Created here because the live build had no
   bleMeshes equivalent. */
const oscMarkerGroup = new THREE.Group();
oscMarkerGroup.name = "OSCILLATOR_MARKERS_SIMULATED";
universeGroup.add(oscMarkerGroup);
const oscMarkers = [];
function rebuildOscillatorMarkers() {
  while (oscMarkers.length) {
    const m = oscMarkers.pop();
    oscMarkerGroup.remove(m);
    m.geometry.dispose(); m.material.dispose();
  }
  oscillators.forEach((osc, i) => {
    const marker = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.14, 0),
      new THREE.MeshBasicMaterial({ color: i % 2 ? COLORS.pink : COLORS.cyan, wireframe: true })
    );
    marker.name = "OSC_MARKER_SIMULATED_" + osc.id;
    oscMarkerGroup.add(marker);
    oscMarkers.push(marker);
  });
}

function rebuildOscillators(units) {
  oscillators.length = 0;
  const list = Array.isArray(units) && units.length ? units.slice(0, MAX_OSCILLATOR_UNITS) : DEFAULT_BLE_UNITS_SIMULATED;
  list.forEach((u, i) => {
    const unit = (u && typeof u === "object") ? u : {};
    /* rf_channel: synthetic/derived bucket only, never a measured channel. */
    const ch = (typeof unit.rf_channel === "number" && Number.isFinite(unit.rf_channel)) ? unit.rf_channel : (i * 7) % 37;
    /* rssi_dbm: supplied/simulated value, never a live measurement. */
    const rssi = (typeof unit.rssi_dbm === "number" && Number.isFinite(unit.rssi_dbm)) ? unit.rssi_dbm : -82;
    const normRssi = Math.max(0.1, Math.min(1.0, (rssi + 95) / 65));
    oscillators.push({
      id: (typeof unit.node_id === "string" && unit.node_id) ? unit.node_id.slice(0, 48) : `OSC_${i + 1}`,
      station: (typeof unit.station_id === "string" && unit.station_id) ? unit.station_id.slice(0, 48) : "STA_UNBOUND_RF",
      channel: ch,
      freqHz: 0.25 + ((ch % 13) * 0.09) + normRssi * 0.4,
      phase: (i * Math.PI) / 2,
      amp: 0.25 + normRssi * 0.75,
      signal: 0
    });
  });
  rebuildOscillatorMarkers();
}

function stepDetachedOscillators() {
  const nowMs = performance.now();
  const dtSec = Math.min(0.1, Math.max(0.001, (nowMs - oscLastPerfMs) / 1000));
  oscLastPerfMs = nowMs;

  if (!oscillators.length) rebuildOscillators(bleUnits);

  let energySum = 0;
  oscillators.forEach((osc, idx) => {
    osc.phase = (osc.phase + 2 * Math.PI * osc.freqHz * dtSec) % (Math.PI * 2);
    osc.signal = Math.sin(osc.phase) * osc.amp;
    energySum += Math.abs(osc.signal);

    const mesh = oscMarkers[idx];
    if (mesh) {
      const orbitR = 1.85 + osc.signal * 0.35;
      const angle = osc.phase + idx * 0.7;
      mesh.position.x = avatarGroup.position.x + Math.cos(angle) * orbitR;
      mesh.position.z = avatarGroup.position.z + Math.sin(angle) * orbitR;
      mesh.position.y = 2.58 + Math.sin(osc.phase * 1.5) * 0.22;
      mesh.rotation.y += dtSec * (1.2 + Math.abs(osc.signal) * 2.5);
    }
  });

  boundaryCage.rotation.y += dtSec * 0.04;

  const meanOsc = oscillators.length ? energySum / oscillators.length : 0;
  const baseCpu = 10 + oscillators.length * 5.5 + pulseIntensity * 12;
  /* SIMULATED estimate for HUD flavour only — not a measured CPU value. */
  simulatedCpuLoadPct = Math.max(0, Math.min(100, +(baseCpu + meanOsc * 18).toFixed(1)));
  const cpuEl = document.getElementById('sim-cpu');
  if (cpuEl) cpuEl.textContent = simulatedCpuLoadPct.toFixed(1) + '% (SIMULATED estimate)';
  const oscEl = document.getElementById('osc-readout');
  if (oscEl) oscEl.textContent = oscillators.length + ' OSC // mean |signal| ' + meanOsc.toFixed(2) + ' (SIM)';
}

/* Review/injection hook: replace the synthetic units from the console, e.g.
     applyBleUnits([{station_id:'STA_EXAMPLE_RF', rf_channel:5, rssi_dbm:-70}])
   Input is validated and capped; values remain SIMULATED labels/buckets —
   this hook reads no device, radio, or network source. Pass [] or nothing
   to restore Erik's two default synthetic units. */
window.applyBleUnits = function(units) {
  bleUnits = (Array.isArray(units) && units.length) ? units.slice(0, MAX_OSCILLATOR_UNITS) : DEFAULT_BLE_UNITS_SIMULATED.slice();
  rebuildOscillators(bleUnits);
  return oscillators.map(o => ({ id: o.id, station: o.station, channel: o.channel, freqHz: +o.freqHz.toFixed(3), amp: +o.amp.toFixed(3), simulated: true }));
};
rebuildOscillators(bleUnits);
