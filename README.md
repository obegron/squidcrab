# Squidcrab

A third-person undersea platformer for the browser. No build step: plain ES modules and a vendored copy of three.js. Models, textures and sound are all generated in code.

**[Play in the browser](https://obegron.github.io/squidcrab/)**

    npm start      # http://localhost:5173
    npm test       # proves every gap, cliff and gate in every level can be passed

Needs Node 18+ to serve the files and a browser with WebGL 2.

| | Keyboard and mouse | Gamepad | Touch |
|---|---|---|---|
| Move, look | WASD, mouse | Sticks | Left thumb, drag on the right |
| Jump (twice) | Space | A | Jump |
| Attack | Click or J | X | Attack |
| Special | Right-click or K | B or RT | Special |
| Dash | Shift | Y or LT | Dash |
| Change hero | Q, E | LB, RB | Swap |
| Camera behind hero | R | Press right stick | Double-tap the right side |
| Skills, pause | Tab, Esc | View, Menu | Pause button, top right |

The controls follow whatever you last used. It runs best on recent high-end phones and tablets, because the levels draw millions of triangles a frame. A mid-range Galaxy A52 runs it with Graphics set to Low in Settings. On a phone, hold it sideways for the widest view. Where the browser allows it, the game goes full screen and turns by itself. You can switch that off in Settings.

## The dives

| | Level | Boss | Opens after |
|---|---|---|---|
| 1 | Kelp Forest | The Urchin Baron | |
| 2 | The Tideline | The Bucket King | Kelp Forest |
| 3 | Mangrove Roots | Mudjaw | Kelp Forest |
| 4 | The Drowned Forest | Poraquê | Mangrove Roots |
| 5 | Lantern Reef | Queen Volitans | Mangrove Roots |
| 6 | Deepwater Nine | The Old Roughneck | Lantern Reef |
| 7 | The Cold Trench | Anglermaw | Lantern Reef |

On dry land only the snow crab and the mantis shrimp can walk. A swimmer that reaches the beach is swapped for one of them. On the oil rig, pressure chambers refill hearts and tide and act as checkpoints.

## Where things are

- `src/levels.js`: the seven levels as data, built segment by segment (`walk`, `gap`, `up`, `down`). Positions are metres along the segment, metres right of centre, and height above its start.
- `src/data.js`: jump tuning, heroes, skills, power-ups and hints.
- `src/player.js`, `src/enemies.js`, `src/bosses.js`, `src/bosses2.js`: behaviour. Boss attacks are generators that read top to bottom.
- `src/heroes.js`, `src/flora.js`, `src/wilds.js`: models.
- `src/places.js`, `src/sea.js`, `src/rig.js`: the river and shore scenery, the waves, and the oil rig with its chambers and jets.
- `src/input.js`, `src/touch.js`: every device folded into one set of actions, and the on-screen stick and buttons.
- `src/drift.js`: currents (`stream` along the path, `drift` across it), the lift jelly (`float`) and the razor clam.
- `src/gfx.js`: water, light, particles, post-processing and quality tiers.
- `src/world.js`: turns level data into terrain, platforms and scenery.

Open `/#dev` to get the running game as `sc` in the console, for example `sc.load(2)`.

three.js is MIT licensed. Bagel Fat One and Albert Sans are under the SIL Open Font License. The licences are in `vendor/`.
