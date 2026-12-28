// Tuning, heroes, skills and power-ups.
export const JUMP = { gravity: 24, first: 10.6, second: 9.4, speed: 8.4, coyote: .12, buffer: .14 };
/** In salt water you weigh this much of what you do in fresh. */
export const BUOY = .68;

export const HEROES = {
  crab: { name: 'Skadi', kind: 'Snow crab', land: true, color: '#ff8a5c', speed: 8.4, dmg: 1.25, armor: .2, special: 'Anchor Slam', cost: 30, text: 'Tough and heavy. Three-hit pincer combo, then drops like an anchor. It hits hardest right where she lands.' },
  cuttle: { name: 'Sepia', kind: 'Cuttlefish', color: '#c9a2ff', speed: 9, dmg: 1, special: 'Ink Cloak', cost: 35, text: 'Hold jump to hover. Her ink stuns, and nothing can see her inside it. She eats pearls for tide and a little health.' },
  mantis: { name: 'Pavo', kind: 'Mantis shrimp', land: true, color: '#4be3a4', speed: 9.4, dmg: .9, special: 'Cavitation Punch', cost: 35, text: 'Hold special to wind up. The punch boils the water in front of him.' },
  puffer: { name: 'Fugu', kind: 'Pufferfish', color: '#ffd34d', speed: 7.9, dmg: 1, special: 'Puff Up', cost: 40, text: 'Hold special to inflate and float. Hold until he is full, then let go to fire every spine at once.' },
};
/** What one pearl does for Sepia. She gets hers from further off, too: her tentacles do the reaching. */
export const EAT = { tide: 7, hp: .1, reach: 1.3 };
export const HERO_IDS = Object.keys(HEROES);

export const SKILLS = {
  shell: { who: null, name: 'Thicker shell', text: 'One more heart.', max: 3, cost: [30, 60, 110] },
  tide: { who: null, name: 'Tide reserve', text: 'Tide refills 35% faster.', max: 2, cost: [35, 80] },
  current: { who: null, name: 'Swift current', text: 'Dash recovers sooner.', max: 2, cost: [30, 70] },
  sense: { who: null, name: 'Pearl sense', text: 'Pearls drift to you from further away.', max: 1, cost: [25] },
  edge: { who: null, name: 'Sharper edge', text: 'Everything you do hurts 12% more.', max: 3, cost: [120, 180, 260] },
  wind: { who: null, name: 'Second wind', text: 'Once per clam, a blow that would finish you leaves you half a heart.', max: 1, cost: [240] },
  wake: { who: 'crab', name: 'Wide wake', text: 'Anchor Slam reaches half as far again.', max: 1, cost: [45] },
  pincer: { who: 'crab', name: 'Iron pincers', text: 'The third pincer hit deals double.', max: 1, cost: [60] },
  frost: { who: 'crab', name: 'Frost anchor', text: 'Slams freeze small enemies solid.', max: 1, cost: [90] },
  jet: { who: 'cuttle', name: 'Long jet', text: 'Dash further, and twice in the air.', max: 1, cost: [45] },
  cloud: { who: 'cuttle', name: 'Black cloud', text: 'Ink lasts longer and burns.', max: 1, cost: [60] },
  mirror: { who: 'cuttle', name: 'Mirror skin', text: 'Your first hit out of cloak deals triple.', max: 1, cost: [90] },
  coil: { who: 'mantis', name: 'Quick coil', text: 'The punch charges 40% faster.', max: 1, cost: [45] },
  tap: { who: 'mantis', name: 'Double tap', text: 'Every jab lands twice.', max: 1, cost: [60] },
  sono: { who: 'mantis', name: 'Sonic bubble', text: 'A full punch sends a shock down the line.', max: 1, cost: [90] },
  breath: { who: 'puffer', name: 'Big breath', text: 'Floating costs 40% less tide.', max: 1, cost: [45] },
  quills: { who: 'puffer', name: 'Quillstorm', text: 'Twice as many spines.', max: 1, cost: [60] },
  toxin: { who: 'puffer', name: 'Toxin', text: 'Spines keep hurting after they land.', max: 1, cost: [90] },
};

