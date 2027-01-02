# Working notes

Radio-controlled hover-and-land prototype: F-35B (easy), Harrier, helicopter (hard). `six-pedals.html` is the whole game apart from three.js.

- `src/flight.js`: the flying and the rules. Tune `CRAFT` (one realistic set of handling per aircraft, and where to add another) and `STAGES` (training legs, storm deck, just fly) at the top. `vector` is the Harrier's two-wing model (stall, wing drop, spin, sideslip roll), `rotorWing` the helicopter (rotor speed, ground effect, translational lift, settling with power, retreating blade stall, autorotation), `wire` the F-35B, which stays protected.
- `node src/regimes.test.cjs` checks each of those regimes happens, and that the spin and engine-off landing can be survived.
- `node src/numbers.test.cjs` is the test pilot: it flies each aircraft to its limits and compares them with published figures (UH-1N, AV-8B, F-35B).
- Real scale throughout. `HUEY`, `JET` and `F35` in `flight.js` hold weights, areas and power. The land past 900 m is made up as you reach it (`H`, `wood`, `roam` in `parts/head.js`).
- The F-35B has two control modes: `wire` (hover mode) and `fighter`, joined by `convert`. The ten seconds it takes is a guess.
- The storm deck job is also in `flight.js`: `SHIP`, `SWELL`, `shipAt` (roll, pitch, heave and the lulls), `seaWind` (gusts, shear, the bad air behind the hangar) and `haul` (the Beartrap cable). The old moving truck job is no longer a stage, though some of its code remains.
- `src/wreck.js`: the bending, breaking and exploding metal (points joined by beams). `node src/wreck.test.cjs` drops both kinds.
- `src/game.js` is put together from `src/parts/` by `python3 src/parts/asm.py` (it is not committed). Edit the parts. It holds: drawing, thumbs, sound, menus, the crash film (`filming`, `explode`), and the F-35B and Huey, which are drawn in code.
- `src/assets.js`: helicopter, truck, paint, trees and ground taken from TC89 by `src/bake.cjs`.
- `node src/build.mjs` rebuilds the page. `node src/bot.test.cjs` has a slow computer pilot fly every job.

Next: a combat mode as its own version, true to each aircraft (landing troops, fire support). Better graphics last.


## v7: combat, first version
- `src/combat.js`: the fight, with no drawing in it. All tuning is in `WAR` at the top. `src/parts/war.js`: guns, tracer, bombs, purple smoke, plastic soldiers, radio lines, aiming mark, Drop button.
- Huey: fly 2.7 km, land in the ring, lever down for nine seconds while eight soldiers hop out, fly home. A computer-flown Harrier makes three bombing runs. Seven holes stop the engine, twelve end it.
- Harrier: eight plain bombs with an aiming circle. F-35B: four bombs that steer themselves, from above 250 m. The other Huey waits in a field until one gun is left, or 200 s.
- `node src/combat.test.cjs 8` flies each aircraft with and without doing its share. Doing nothing should always lose.
- v6 is in `old/v6-numbers`.

## v8: the V-22
- `tiltRotor()` in `src/flight.js`, numbers in `V22`. Thrust comes from engine power and the air through the rotors; the wing (382 sq ft) takes over near 130 kt. Attitude hold in the hover. Coming straight down fast puts one rotor in its own wash and it rolls. Landing with the rotors tilted forward breaks them.
- `node src/v22.test.cjs` compares it with the Navy's figures: 275 kt, 2,320 ft/min, 1,090 ft/min straight up, at 52,600 lb.
- Combat pairs: Huey (8 soldiers) with Harrier, V-22 (24) with F-35B. `CRAFT[].men` marks a carrier.
- v7 is in `old/v7-combat`.

