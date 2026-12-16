# Full Sail University — submission email draft

> **How to send this:** Erik sends this himself **from inside his student
> account** (EIRivera@student.fullsail.edu). External mail *to* that address
> is rejected (SMTP 550, verified 2026-12-15), so do not try to deliver this
> to the student inbox from Gmail or any outside account. This document is a
> prepared draft only — **nothing has been sent**, and no admission or
> enrollment status is claimed beyond the student email Erik supplied.
> Attach `omni-lens-cubicle-matrix.zip` if the recipient wants the source
> offline; the live site and repository links below are the primary route.

---

**Subject:** Student project for faculty review — 3D Cybernetic Simulation & Omni-Lens Telemetry (Three.js, Calculus III cubicle matrix)

**Body:**

Hello,

My name is Erik Ivan Rivera (DBA D3M13N 𖤐 CAPSULECRAFT), writing from my
Full Sail University student email, EIRivera@student.fullsail.edu. I would
like to share a browser-based 3D project I built and ask for faculty review
and feedback.

**Project:** 3D Cybernetic Simulation & Omni-Lens Telemetry — Cubicle Matrix
**Live site:** https://supranode00.github.io/D3M13N-CAPSULECRAFT-OMNI-LENS-CUBICLE-MATRIX/
**Source code:** https://github.com/SUPRANODE00/D3M13N-CAPSULECRAFT-OMNI-LENS-CUBICLE-MATRIX

It is an active, operational browser service (no install, no account): a
Three.js scene of a Calculus III coordinate arena with glass cubicles and
telemetry nodes, an articulated cybernetic avatar with a translucent bot
head compartment, a detached omni-lens orb, three camera modes (first-person
POV visor, third-person follow cam, free-roam orb), a live oscilloscope HUD,
and simulated telemetry particle streams flowing from the nodes into the
avatar's head compartment.

A Live-on-Air Alignment panel aligns the simulation with the real world:
a live UTC clock, permission-gated browser geolocation and compass heading,
Network Information API readout, manually entered cell-site fields, and
great-circle distance/initial-bearing math to an operator-entered target.

One design point I would especially value feedback on is honest data-state
labelling: everything in the 3D scene is labelled SIMULATED; only
browser-granted geolocation, orientation, and network values are labelled
LIVE (browser-reported, in-tab only, never transmitted or stored); anything
else reads UNAVAILABLE. Cell-site values are manual fields, blank by
default, because browsers do not expose serving-cell data to web pages.

**Controls:** keys 1/2/3 switch camera modes; drag to orbit; WASD/arrows fly
the orb in Mode 3 (Q/E for height); click the floor in Mode 3 to send the
orb there; the ON-AIR ALIGN button toggles the alignment panel, where
geolocation and compass are enabled only by explicit permission buttons.

The repository README documents the architecture, the data-state table, and
Calculus III / game-development learning notes (parametric Lissajous patrol
path and tangent heading, spherical camera rigs, raycasting click-to-move,
haversine and bearing math).

I would be grateful for any faculty feedback on the simulation design, the
math, or how a project like this could be developed further in a
game-development context. Thank you for your time.

Best regards,
Erik Ivan Rivera
DBA D3M13N 𖤐 CAPSULECRAFT
EIRivera@student.fullsail.edu
