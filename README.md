# The Aether Orrery · Techfest 2026 in 3D


**Live site:** https://nikithabharath11-collab.github.io/techfest-3d/
**Techfest IIT Bombay College Ambassador task:** *Build in 3D*
**Made by:** B Nikitha (B.Tech CSE, VIT Vellore)

## The idea
An **orrery** is the brass clockwork model of the solar system that Renaissance makers loved. Here it becomes a map of Techfest: a glowing aether core at the centre, with five worlds orbiting it. Each world is one part of the fest. When you scroll, the camera swoops from world to world, and every world reacts when you click it.

| # | World | 3D model (built in code) | Click it to… |
|---|---|---|---|
| I | **Robowars** (₹10 lakh prize pool) | Wedge bot with a spinning bar weapon | spin up the weapon and throw sparks |
| II | **TechExpo** (flying cars from The ePlane Company and Hapida Skynex, humanoid robots) | Four-rotor flying car with a glass canopy | do a test hover |
| III | **MUN** | Wireframe globe with orbiting "delegates" | call the session to order (spin and pulse) |
| IV | **Hackathons** | A 3×3×3 cube of blocks | take it apart, then watch it rebuild |
| V | **Keynote lectures** | Radio-telescope dish | send signal rings into the sky |

The prologue shows the whole orrery. The finale pulls up to a top-down view with the dates, venue and a call to action.

## Features
- **3D scroll animation:** scroll position maps to a chapter value. The camera eases between keyframes, holds while you read, and lifts up and out between worlds.
- **Dynamic transitions:** background and fog colour shift for each world (ember for Robowars, teal for TechExpo, and so on). Station halos brighten and labels fade when you arrive.
- **Interactive objects:** raycast hover highlighting, a tooltip and a click action on every world. Clicks also work on touch screens.
- **Look and feel:** ACES tone mapping, a room environment for metal reflections, Unreal bloom on emissive parts, and about 2,200 additive "aether" particles.
- **Responsive:** on phones the field of view widens, panels dock to the bottom, and the camera aims higher so each model sits above the text.
- **No external 3D assets:** every model is made from Three.js primitives (`Box`, `Capsule`, `Lathe`, `Torus`, `Icosahedron`, and others). Labels are drawn on a canvas, so no font files are needed.

## Tech
- [Three.js r160](https://threejs.org) loaded as ES modules from jsDelivr through an import map, so there's no build step.
- `main.js` is organised as: renderer → materials → orrery → station models → particles → camera keyframes → scroll mapping → pointer → loop.
- `?record` in the URL switches to a frame-stepped mode, used only to capture the smooth demo video on a machine without a GPU.

## Run locally
```bash
cd build-3d
python3 -m http.server 8000   # open http://localhost:8000
```
WebGL2 and a modern browser are needed (Chrome, Edge, Firefox or Safari 16+).

## Placeholder content
Keynote speaker names are marked as **placeholder (to be announced on techfest.org)**.

## Credits
Fonts: Syne, JetBrains Mono and Instrument Serif (Google Fonts, OFL). Three.js is MIT-licensed. This is a concept for the CA programme, **not** an official Techfest website.

## Live demo & recording

- Live site: https://nikithabharath11-collab.github.io/techfest-3d/
- Demo recording: https://drive.google.com/file/d/1hq6gj5zpGE66fAvTS001iWg_ul5YoEyb/view

Built by B Nikitha (VIT Vellore), Techfest IIT Bombay College Ambassador.