## v9: real shapes, Kuwait, and a steady phone
- **Aircraft are now forged in code**: `src/parts/forge.js` is the kit (sheets, pipes, boxes, wings, smooth corners, glass last), `huey.js` the UH-1N (3,512 triangles), its detail picture and its rotors. `node src/ao.mjs` works out the shading into `ao.js`; run it after any change to a forged shape. The other three aircraft still use the old `shaper()` or the TC89 bake.
- **Paint**: `airpaint.js`. `SCHEME` holds the colours and pattern, so camouflage swaps with one line. Detail picture: red = shade, green = marking, blue = how light the marking is.
- **References**: `refs/` with `CREDITS.tsv` (source and licence). They never go into the game. `src/tools/draw3v.py` traces the drawing in red over our render. Only the public-domain three-view (older single-engine Huey) so far; the UH-1N nose, engine housing and 1991 paint are NOT yet checked against photos. Commons originals come from upload.wikimedia.org (throttled, one per ten minutes), smaller copies from thumb.wikimedia.org (needs allowing).
- **Kuwait**: `kuwait.js`. Smoke is worked out in the vertex shader from a clock, drawn at a third size, laid over the land, then the aircraft goes on top (`lateOn`). A second small picture covers smoke nearer than the aircraft.
- Performance: the old 20 minute run button is gone. Watch mode shows the frame rate and can be left running instead.
- **WebGPU**: `gpu.js`, off to start with, far smoke only. WebGL is the baseline and nothing about play needs WebGPU. The test browser here cannot show a WebGPU canvas, so it was checked through a stand-in (`tools/gpu.cjs`); it has not been seen on a real phone.
- Budget: TC89 battles draw 69,000 to 94,000 triangles in 70 to 87 calls; Six Pedals training 39,000 in 27, Kuwait 14,000 in 13 to 16.

## v10: battlefields
- Menu: battlefields first (Kuwait 1991: Huey, Harrier. Guadalcanal: V-22, F-35B, off the ship), then practice (Training, Storm deck, Just fly over hills or Kuwait) with all four aircraft. `BATTLES`, `PRACTICE` and `who` are in `flight.js`.
- `src/desert.js`: the rules' view of Kuwait: ground, wells, and `WK.smoky()`, which hides aircraft from guns. Six wells are `lo`: their smoke rolls along the ground, as cover. Flying into a flame destroys you.
- Each gun is now 4 draws, not about 40. `deep()` in `kuwait.js` decides whether guns, soldiers and the other aircraft go before or after the far smoke.
- The run measures what the phone offers with nothing drawn (`probing()`), and says who set the pace: you, the phone or the game. The owner's first run (v9, 0.8 min, 29.8 fps, script 7.0 ms) could not tell those apart.
- `node combat.test.cjs 12 kuwait` flies the Kuwait job.

## v11: the Huey measured against photographs
- `src/tools/bundle.py` solves four camera positions and about 24 landmarks together from hand-picked pixels; `back.py` turns outline pixels into metres; `trace.json` holds the red outlines; `over.py`/`same.cjs` draw our model from the same cameras. Sheet: `sheets/huey-against-photos.jpg`. Photos and licences: `refs/`.
- Fit: side and Gulf photos within a few cm for most landmarks; Mombasa is up to 20 cm out along the nose and cabin centre line, so nose width is the least certain dimension. Front and top have no matching photo yet.
- Changes: nose 38 cm shorter and blunt, roof about 15 cm lower, fin lower, deeper boom, tall engine housing with stepped intakes, screens, side blisters, two flush exhausts, wire cutters, roof windows, narrow panel ahead of the cabin door. 4,302 triangles (was 3,512).
- Paint `gw` (`GULF` in `airpaint.js`) copies the 1991 photo's patches. Kuwait uses it until the player picks a paint (`SAVE.picked`). The Harrier wears a generic version until its own round.

