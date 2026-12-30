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

## Two players

Press Start on a controller nobody is using, and player two drops in. Or choose Two players in the menu and pick who holds what: two gamepads, or one gamepad and the keyboard. Play alone, in the same menu, goes back to one.

You share the screen, the pearls and the skills, and never the same hero. On land that leaves the crab and the mantis shrimp. The camera pulls back to fit you both, and whoever falls too far behind floats to the other in a bubble. Run out of hearts and you are in a bubble too, until the other one pops it. The dive only goes back to the clam when both of you are out. Bosses have half as much health again and go after you in turn. Best times are only kept for playing alone.

## The dives

| | Level | Boss | Opens after |
|---|---|---|---|
| 1 | Kelp Forest | The Urchin Baron | |
| 2 | The Tideline | The Bucket King | Kelp Forest |
| 3 | A Long Way from the Sea (bonus) | Nobody | The Tideline |
| 4 | Mangrove Roots | Mudjaw | Kelp Forest |
| 5 | The Drowned Forest | Poraquê | Mangrove Roots |
| 6 | The Mekong Caves | The Riverbed Queen | The Drowned Forest |
| 7 | The Koi Garden (bonus) | Ryū | The Mekong Caves |
| 8 | The Okavango | Mma Kubu | The Drowned Forest |
| 9 | Storfossen | Old Steinbit | The Drowned Forest |
| 10 | The Trawler | Gudrun | Storfossen |
| 11 | The Last Watch (bonus) | Captain Vane | The Trawler |
| 12 | Näckrossjön | Gammelgäddan | Storfossen |
| 13 | Under the Ice | Leonora | Näckrossjön |
| 14 | Lantern Reef | Queen Volitans | Mangrove Roots |
| 15 | Mirror Lake | Old Silver | Lantern Reef |
| 16 | The Blue Hole | Lusca | Mirror Lake |
| 17 | Deepwater Nine | The Old Roughneck | Lantern Reef |
| 18 | Atlantis (bonus) | Talos | Lantern Reef |
| 19 | The Singing Geode (bonus) | Carillon | Under the Ice |
| 20 | The Cold Trench | Anglermaw | All main dives |

On dry land only the snow crab and the mantis shrimp can walk. A swimmer that reaches the beach is swapped for one of them. On the oil rig, pressure chambers refill hearts and tide and act as checkpoints. The Blue Hole has no path at all: you step off the rim and sink 660 metres, steering between ledges, stone columns and sharks and through the decks of a wreck, and a clam wakes as you pass it. In the caves, loose stalactites shake before they fall. Mirror Lake has fresh water lying on salt, and below the line you jump higher and further.

Anglermaw swallowed the lamp that lit the trench, and splinters of it drifted up into other waters. That is the story, and it is told by the game's own models in short scenes you can skip and watch again from the Logbook. Every dive has a friend near the start who asks a favour: three things to find, three cages to break, or a little one to bring home. They wait for you at the last clam.

The Last Watch is a sunken ocean liner with a ghost crew, and there is no path through it. You climb the fallen mast, drop through the broken glass dome onto the grand staircase and find your own way: a dining saloon, a cargo hold, the captain's cabin and an engine room full of black water. Doors want keys, the torn pages of the logbook say what to do, and every mechanism you get running lights another part of the ship. Strike eight bells and the captain comes on deck. Polly, by the captain's door, knows where to go next.

Lantern Reef and the Mekong Caves each have an empty shell you can walk into and slide down instead of taking the cliffs, and Under the Ice has a tunnel that the seals dug. Steer up the walls, hop the ridges and hit the bright strips for speed. Pearls you miss tumble out after you.

There is more than one way along. Where a cliff drops away you can often stay up on a road of leaves instead. Cracked boulders open to Skadi's slam or a full punch from Pavo, and some ledges are so high that only Fugu can float up to them. None of it is needed to finish a dive, but moon shells hide there.

The ground has a say too. Near the end of the Cold Trench lava wells up and hardens into a staircase, on Deepwater Nine a pipe bursts and falls into a bridge, and in Kelp Forest, the Mekong Caves and Mirror Lake boulders come rolling down a slope. Step aside, jump them, or smash them. In the Drowned Forest you ride a raft of logs down a hundred metres of river, and early in the Cold Trench a lamp comes looking for you: stay in the shadow of the rocks. Storfossen is a Norwegian river that washes you along its bed, past stones you can shelter behind and salmon on their way up, and then over a waterfall into the fjord. On the Trawler you are caught in the net, hauled on board, and have to get out through the fish factory: conveyor belts, cutting blades, presses and ice.

