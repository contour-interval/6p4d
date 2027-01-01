# For coding agents

Six Pedals is a hover, fly and fight game for phones, built into one HTML file. `README.md` has the commands. `NOTES.md` is a long working log: search it, don't read it whole.

## Where things are

| Changing | File in `src/` |
|---|---|
| how aircraft fly: handling numbers (`CRAFT`) and training legs (`STAGES`) | `flight.js` |
| the fight: tuning is in `WAR` at the top, no drawing | `combat.js` |
| crashes and breaking metal | `wreck.js` |
| computer pilot, routes | `pilot.js`, `route.js` |
| drawing, controls, sound, menus | `parts/` (`main.js` is the loop and menu) |
| the shape of an aircraft | `parts/huey.js`, `harrier.js`, `v22.js`, `lightning.js`, `cobra.js`; `parts/forge.js` is the kit |
| page and styles | `index.template.html` |

## Rules that are easy to break

- Edit the sources, never `src/game.js` (made by `parts/asm.py`, not committed) or `six-pedals.html` (made by the build, committed).
- A push to `main` publishes `six-pedals.html` as it is. Nothing tests it on the way, so run `npm test` and commit the rebuilt page with the source.
- A new file in `parts/` must be added to `parts/asm.py`.
- After changing a forged shape, run `node src/ao.mjs`.
- `geo.js`, `kgeo.js`, `isle.js`, `assets.js` and `parts/ao.js` are generated data with very long lines. Search them; don't read them.

## Using parts of it elsewhere

Code is MIT. Map data, TC89 ground in `assets.js` and three.js keep their own terms; check `THIRD-PARTY.md` before copying an asset into another project.