## v12: the Harrier measured against photographs
- `src/parts/harrier.js`: AV-8B as in 1991, 5,098 triangles, plus `HNOZ` (nozzles) and `HLEG` (wheels), which are bolted on. Paint `SCHEME.gj` in `airpaint.js` replaces `gw` on jets only.
- Cameras: `src/tools/bundle_h.py` (landmarks, pixels), `cams_h.json`; metres from pixels with `back_h.py` (`back` = plane x, `cut` = any plane); red lines `trace_h.json`, `over_h.py`, `w_h.py`; game renderer from the photo cameras `same_h.cjs`, sheet `sheet_h.py`. The vic1 camera is 685 m away, so the far plane must be past that.
- Photos: day-attack aircraft are vic1 (June 1991), nassau90, side87, form513. fly and mk246 are later (scoop on the fin foot 0.9 m further forward), afsoc has the radar nose. Not checked: underneath, straight from behind.
- `birds.jpg` in `refs/` has a V-22 head-on for the next round. Commons rate limits: ten minutes if an original is asked for (a width above the original's gives the original), thumbs are fine.

## v13: the V-22 measured against a drawing and photographs
- `src/parts/v22.js`: MV-22B, present day. `osprey()` body, `ospreyPod`/`ospreyHub`/`ospreyBlade` bolted on at `NAC`, wheels `VLEG`. Paint `SCHEME.gv`. `gw` is now "Real paint": each aircraft gets its own scheme through `REAL` in `new_a.js`, and it is the default everywhere until the player picks.
- Drawing: Jetijones, CC BY 3.0, must be credited wherever it is shown. Photos: cloud, vmmt204, gas377, birds (public domain). Cameras `cams_v2.json`, sheet `same_v.cjs` then `sheet_v.py`.
- Known gaps: pods a little too fat seen from the front, tail pipe about 30 cm short in one photo though it matches the drawing, no folding, no lit engines, underneath not checked.
- Combat bots not rerun for v13: no rules changed.
- `D.star` draws stars round on every sheet (they were squashed on the Harrier and Huey).

## v14: the F-35B measured against straight views
- `src/parts/lightning.js`, 2,860 triangles. Public-domain straight side, top and front pictures gave dimensions directly (115.3 pixels a metre, `gridf.py`). Three photos checked it: `pose_f.py` finds each camera, `same_f.cjs` then `sheet_f.py` make the sheet. Photo fit is about 7 pixels in 1,900 for two, 13 for the one from below.
- Moving parts: `pipe`, `fan` (big door over a real hole with a fan in it), `LIDS` (small doors on the back, flaps under the belly). They follow `g.conv` in `main.js`.
- Paint `SCHEME.gf`; `D.tape` draws the pale strips over the joints. `shaper()` and the old F-35 are gone, so all four aircraft now use `forge()`.
- Known gaps: wheel bays have no doors, nozzle doors missing, tape fainter than in photographs, wheel positions judged from one photo.

## v15: Guadalcanal and USS Iwo Jima
- Rules in `src/isle.js` (`WG`): coast line, river, runway 2,200 x 45 m, hills, woods, houses (`WG.town`), and the ship at 0,0. `WG.hit` says which part of the ship was flown into. `COASTG` in `src/parts/isle.js` repeats the coast and river formula for the graphics chip, so change both together.
- Drawing in `src/parts/isle.js`: ship, deck markings, sea, sky, trees, buildings, two parked F-35Bs. The land reuses the ground sheets and tree patches in `head.js` through `TER` (`HILLS` or `ISLAND`).
- Ship 257 x 32 m, deck 19.8 m above the water (deck height is from the sister ship Kearsarge). Island, masts and openings are by eye from three photos (`refs/iwo-*`), not measured. The land is made up apart from the runway's size and the order of beach, palms, airport, hills, mountains.
- `node combat.test.cjs 20`: V-22 low 19 of 20, high 0; F-35B bombing 20, only watching 0.
- Views: `src/tools/is.cjs`; switching battlefields and deck crashes: `src/tools/sw.cjs`.
- Close scenes about 45,000 to 60,000 triangles, 25 to 68 draw calls. Not measured on a phone.

## v16: watch mode, seat view, fires behind the aircraft
- Watch: `src/pilot.js` flies all four battles through the same controls (also what `combat.test.cjs` tests). `src/parts/perf.js` runs it: 1x or 3x, drag and pinch, starts again after 7 s, keeps nothing in your records. It replaces the 20 minute run.
- Bots over 20 tries: Huey 16, Harrier 18, V-22 15, F-35B 20. The F-35B's pilot stays in hover mode.
- Seat view: `SEAT` in `src/parts/main.js` (eye position per aircraft).
- Fires over the aircraft: `airMat` was made after `lateOn` ran, so real paint was drawn before the smoke. It now carries the same setting itself. Flames also count as in front only when nearer than the tail.
- The toy wind sock on the aircraft is gone. The one on the practice pad stays.
- Checks: `src/tools/wt.cjs`, `we.cjs`, `fb.cjs`, `mn.cjs`.

## v17, the fight
- `combat.js` `WAR.kinds`: mg (12.7 mm class), aaa (PGZ-95 class, 4 x 25 mm, about 2.5 km), sam (heat seeker, 4 missiles a team). Hit chances, flare odds, bomb spread and crews running away (`WAR.run`) are tuned by feel, not sourced.
- `pilot.js`: V-22 holds out of range until the jets are done, then `wayIn` picks the quiet side. The F-35B converts, bombs in fighter mode at 1,700 m, flies a straight approach and converts back.
- `flight.js`: fighter mode used to turn at half the right rate because of a wrong sign; fixed. Throttle fully back now works as an airbrake.
- `parts/men.js`: people, one instanced mesh bent in the shader. `parts/war.js`: positions, vehicles, ramp, bursts, craters, both bomb sights.
- `tools/ft.cjs` photographs each new thing, `tools/hj.cjs` the easy and hard sights. `combat.test.cjs` takes `TRACE=craft,mode,seconds`.
- Story settled 31 Dec: Guadalcanal is 2031, Kuwait 1991, both the same kind of raid from a ship: take off from the ship, then the long over-the-horizon flight, flown by the computer at 4x (v21; it was a skip button before).
- `refs/geo/`: real Guadalcanal map data (Overture/OpenStreetMap ODbL, ESA WorldCover CC BY 4.0, terrain tiles). Credit in the game when used.

## v18: Guadalcanal 2031 (31 Dec)
- `src/geo.js` is baked by `refs/geo/bake.py` from Overture/OpenStreetMap (ODbL), ESA WorldCover 2021 (CC BY 4.0) and Mapzen terrain tiles. x is west, z is north, origin is the middle of the runway. In the game the island sits at z = OZ (-42000) and the ship at 0,0.
- `src/isle.js` holds the rules (height, coast, rivers, woods, buildings by true outline, `W.lz`, `W.sites`, `FIRES`); `src/parts/isle.js` draws it (painted ground maps, coast texture, `HOLES`, launchers, buildings by km square, smoke `KSI`).
- (v21 replaced `canSkip`/`skipOver` with the trip, see below.) The escort goes for missiles, then radar guns, then machine guns.
- Stress test on an iPhone 13 (31 Dec): 1.2 M extra triangles (got warm), 2,156 running soldiers, 1,139 separate vehicles, 3x sharpness held in Kuwait. The smoke result (3 layers) contradicts the sharpness one, so v18 has a smoke-only retest (`src/parts/stress.js`). Budget chosen: 300,000 to 400,000 triangles.
- Launcher size, crater sizes and which buildings were hit are guesses.

## v19: Kuwait 1991 from USS Nassau (31 Dec)
- `src/desert.js` `WKR` is the raid's world: the same oil field moved to z = KOZ (-42000), a coast 9 km from it, the ship at 0,0. `WK` stays for "Just fly".
- VMA-331's Harriers were aboard USS Nassau (LHA-4) in February 1991 (US Navy history site). The hull is still the Iwo Jima's with a "4" on it, not a measured Tarawa class. The raid itself is invented.
- `src/parts/more.js`: scenery in batches of one shape. Kuwait has a burnt column, scattered tanks and trench lines; Guadalcanal has wrecks round the apron and roads. They are not solid. Counts and places are made up.
- `hullStop` in `main.js`: wreckage no longer passes through the ship's side.
- `node combat.test.cjs 20 kuwait`: Huey 20 and 20 (too easy), Harrier bombing 18, only watching 6. Kuwait about 100,000 triangles, Guadalcanal 150,000 to 240,000.
- Checks: `tools/kp.cjs` (scenery), `ck.cjs`, `cg.cjs` (crashes at the ship), `skk.cjs` (skip in Kuwait).

## v20: cockpits (31 Dec)
- `src/parts/cockpit.js`: `KITS` has one panel per aircraft (size, place relative to the eye, list of instruments). Each instrument has `face` (drawn once) and `live` (redrawn 12 times a second on a canvas). About 0.2 ms a redraw on the build machine.
- Huey dials, Harrier dials plus one green screen and a head-up display clipped to its glass, V-22 four screens plus a standby, F-35B one wide screen plus helmet symbols (`seatHud`).
- v20 panels were from memory. v21 rebuilt them after photos, see below.
- DAS button: hides the aircraft, fades the panel, and tints the picture with a CSS filter on the canvas. Phone cost unmeasured.
- Awareness: from the seat, only the F-35 marks threats that are far, behind smoke or out of view. The others mark them within 1.6 km with a clear line. The Harrier and V-22 warning receivers hear only the radar gun vehicle.
- Checks: `tools/se.cjs` (all four seats, extra script as last argument), `tools/sx.cjs`.

## v21: flown travel and photo-matched cockpits (31 Dec)
- `combat.js`: `TRIP` (cruise, height, hand-back distance, starting speed per aircraft), `tripReady` (within about 25 degrees of the way, fast enough), `tripStart`, `tripStep`, `tripStop`. Bypasses the flight physics. About 6.5 s after it starts the aircraft is moved forward once over empty sea (`w.hop` keeps the wave pattern in place), so the leg takes 20 to 35 s, not minutes. "Take over" hands back at any time, then "Fast travel" restarts it.
- Hand-back: Huey 380 m off the beach, Harrier 1.5 km, V-22 3.3 km, F-35 6.5 km (Guadalcanal's guns are right on the coast).
- `desert.js`: `kuwaitRaid(shore)` makes `WKR` (beach 7 km from the field's middle, Harrier) and `WKH` (1.2 km, Huey). `W.shore` goes to the shaders as a uniform. Haze reaches 6.8 km in Kuwait and 10.5 km on Guadalcanal.
- Tests: `combat.test.cjs` allows 900 s now, because the flight is really flown. 20 or 24 runs: Huey 20/20, Harrier bombing 15/24 (same as the build before), V-22 low 20/20, V-22 high 4/20 (was 18/20: it now arrives inside gun range), F-35B bombing 20/20, watching 0/20.
- `tools/trp.cjs crafts w h [h]`: pictures along the leg, out or home.
- Cockpit photos (reference only, never in the game): AV-8B no. 24, aviationarchives.blogspot.com, factory photo, not public domain. UH-1N DVIDS 7599721 (2023, modernised, so the 1991 dials are inferred). V-22 DVIDS 2584059. F-35 demonstrator DVIDS 5529853, 5529837, 5993318. Which small dial is which on the Harrier and Huey is partly a guess. V-22 outer screens are about a quarter bigger than life.
- v21 bug fixed in v22: on the way home the aircraft first turned round, away from the ship, because the heading home was reversed.

## v22: Kuwait on its real map (31 Dec)
- `refs/kuwait/`: `get.py` (Overture/OpenStreetMap, ODbL), `ele.py` (Mapzen terrain tiles, zoom 12), `bake.py` makes `src/kgeo.js` (140 KB). `roads.json.gz` must be unzipped before `bake.py` runs. x is north, z is east. The middle of the field is 28.9987 N, 48.0210 E, about 59 m above the sea. The Ahmadi ridge at z +5000 is about 107 m. The shore is 14 km east.
- `desert.js`: `landK` (height), `shoreK` (beach), `K0`. `WK` (practice) is the same land with the pad at 0; `WKR` (raid) is in metres above the sea. `WKH` is now the same as `WKR`. Shaders read the same numbers through `KSHG`/`KHG` in `parts/kuwait.js`.
- `parts/kland.js`: tanks at mapped places (height guessed, one in five burnt at random), made-up refinery units inside the real refinery outlines, made-up houses inside the real town outlines, and scrub made on the graphics chip. None of it is solid.
- Left out: every mapped military area (Camp Arifjan was begun in July 1999), the Mina Abdullah storage yards, the industrial blocks west of the coast road, and newer building land. NOT known: which roads and motorway junctions, which tanks, and which town districts are newer than 1991. They are drawn as they are today.
- Wells are NOT mapped in this data, so the burning wells are still in made-up places.
- The refineries were real in 1991: Mina Abdullah built 1958 (KNPC), and all three reported damaged and not working in July 1991 (OGJ), Mina Abdullah worst.
- Trip leg 3 is over the land (`TRIP.land`). Huey time for the third star is now 320 s. About 180,000 triangles.
- 20 runs: Huey 20/20, Harrier bombing 12 to 15 of 20, watching 7 to 11. Pictures: `tools/kr.cjs`.
- Known: the Huey's flight home takes about 90 s even at 4x, because it is 12 km of land before the sea can be cut short.

## v23: guns on the way in, the green path, the map
- `combat.js` `WAR.route`: positions in Kuwait between beach and field, made up. `w.guns` are the four at the field, `w.all` is everybody.
- `reachOf`: how far a post sees you. Low down it is about 60 percent (`lowK`, by feel). Guns, green path and map all use it.
- `route.js`: `wayIs(s)` finds the least visible way in (Dijkstra on 250 m squares, then straightened), with a ceiling per point. Jets choose between 90 m and 1300 m. The F-35B gets none: nothing reaches it.
- 4x stops short of each belt (`TRIP.land`), and at once when anybody can see you (event `spotted`).
- `parts/war.js` `onPath`, `pathHud`, `pathWord`: the green frames, easy mode only. `parts/map.js`: the map. Opening it sets `mode='map'`, and nothing steps.
- Harrier flares 4 to 6, to pay for the longer way in.
- Test: `X="old=>>new" node combat.test.cjs 20 kuwait` tries a change without editing. Tool: `tools/mp.cjs`.

## v24: Shilkas, the menu, Watch everywhere
- Kind `zsu` on the route, two of them: sees through smoke, loses you low down, radar on 15 s of every 24 (`radarOn`), 10 percent chance after each volley that the crew leaves.
- Menu: `PLACES` and `JOB` in `flight.js`. Settings are switches on a page of their own.
- `pilot.js` `trainer`: the computer in Training and on the storm deck. `train.test.cjs` checks it (V-22 training 16 of 20, the rest 20 of 20).

## v25: formation and the ten-minute cap (update 9)
- You fly last of three in both battles. `src/route.js` holds the wingmen: `FLIGHT` (fore/side spacing, hits they can take, Marines), `startFlight`, `wings`, states wait/with/in/set/home/down/gone. Drawn by `newWings`/`drawWings` in `src/parts/war.js` as clones of the parked aircraft.
- Guns prefer the wingmen a little (your own distance counts 1.5 times). Average lost out of 2, 20 computer runs each: Huey 0.8 low, 1.0 high; Harrier 0.3 to 0.6; V-22 0 low, 1.0 high; F-35B 0, because nothing there reaches it.
- `TANK` = 600 s is the whole mission. Warning at 2:00, engines stop at 0:25, over at 0:00. Longest computer run 557 s (Huey, high).
- Three stars for a helicopter now also needs both wingmen home.
- No airfield-holding phase. Tools: `tools/wg.cjs` (formation), `tools/wl.cjs` (landing).
- Known: the wingmen do not avoid buildings, and V-22 Training runs out of time for the computer in 5 of 20.

## v26: the Cobra, sea drones, the radar fight, close-ups (update 10)
- Kuwait has an AH-1W (`CRAFT[4]`, `COBRA`, `cobraArm`, `cobraFire`, `gunner` in `combat.js`; `parts/cobra.js`). You fly and pick, the gunner shoots. While a TOW flies the gun waits, because he steers it with the same sight. Wingmen leave a TOW's target alone.
- Guadalcanal: `WAR.picket` (kinds `boat`, `bsam`) made-up positions between the end of fast travel and the shore. `AIR2`, `bandits`, `odds`, `airWar`: two J-15s by radar only.
- The close one: `glance`, `nineFire`. Seven seconds after the radar fight a third J-15 comes in low, 11.5 km out and 97 to 160 degrees off the nose. The view swings through DAS, time runs at 0.38, one second to lock, seven to fire. AIM-9X are on the outer wing pylons (they do not fit the bays).
- `POD`: belly guns for both jets, used when the bombs are gone. The computer never uses them.
- `parts/kino.js`: close-ups. The whole world slows, so it is the same weapon in the same place. Setting `kKino`.
- Cost, software renderer, so shares only: over Guadalcanal at 2x sharpness about 85 percent of the drawing time follows the number of dots, and Guadalcanal costs about 1.5 to 1.9 times Kuwait. The town's meshes are roughly a quarter to a third, noisy. Our own code is 1.3 ms a frame. `setLevel` climbs to 3x (2.25 times the dots of 2x) whenever the phone keeps up.
- The sea shader ran under the land: it now stops first and is drawn after the ground. Pixel-identical at the airfield view.
- 20 runs: Kuwait Huey 20/20 both ways, Harrier 20 bombing and 14 watching, Cobra 16 to 19. Guadalcanal V-22 20 low, 16 high; F-35B 20 bombing, 0 watching (intended).
- Known: wingmen fly through buildings; V-22 Training 15/20 for the computer; drones, their weapons and their places are made up.

## v27: through the computer's eyes, and a fairer seat (update 11)
- `pilot.js` `eyeOn(s,at,why,hold)`: at every branch the computer pilot writes down the point it is steering by and the rule it has just used. `s.eyeP`. Nothing is guessed afterwards. `WHY=craft,mode node combat.test.cjs 1 kuwait` prints it as a timeline.
- `parts/eyes.js`: `headMove` (Watch gaze, lean into turns, pull towards the landing spot, thumb or J K L glances), `eyesHud` (yellow brackets), `corner` (callouts by the clock, Hard and seat only: missiles, guns with a lock, wingmen going down). The short look at the dials every nine seconds is added by hand; the rest is the pilot's own.
- Seat field of view up from 74 to 88 degrees tall in portrait and 58 to 70 in landscape. In portrait that is still only about 48 degrees wide.
- Hard starts in the seat and keeps its own choice (`SAVE.seatH`), Easy keeps the old one (`SAVE.seatE`). Setting `kHead` turns the moving head off.
- In the seat, touching above the control boxes looks round instead of steering.
- Computer runs: Cobra 48 of 56, Huey low, V-22 low, F-35B and Harrier bombing 10 of 10.

## v28: sharpness stops at 2x
- `TOPL()` in `parts/perf.js`: the climb stops at level 2 (2x) unless `SAVE.sharp` (switch `kSharp`, shown only on screens above 2x). Before, a phone that held 60 climbed to 3x, 2.25 times the dots.
- Not done: easing quality down after some minutes of play. One change at a time, so that the cap can be judged on its own.

## v29: rolls, mast bumping, notching and chaff, and a Hard that is hard (update 12)
- `flight.js`: the rotor's levelling follows the true attitude, so a helicopter can go upside down. The stick loses authority as the rotor unloads. At low g (`s.light`) the tail rotor rolls it right. Fighting that roll fills `s.bump`; full means the rotor leaves (`die` kind `mast`). Full time 0.75 s on Hard, 1.5 s on Easy.
- `regimes.test.cjs` scripts a roll, a loop, a mast bump and the right recovery for the Huey and the Cobra. A loop takes level wings throughout, tops out at 2.5 g and loses 120 to 170 m. Whether a real Huey or Cobra would survive one was not found; do not claim it.
- `combat.js` `DUEL`, `track`, `beamOf`, `chaffNow`: a radar missile has a lock from 1 to 0 (`m.trk`). Side on (the notch) wears it down, chaff only helps in the notch, jamming wears it down slowly. J-15s do the same to yours. Easy drops chaff by itself, Hard needs the button, which replaces Convert while a missile is inside 24 km. All rates are by feel.
- BUG in v26 to v28: `T.jet&&!T.on` deleted every missile aimed at the player's F-35B at launch. Fixed.
- `WAR.hard`: enemy reaction, rate, aim, range and rifles, times a factor per aircraft (`job`). Three J-15s on Hard, two on Easy. `HARD=1 node combat.test.cjs 30 kuwait` tests it.
- Computer pilot, 30 to 40 runs each, best way of flying. Easy: Huey 30/30, Harrier 28/30, Cobra 28/30, V-22 30/30, F-35B 30/30. Hard: Huey 26/40, Harrier 19/40, Cobra 19/40, V-22 13/30, F-35B 19/30. High in a helicopter on Hard: 0.
- The computer pilot no longer drops the lever at speed (it bumped the mast), and stops a fast slow-speed descent early.
- Still true: the wingmen fly through buildings; V-22 Training runs out of time for the computer in 2 to 6 of 20; nothing tested on a phone.

## v30: tilt to look, simpler menu, 57 mm guns, weapon picker (update 13)
- `parts/eyes.js` (end): tilt to look. Asked at the first Fly or Watch on a touch screen (`SAVE.tilt`), switch `kTilt`, `Center` button. It only moves the view. Drag still works. iOS asks permission from the tap. Not tried on a real phone: a test fed it made-up orientation events.
- Menu: place, job, aircraft, Easy/Hard, How to play, Report a problem. Places and things in the brief link to Wikipedia.
- Close-ups never showed for someone with Reduce Motion on, although the switch read on (`CALM`). `kinoSet()` is now what the switch shows and it overrides.
- `s60` (57 mm, radar) on the way in at Kuwait. The Cobra gun does little to it. Shilkas were already there.
- Jets have a `change` button beside Drop (key G). Harrier: four Mk 82 and four Rockeye (`w.cbu`), all unguided. The computer pilot does not choose Rockeye.
- Computer Cobra on Hard lost 12 of 12 by stopping too sharply from speed and losing the rotor's weight. `pilot.js` now asks for at most 9 m/s less than the present speed. After: 7 of 12 Hard, 12 of 12 Easy.
- Computer runs, 12 each, best way. Easy: Huey, Harrier, Cobra, V-22, F-35B all 12. Hard: Huey 5, Harrier 7, Cobra 7, V-22 4, F-35B 7.
- Realism gaps: no radar warning scope, flares are automatic, the F-35B cockpit is not the real touchscreen, the 1991 Harrier day-attack model had no radar.

## v31: Harrier loadout, weapon buttons, eject, Mi-8s (update 14)
- One chip per weapon with what is left (`armChips`), and one release button. Replaces the cycling button (key G still cycles).
- Harrier: three Mk 82, three Rockeye, two AIM-9, gun pod. `heft` in `flight.js` divides thrust by up to 1.5 with six bombs, so it needs a rolling takeoff (about 90 m of deck). Bombs still on at landing are dropped in the sea when the nozzles come down.
- Two `heli` (made-up Iraqi Mi-8) circle near the Kuwait field, Harrier only. AIM-9 or gun. Not needed to win. The computer pilot does not attack them.
- Eject button for both jets once half the holes they can take are used. It ends the battle.
- Computer runs, 8 each. Harrier Easy 8 of 8, Hard 4 of 8. Nothing tried on a real phone.

## v32: T-72s, Cobra weapon priority, F-16 style radar (update 15)
- T-72 geometry baked from TC89 (`parts/t72.js`), four on the way in at Kuwait. Made-up places.
- Cobra: chips TOW, Rockets, Cannon. Automatic choice is TOW for tanks, radar guns and missile crews, rockets (38, to 2,400 m) for the rest, cannon only where neither can point or is left. The computer's way out of its own downwash is in `pilot.js`.
- F-35B: radar page (B-scope, launch ranges, time for own missile) and warning receiver replace the round radar, hit chance and lock bar. Laid out from public F-16 conventions, not a real F-35 screen.
- Computer Cobra: Easy 24 of 24, Hard 16 of 24.

## v33 (update 16): weapons, air combat, cutscene, menu
- Each weapon chip releases its own weapon. The computer Harrier fires Sidewinders at the Mi-8s.
- Seeker tone, SHOOT cue inside no-escape range, CRANK / TURN BACK cue while an AMRAAM still needs the radar. Turn too far away before 18 km and the missile goes blind.
- Manual chaff and flare on Hard in the jets.
- Story: no night bombardment on Guadalcanal; three Ospreys; F-35Bs cover high. Skippable C-130 landing cutscene after a win there.
- Menu follows TC89: pictures drawn from the aircraft models, Fly and Watch above How to play, story underneath.
- Tests: Easy Kuwait 40/40, Guadalcanal V-22 16/16 and F-35B bombing 8/8. Hard Kuwait is about the same as the previous build (Hard Guadalcanal not rerun); computer Huey high approach and "only watching" still win 0/8 on Hard.
- Not modelled: off-boresight AIM-9X outside the one scripted J-15 encounter.

## v34 (update 17): Harrier hard deck in Kuwait
- 10,000 ft floor over land for the player's and computer's Harrier: warning below it, time below shown on the end screen. The scripted support Harrier in the helicopter raids still dives low.
- Bombing from up there: impact search runs longer, the Harrier's bomb spread is 0.4 of before (game choice, so that six bombs can still hit), 4 more minutes of fuel, chase view tilts down.
- Helicopters stay low, as in 1991.
- Computer Harrier over 8 runs: Easy 8/8, Hard 4/8. A Harrier that never bombs (test only) now loses the Hueys: 1/8 Easy, 0/8 Hard.

## v35 (update 18): Settings tidy
- One graphics slider (battery saver, balanced, sharpest) replaces the sharpness, 30 frames and WebGPU switches. Old saved choices carry over.
- WebGPU is used for Kuwait smoke whenever the phone has it, except on battery saver, with WebGL as the fallback. Not checked on a real phone this way.
- The smoke test sits under Testing in Settings.

## v36 (update 19): radar guns and the deck
- `SOVIET_AAA` at the top of `src/combat.js`: published envelopes of Soviet AA guns, for reuse.
- Against the Harrier: Shilka 2,500 m slant and 1,500 m up (published; also 8,200 ft and 4,900 ft). 57 mm 4,000 m slant (its range by eye), stopped at 10,000 ft (game choice, no ceiling found). At its radar range of 6,000 m the computer Harrier won 0 of 8 on Hard.
- The deck is a guide, not a rule: computer pilot and Watch fly above it, Easy gets the path at that height and warnings. Hard says nothing about it.
- Computer over 8 runs, Easy: Huey 8, 8, Harrier 8, Cobra 8. Hard: Huey low 4, high 0, Harrier 7, Cobra 6.

## v37 (update 20): crews survive, less drama
- Removed the radio-control line and the Eject button. Every crash text has the people aboard getting out; a downed Huey or V-22 lets its Marines out.
- Explosions only after a very fast impact (over 45 m/s) or a burning well, and much smaller. Airframes bend and break less. F-35B hit limit 5 to 8, so one missile does not down it.