The Okavango is a plain in flood. Gnus gallop over it, and you see the legs: a red line shows where they will come down, and the grass between the lines is safe. Zebras, impalas and giraffes come down to drink, an elephant's trunk lifts you when it does, and the mounds in the mud are sleeping lungfish that throw you off. In the Drowned Forest it is fruit season: soft fruit refills tide, Brazil nut pods hold pearls, and the tambaqui want both.

Once in a long while something comes down from above: a fishing lure, or a bird after a fish.

Beating a boss doesn't end the dive. You can stay, go back to any clam from the pause menu to pick up what you missed, and leave through the rising water (a light on the sand, at the Tideline) when you are done.

Some gates have a second wave in hiding. Every boss after Mudjaw leaves a prize that always works from then on, and full sets of moon shells unlock colours for the heroes. The Cold Trench opens after the first fourteen bosses are beaten, and the story ends when Anglermaw is too. After that there are best times to beat, and Rough water: tougher dives where clams don't heal and pearls count double.

Between dives you walk around on a map: a small sea bed with a miniature of every dive. Lit stones lead to the dives that are open, and a tall light marks the next one. Friends you have helped move in there. Four treasures each need one particular hero, and nothing you need to go on is ever behind one. “Choose a dive” is still there as a list.

Näckrossjön is a brown Swedish forest lake with water lilies, crayfish, perch, pike, roach and tench. Somebody in a rowing boat throws beer bottles in: they fill up, sink, and for a few seconds the bubbles carry you up. Halfway through lies an open tin of surströmming, haunted by its own herrings, and you don't get past until they are at peace. None of the heroes should survive in fresh water, and they know it. Under the Ice has slippery floors, belugas to ride on, seals that come and look at you, and penguins from the wrong end of the world. The Cold Trench has real deep-sea fish: gulper eels, tripod fish, goblin sharks, viperfish, hatchetfish and an oarfish.

The Tideline opens a bonus level called A Long Way from the Sea. A gull picks you up, loses you to a crow and drops you in a park in the middle of town. Cross when the green man is lit, and stay out of the shadow of a shoe. Holes in the street lead down to the sewers, which go the same way, and steam lifts you up again. At the fish market the last crossing is closed, so you go round by bus: inside line 2 with the luggage, a dachshund and a ticket inspector, through a playground where you change, and on the roof of line 4 to the harbour. There is no boss and there are no pearls: you only have to get home.

The Mekong Caves open a bonus dive called The Koi Garden. A giant rake is pulled along the path, so stand between its teeth. Koi rush to wherever food lands and knock enemies over, and cranes stab where you stand. The boss leaves itself open every time it falls down the waterfall.

Lantern Reef opens a bonus dive called Atlantis. Hit the bronze mirrors to lead sunlight to the eye above each door. A cracked column falls across the gap when you hit it. Some of the statues are awake. Bulls charge in a straight line, so let them hit a wall.

Under the Ice opens a bonus dive called The Singing Geode. Follow the flashes between crystal banks. Jump over the wave after the third amber flash. The skates fire in fans and the jewel crabs ring like bells. The Geode is optional for the Cold Trench.

Some creatures live in one place only: the snail crab of the Mekong hides behind its shell, Mirror Lake has a fish you can see through, and not every clam in the Cold Trench is a clam. Lantern Reef has morays and a fish that heals the others, and on Deepwater Nine there are old mines to knock about and a robot that keeps watch. Part of the Mekong cave falls in behind you.

Every dive keeps its own checkpoint, so you can leave one half done and come back. The camera turns a little by itself. You can change that, or switch it off, in Settings, where there is also field of view and camera shake. Keys can be changed under Controls.

## Where things are

