"""Validation suite for the Omni-Lens Cubicle Matrix launch package.

Run: python3 -m pytest tests/ -q   (or: python3 tests/test_project.py)
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

REQUIRED = [
    "index.html",
    "README.md",
    "health.json",
    "manifest.webmanifest",
    "sw.js",
    "CITATION.cff",
    ".gitignore",
    "docs/full-sail-submission.md",
    "universe_osc_patch.js",
    "docs/encapsulated-universe-oscillators.md",
]

PAGES_URL = "https://supranode00.github.io/D3M13N-CAPSULECRAFT-OMNI-LENS-CUBICLE-MATRIX/"
REPO_URL = "https://github.com/SUPRANODE00/D3M13N-CAPSULECRAFT-OMNI-LENS-CUBICLE-MATRIX"


def read(rel):
    return (ROOT / rel).read_text(encoding="utf-8")


def test_required_files_exist():
    for rel in REQUIRED:
        assert (ROOT / rel).is_file(), f"missing {rel}"


def test_index_preserves_simulation():
    html = read("index.html")
    for marker in [
        "CALCULUS III // CUBICLE MATRIX",
        "POV VISOR",
        "FOLLOW CAM",
        "OMNI-LENS ORB",
        "SENSORY STEM WAVEFORM",
        "oscilloscope",
        "headGroup",
        "orbGroup",
        "telemetryParticles",
        "setCameraMode",
        "triggerTelemetryPulse",
        "harvestNearestNode",
        "recallOrbToAvatar",
        "three.min.js",
    ]:
        assert marker in html, marker


def test_honest_state_labels():
    html = read("index.html")
    assert "SIMULATED TELEMETRY" in html
    assert "LIVE (browser-reported" in html
    assert "UNAVAILABLE" in html
    assert "external_actions_enabled=false" in html
    assert "EXTERNAL_ACTIONS_ENABLED = false" in html
    # The old misleading badge must not return.
    assert ">LIVE TELEMETRY<" not in html


def test_alignment_panel_features():
    html = read("index.html")
    for marker in [
        "LIVE-ON-AIR ALIGNMENT",
        "utc-clock",
        "GRANT GEOLOCATION",
        "coarse-toggle",
        "cell-carrier",
        "cell-site",
        "cell-signal",
        "cell-sector",
        "cell-bearing",
        "target-lat",
        "target-lon",
        "DeviceOrientation",
        "requestPermission",
        "navigator.connection",
        "watchPosition",
        "1.778 m",
        "R01L 4179 / SELF-4179",
        "no Bluetooth connection claimed",
    ]:
        assert marker in html, marker
    # Coarse display is the default.
    assert 'id="coarse-toggle" checked' in html
    # Manual cell/target fields ship blank (no prefilled values).
    for field in ["cell-carrier", "cell-site", "cell-signal", "cell-sector",
                  "cell-bearing", "target-lat", "target-lon"]:
        tag = re.search(rf'<input[^>]*id="{field}"[^>]*>', html)
        assert tag, field
        assert "value=" not in tag.group(0), field


def test_no_hardcoded_precise_location_or_secrets():
    # Precise coordinate pairs (4+ decimal places, lat/lon-like) anywhere.
    coord_pair = re.compile(r"-?\d{1,3}\.\d{4,}\s*,\s*-?\d{1,3}\.\d{4,}")
    street = re.compile(r"\b\d{3,6}\s+[A-Z][a-z]+\s+(Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Drive|Dr)\b")
    secret = re.compile(r"(?i)(api[_-]?key|password|passwd|secret|bearer)\s*[:=]\s*['\"][^'\"]+['\"]")
    for rel in REQUIRED:
        text = read(rel)
        assert not coord_pair.search(text), f"precise coordinates in {rel}"
        assert not street.search(text), f"street address in {rel}"
        assert not secret.search(text), f"possible secret in {rel}"


def test_health_json_valid():
    health = json.loads(read("health.json"))
    assert health["status"] == "operational"
    assert health["external_actions_enabled"] is False
    assert health["account_server"] is False
    assert health["data_leaves_tab"] is False
    assert health["site"] == PAGES_URL
    assert health["repository"] == REPO_URL
    assert health["data_states"]["simulation_telemetry"] == "SIMULATED"
    assert health["zenith_axis_reference_m"] == 1.778


def test_manifest_valid():
    manifest = json.loads(read("manifest.webmanifest"))
    assert manifest["start_url"] == "./index.html"
    assert manifest["display"] == "standalone"


def test_service_worker_same_origin_shell_only():
    sw = read("sw.js")
    assert "url.origin !== self.location.origin" in sw
    for shell_file in ["index.html", "manifest.webmanifest", "health.json"]:
        assert shell_file in sw
    assert "geolocation" not in sw.lower()


def test_readme_attribution_and_links():
    readme = read("README.md")
    for marker in [
        "Erik Ivan Rivera",
        "D3M13N 𖤐 CAPSULECRAFT",
        "EIRivera@student.fullsail.edu",
        PAGES_URL,
        REPO_URL,
        "SIMULATED",
        "UNAVAILABLE",
        "external_actions_enabled=false",
    ]:
        assert marker in readme, marker


def test_citation_attribution():
    cff = read("CITATION.cff")
    assert "Rivera" in cff and "Erik Ivan" in cff
    assert "EIRivera@student.fullsail.edu" in cff
    assert PAGES_URL in cff and REPO_URL in cff


def test_full_sail_draft_honest_routing():
    doc = read("docs/full-sail-submission.md")
    assert "Subject:" in doc
    assert "from inside his student" in doc
    assert "550" in doc
    assert "nothing has been sent" in doc
    assert PAGES_URL in doc and REPO_URL in doc
    assert "EIRivera@student.fullsail.edu" in doc


def test_encapsulated_universe_oscillators():
    html = read("index.html")
    patch = read("universe_osc_patch.js")
    doc = read("docs/encapsulated-universe-oscillators.md")
    # Single injection: the universe group is constructed/named exactly once.
    assert html.count('universeGroup.name = "ENCAPSULATED_CRANIAL_UNIVERSE"') == 1
    assert html.count("const universeGroup") == 1
    assert html.count("const boundaryCage") == 1
    # Stepped exactly once per frame, and that call sits inside animate().
    assert html.count("stepDetachedOscillators();") == 1
    animate_body = html[html.index("function animate(){"):]
    assert "stepDetachedOscillators();" in animate_body
    # Integrated before the clock/animate section.
    assert html.index("ENCAPSULATED_CRANIAL_UNIVERSE") < html.index(
        "const clock=new THREE.Clock();")
    # Erik's default synthetic units and exact formulas, in page and patch.
    for text in (html, patch):
        for marker in [
            "STA_GUANGJI_RF", "STA_ANONA_IPC_RF",
            "rf_channel: 17, rssi_dbm: -85", "rf_channel: 11, rssi_dbm: -78",
            "(rssi + 95) / 65", "0.25 + ((ch % 13) * 0.09) + normRssi * 0.4",
            "(i * Math.PI) / 2", "0.25 + normRssi * 0.75",
            "Math.min(0.1, Math.max(0.001,", "1.85 + osc.signal * 0.35",
            "2.58 + Math.sin(osc.phase * 1.5) * 0.22",
            "boundaryCage.rotation.y += dtSec * 0.04",
            "window.applyBleUnits", "MAX_OSCILLATOR_UNITS = 32",
            "universeGroup.attach", "simulatedCpuLoadPct",
        ]:
            assert marker in text, marker
    # Honest synthetic labelling everywhere it matters.
    for text in (html, patch, doc):
        assert "SIMULATED" in text
        assert "NOT a measured BLE channel" in text or \
            "not a measured BLE channel" in text
    assert "NOT live measurements" in html
    assert "not a measured CPU" in patch
    assert 'id="osc-readout"' in html and 'id="sim-cpu"' in html
    assert "SIMULATED estimate" in html
    # No MAC addresses, no stale pasted globals, boundary unchanged.
    mac = re.compile(r"\b(?:[0-9A-Fa-f]{2}[:-]){5}[0-9A-Fa-f]{2}\b")
    assert not mac.search(html) and not mac.search(patch)
    for stale in ["new T.Group", "bleMeshes[", "secCpu =", "av.position"]:
        assert stale not in html, stale
    assert "EXTERNAL_ACTIONS_ENABLED = false" in html


if __name__ == "__main__":
    tests = [(n, f) for n, f in sorted(globals().items())
             if n.startswith("test_") and callable(f)]
    failures = 0
    for name, fn in tests:
        try:
            fn()
            print(f"PASS {name}")
        except AssertionError as exc:
            failures += 1
            print(f"FAIL {name}: {exc}")
    print(f"{len(tests) - failures}/{len(tests)} tests passed")
    raise SystemExit(1 if failures else 0)