/** What the later bosses leave behind. Always on, and yours from the moment they are beaten. */
export const GIFTS = {
  koi: { name: 'Daruma', text: 'Fall seven times, get up eight. Once in every dive you get straight back up, with two hearts.' },
  atlantis: { name: 'Orichalcum', text: 'Every half a minute, one blow bounces off you.' },
  geode: { name: 'Tuning fork', text: 'Draw pearls from a metre farther away.' },
  shore: { name: 'Bucket lid', text: 'You set out from every clam behind a bubble shield.' },
  river: { name: 'Live wire', text: 'Dash through enemies to shock them, once each.' },
  mekong: { name: 'Queen’s barb', text: 'Dropping on an enemy hurts twice as much and refills some tide.' },
  reef: { name: 'Venom', text: 'The third hit of a combo poisons.' },
  delta: { name: 'Hippo hide', text: 'After a hit, nothing can hurt you for twice as long.' },
  lake: { name: 'Silver scale', text: 'A dash keeps you safe for twice as long. Take a breath between them.' },
  hole: { name: 'Lusca’s breath', text: 'When you have run out of tide, it comes back twice as fast.' },
  rig: { name: 'Brass helmet', text: 'One more heart.' },
  fjord: { name: 'Wolffish tooth', text: 'The third hit of any combo cracks boulders and bites through armour.' },
  trawler: { name: 'Winch spring', text: 'Your dash is ready again much sooner.' },
  tarn: { name: 'Pike’s scale', text: 'Every thirty pearls you pick up heal half a heart.' },
  arctic: { name: 'Cold shoulder', text: 'The third hit of a combo freezes small enemies for a moment.' },
  trench: { name: 'The lantern', text: 'Every pearl is worth two.' },
};
/** Colours for the heroes, earned with full sets of moon shells. */
export const SKINS = [
  { name: 'Natural', need: 0, color: 0xffffff }, { name: 'Moonlit', need: 2, color: 0x9db8ff }, { name: 'Jade', need: 4, color: 0x4fe0a8 }, { name: 'Ember', need: 6, color: 0xff5a3a }, { name: 'Gold', need: 9, color: 0xffc23a },
];

export const POWERS = {
  shield: { name: 'Bubble shield', color: 0x7fe9ff, time: 0, text: 'Takes the next hit for you' },
  fury: { name: 'Riptide', color: 0xff5a4e, time: 14, text: 'Double damage' },
  rush: { name: 'Gulf stream', color: 0x6dff9d, time: 12, text: 'Faster, with endless dashes' },
  magnet: { name: 'Lodestone', color: 0xffcf4a, time: 20, text: 'Pearls come to you, worth double' },
  heart: { name: 'Heart', color: 0xff7d9c, time: 0, text: 'One heart back' },
};