- `src/levels.js`: the twenty levels as data, built segment by segment (`walk`, `gap`, `up`, `down`). Positions are metres along the segment, metres right of centre, and height above its start.
- `src/data.js`: jump tuning, heroes, skills, power-ups and hints.
- `src/story.js`: everything anybody says, and what each friend asks for. `src/friends.js` has the friends, `src/scene.js` plays conversations and cutscenes, and `src/stage.js` stages the opening and the ending.
- `src/slide.js`: the shell slides and the Trawler's fish chute. `RIDES` lists the bends and what is in the way.
- `src/nooks.js`: the cracked boulders and the signs under Fugu's ledges. `road`, `ledge` and `crack` in `src/levels.js` place them.
- `src/tin.js`: the haunted tin of surströmming (`tin`), a guard with a fight of its own.
- `src/bottle.js`: the beer bottles in Näckrossjön and the crates (`bottles`, and `rock` with `'back'`, in `src/levels.js`).
- `src/events.js`: the lava, the bursting pipe and the boulders (`lava`, `pipe` and `roll` in `src/levels.js`).
- `src/pit.js`, `src/shaft.js`: the Blue Hole. `shaft.js` knows how wide it is and how fast you sink at every depth, and `pit.js` builds the shaft and everything in it. Its level data is `[kind, depth, degrees round the wall, …]`.
- `src/fjord.js`: Storfossen. The river has a sloping surface of its own (`River`), a current with things in it (`rapids`) and the waterfall (`Fall`).
- `src/ship.js`: the Trawler. The ship itself, the net (`Haul`), the blades and presses (`Chop`), the belts (`Belt`), the fenced production lines (`line`) and the jump over the bow (`Overboard`).
- `src/ruins.js`: the temple in the Mekong Caves. Galleries are `ruin` in the level data, towers are the `towers` list, and gateways and railings are listed in the file.
- `src/reef.js`: who lives on Lantern Reef. Every fish there is an outline and a colour rule in `MODEL`. `sc.world.whale()` calls the whale shark.
- `src/chart.js`, `src/spots.js`: the map you walk on, and where everything lies on it.
- `src/deep.js`, `src/tarn.js`, `src/arctic.js`: the creatures of the Cold Trench, and everything in the Swedish lake and under the ice, bosses included.
- `src/delta.js`: the Okavango. The herd (`Runner`, `Herd`), the elephant (`Trunk`), the drinkers (`Sip`), the lungfish (`burrow`), its fish and its boss.
- `src/town.js`: the plan of the city: streets, drains, holes, lanes, lights and clams, as numbers. `src/city.js` builds it, `src/street.js` has what stands in it, `src/bustle.js` what moves (traffic, people, steam, the sweeper), `src/vermin.js` the mice, rats, cockroaches, pigeons and the cat, `src/snatch.js` the gull, the crow and the jump into the sea, `src/bus.js` the bus from the inside and the street that rolls past it, `src/playground.js` the playground and `src/roof.js` the ride on the roof.
- `src/fruit.js`: fruit, nuts and the fish that eat them (`fruit` in the level data).
- `src/whirl.js`: the whirlpool that carries you from the Drowned Forest to the Mekong Caves.
- `src/raft.js`, `src/lamp.js`: the raft ride and the searching light (`raft` and `search`).
- `src/sights.js`: the lure and the diving bird. Try `sc.sights.go('bird')`.
- `src/player.js`, `src/enemies.js`, `src/bosses.js`, `src/bosses2.js`, `src/bosses3.js`, `src/bosses4.js`, `src/bosses5.js`, `src/bosses6.js`: behaviour. `src/locals.js` has the creatures of Lantern Reef and Deepwater Nine. Boss attacks are generators that read top to bottom.
- `src/heroes.js`, `src/flora.js`, `src/wilds.js`: models.
- `src/places.js`, `src/sea.js`, `src/rig.js`: the river and shore scenery, the waves, and the oil rig with its chambers and jets.
- `src/coop.js`: two players. The bubble, and the point between the two that the camera follows. `game.heroes` is everybody, `game.up` everybody not in a bubble, and `game.player` whoever the code running right now is about.
- `src/input.js`, `src/touch.js`: every device folded into one set of actions, and the on-screen stick and buttons.
- `src/drift.js`: currents (`stream` along the path, `drift` across it), the lift jelly (`float`) and the razor clam.
- `src/floors.js`: what lies on the bottom of each dive. `src/audio.js`: all sound (`play(name, loudness, position)` is heard from that position), with the background of each place in `AMB`. `src/music.js`: the music. Each dive has a written tune, a lead instrument and a drum pattern in `SONG`; `FORM` and `FIGHT` say what plays when.
- `src/caves.js`, `src/lake.js`: cave roofs, dripstone, falling stalactites and the cave-in (`cavein`), and the lake with its salt line. Caves are written `roof(height)` … `sky()` in the level data, and `salt` sets the height of the line.
- `src/gfx.js`: water, light, particles, post-processing and quality tiers.
- `src/world.js`: turns level data into terrain, platforms and scenery.

Open `/#dev` to get the running game as `sc` in the console, for example `sc.load(2)`.

three.js is MIT licensed. Bagel Fat One and Albert Sans are under the SIL Open Font License. The licences are in `vendor/`.
