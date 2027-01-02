> "Why are there six pedals if there are only four directions?"
>
> Caboose, *Red vs. Blue*, season 1

# Six Pedals (6p4d)

The quote is where the name comes from. This game is not connected with *Red vs. Blue*, Rooster Teeth or *Halo*, and uses none of their art, logos, sounds or characters.

**[Play it](https://contour-interval.github.io/6p4d/)**

A phone game: hover, fly, fight and land real aircraft at real sizes and speeds. `six-pedals.html` is the whole game apart from three.js. Each version up to v28 is its own commit of that file; the source starts at v29. Working notes are in [NOTES.md](NOTES.md), and open items in [TODO.md](TODO.md).

- Build: `npm run build` (needs Node and Python).
- Test: `npm test`, under a minute. `HARD=1 node src/combat.test.cjs 30 kuwait` flies the Hard battle.
- Smoke test in a browser: `npm install`, then `npm run smoke`.
- Reference photos are not in here. `refs/CREDITS.tsv` lists each one with its source and licence. The raw map downloads are left out too; the scripts in `refs/` fetch them.
- The Python scripts in `src/tools/` turn reference photos into measurements. Some have fixed paths.

## Credits and licence

Map data © OpenStreetMap contributors, under the Open Database License, by way of Overture Maps. Land cover: ESA WorldCover 2021, CC BY 4.0. Heights: Mapzen Terrain Tiles. Full list in [THIRD-PARTY.md](THIRD-PARTY.md).

The raids, places of guns and people in them are invented. Unofficial, and not endorsed by any army, unit or manufacturer.

© 2026 Contour Interval. The code is under the [MIT licence](LICENSE). Map data and three.js keep their own terms.