// Shown once each, when first useful. {tokens} become keys or pad buttons.
/** So many friends helped earn one more heart. */
export const KIND = 9;
export const HINTS = {
  rake: 'The gardener is raking. Stand between the teeth and let them pass',
  feed: 'Feeding time. The koi rush to the ring and knock over whatever is in it. That goes for crabs with swords, too',
  crane: 'The crane stabs where you stand. Move, and hit the beak while it is stuck in the gravel',
  heike: 'A Heike crab stands quite still before it cuts. Step off the line, then strike',
  kappa: 'A kappa is guarded by the shell on its back. Jump on its head to spill the water, and it is helpless',
  mirror: 'Hit a bronze mirror to turn it. Lead the sunlight from mirror to mirror, up to the eye above the door',
  topple: 'This column is cracked at the foot. Hit it, and stand clear',
  hoplite: 'Not all of these statues are only statues. Their shields stop you from the front. Step aside from the spear, then strike',
  bull: 'A bronze bull can’t turn while it charges. Get out of the way and let it run into a wall',
  chord: 'Watch the amber crystals. Jump over the wave after the third flash.',
  chart: 'Walk to a ring of light and press {attack} to dive. The tall light shows where to go next, and coloured bubbles mean a treasure for one of you',
  move: '{move} to move, {look} to look around', jump: '{jump} to jump, and again in the water for a second kick',
  attack: '{attack} to attack. Dropping on soft enemies works too', special: '{special} for your special. {swap} changes hero',
  eat: 'Sepia eats pearls. Each one refills some tide and heals her a little, and you still keep it to spend',
  bounce: 'Anemones bounce you. They never run out', dash: '{dash} to dash. Nothing can touch you while you do, but a second one straight after won’t protect you',
  land: 'Only Skadi and Pavo can go ashore. The swimmers wait for you in the water', surf: 'Big waves sweep this beach. Jump them, or get up on a rock',
  sea: 'Back under water. {swap} brings the swimmers in again', stream: 'The river runs hard here. It carries you one way and fights you the other',
  chamber: 'A diver’s pressure chamber. It fills your hearts and tide, then opens the far hatch', jet: 'Burst pipes blow across the deck. Go when they stop for breath',
  drift: 'The current runs sideways here. Lean into it when you jump', lane: 'A fast lane. Jump along it and the water carries you far',
  float: 'This jelly swims up when you stand on it. Get off before it tires', razor: 'Two holes in the sand hide a razor clam. Step back when it stirs, then use it as a step',
  salt: 'Below the shimmering line the water is salt. It holds you up, so you jump higher and further', spike: 'Loose stalactites. When one starts to shake, don’t stand under it',
  hermit: 'This one hides behind its shell. Get round it, drop on it, finish a combo, or wait until it has charged',
  glass: 'Something you can see through lives here. Watch for bubbles and a shadow on the sand',
  cleaner: 'The little blue fish heals the others. Catch it first', gulper: 'A gulper eel. Get out of the way when the mouth opens, then hit it while it is full',
  goblin: 'A goblin shark. The jaws reach further than you think. Step aside, then hit it while they hang out',
  bottles: 'Somebody up there is throwing beer bottles in. Keep off the rings. Once a bottle has landed, jump into its bubbles and they carry you up',
  tin: 'The tin is haunted. Stay out of the red, jump the herrings, and hit the tin while it is wide open',
  crayfish: 'Crayfish block from the front and shoot off backwards. Get behind them, drop on them, or wait until they have pinched',
  perch: 'Perch hunt in packs, but only one of them attacks at a time',
  pike: 'Pike wait among the reeds. When one turns to face you, get out of its line',
  lung: 'A lungfish sleeps under this mound until the rain comes. Jump on it, and it will throw you out of bed instead',
  herd: 'Gnus on their way over. A red line shows where the hooves will come down, and the grass between the lines is safe',
  trunk: 'An elephant is drinking. Step under the trunk while it does, and up you go',
  tiger: 'A tigerfish always bites twice. Step aside, and then once more',
  barbel: 'Whiskers in the mud? There’s a catfish attached. Let it jump, then hit it while it walks home',
  fruit: 'It’s fruit season. Soft fruit fills your tide, and heals you a little. The brown pods hurt when they land, but there are pearls in them. Crack them, or let the tambaqui do it',
  narwhal: 'A narwhal’s tusk stops a blow from the front. Step aside when it charges, then hit it while the tusk is stuck',
  walrus: 'When a walrus rears up, get ready to jump',
  floe: 'The floes sink slowly when you stand on them. The white whales don’t',
  tunnel: 'The seals dug this. It goes all the way down. Walk in if you’d rather slide than jump',
  moray: 'Morays live in these holes. Wait for one to strike, then hit it while it is out',
  mine: 'An old mine. Knock it away from you, and at somebody else', rov: 'A watchman. Stay out of its light, or come at it from behind',
  friend: 'Somebody friendly. Go up to them and press {attack}', want: 'Something is glowing off to the side. It may be what your friend is looking for',
  exit: 'Take your time. Leave through the rising water when you are ready, or pause to go back to any clam',
  trawl: 'Something big is being dragged along the bottom. There is no way round it',
  plant: 'This is where the fish go to become dinner. Get to the bow',
  belt: 'Conveyor belts carry you along. The crates can be ridden',
  chop: 'The lamp turns red before it drops. Wait for it to land, then go. The crew’s walkway is fenced off',
  ice: 'Ice. You start slowly here, and you stop slowly too',
  edge: 'Walk up to the edge and step off. It’s a long way down, and that’s the point',
  sink: 'You sink by yourself. {move} to steer, hold {jump} to spread out and sink slower, tap it to kick up a little',
  crust: 'A thin crust with a hole in it. Glowing weed grows round the way through. Skadi’s slam goes straight through the stone',
  riser: 'Bubbles along the wall lift you. Good for things you have sunk past',
  teeth: 'Loose stone is coming down from above. A red ring shows where it will pass, so don’t be there',
  cloud: 'You can’t see far in here. Follow the pearls',
  breath: 'The hole breathes. It pulls you down for four seconds and blows you up for four. Go through when it breathes in',
  wreck: 'A ship got stuck in here long ago. Drop from hatch to hatch. If one is shut, somebody is guarding it',
  fall: 'It goes fast from here. Steer early',
  overboard: 'The way is clear. Step into the light when you are ready, and jump overboard',
  whirl: 'The river is running out through the floor. When you are done here, let it take you',
  beach: 'Take your time. Step into the light on the sand when you are ready, or pause to go back to any clam',
  road: 'You can drop down here, or stay high: the leaves make a road of their own',
  crack: 'Cracked rock, and something shines inside. Skadi’s slam opens it, and so does a full punch from Pavo',
  ledge: 'Too high to jump. Fugu can float up there: hold {special}',
  search: 'It is looking for you. Wait behind the rocks until the light has gone by. Sepia’s ink hides you too',
  raft: 'Hop the trunks, stay low under the boughs, and step aside for the snags',
  rapids: 'The river has you. Steer round the stones or rest behind them, like the trout do, and hop the trunks',
  slide: 'An empty shell, and it goes all the way down. Walk in if you’d rather slide than jump',
  chute: 'This is where the fish go down. No way round, so in you go. Mind the paddles',
  ride: '{move} to steer up the walls and to go faster. {jump} to hop, {dash} to rush',
  skills: 'You can afford a skill. Press {skills}', slam: 'This one is armoured. Wait for it to tire, then hit hard',
};
