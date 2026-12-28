// The music: written tunes, played by small synthesised instruments. Nothing here knows about the game except how hot things are.
const hz = m => 440 * 2 ** ((m - 69) / 12);

/* root, scale, ch: the key and four chords, each two bars long. bpm.
   tune: four motifs of two bars. "step:eighths", step counts up the scale from the root, "." rests. A is 1 2 1 3, B is 4 4 1 3.
   lead, arp: instruments. pat: which chord notes the accompaniment picks. bass: where in two bars (in sixteenths) it plays, and which chord note.
   kit: a letter per drum, one bar of sixteenths each. swing: how late the off beats come. */
const SONG = {
  city: { root: 48, scale: [0, 2, 4, 5, 7, 9, 11], ch: [[0, 7, 11, 16], [-3, 4, 7, 12], [2, 9, 12, 17], [-5, 5, 11, 14]], bpm: 112, swing: .3,
    lead: 'squeeze', arp: 'uke', pat: '..1.2...3.1.2.3.', bass: { 0: 0, 8: 1, 16: 0, 24: 1, 28: 2 }, kit: { k: 'x.......x.......', s: '....x..x....x...', h: '..x...x...x...x.', w: 'x.....x...x.....' },
    tune: ['4:1 5:1 4:2 2:3 1:1 2:4 .:4', '3:1 4:1 5:2 7:3 5:1 4:6 .:2', '6:2 5:1 4:1 2:2 1:2 0:5 .:3', '7:3 6:1 5:2 3:2 4:3 2:1 1:4'] },
  koi: { root: 50, scale: [0, 2, 3, 7, 8], ch: [[0, 7, 12, 15], [-4, 3, 8, 15], [-5, 2, 7, 14], [0, 7, 12, 19]], bpm: 80,
    lead: 'flute', arp: 'harp', pat: '0...1.2...3.2...', bass: { 0: 0, 16: 0, 28: 1 }, kit: { T: 'x.......x..x....', t: '..............x.', w: '....x.......x...' },
    tune: ['5:4 4:1 3:3 2:2 1:4 .:2', '3:3 4:1 5:4 7:2 6:4 .:2', '8:4 7:2 6:2 5:3 4:1 3:4', '4:2 3:2 2:4 1:6 .:2'] },
  ghost: { root: 43, scale: [0, 2, 3, 5, 7, 8, 11], ch: [[0, 7, 12, 15], [-4, 3, 8, 12], [-7, 0, 5, 8], [-5, 2, 7, 11]], bpm: 72, swing: .2,
    lead: 'squeeze', arp: 'bell', pat: '0.....2...1...3.', bass: { 0: 0, 12: 1, 16: 0, 28: 1 }, kit: { T: 'x...............', w: '........x.......' },
    tune: ['4:3 3:1 2:2 1:2 0:6 .:2', '2:3 3:1 4:2 7:2 6:4 .:4', '5:3 4:1 3:2 2:2 1:4 .:4', '4:2 6:2 4:2 1:2 0:6 .:2'] },
  atlantis: { root: 50, scale: [0, 2, 4, 6, 7, 9, 11], ch: [[0, 7, 12, 16], [2, 9, 14, 18], [-3, 4, 9, 12], [-5, 2, 7, 11]], bpm: 96,
    lead: 'zither', arp: 'harp', pat: '0.1.2.3.2.1.2.1.', bass: { 0: 0, 10: 1, 16: 0, 26: 1 }, kit: { T: 'x.....x...x.....', c: '....x.......x...', w: '..x...x...x...x.' },
    tune: ['4:3 5:1 4:2 2:2 3:3 2:1 .:4', '1:2 2:2 3:2 4:2 2:4 .:4', '7:3 6:1 5:2 4:2 5:3 3:1 4:4', '4:2 6:2 8:4 7:2 6:2 4:4'] },
  geode: { root: 51, scale: [0, 2, 3, 5, 7, 9, 10], ch: [[0, 7, 12, 15], [-5, 2, 7, 9], [-2, 5, 10, 14], [0, 7, 14, 15]], bpm: 88,
    lead: 'bell', arp: 'harp', pat: '0..2..3.1..3..2.', bass: { 0: 0, 12: 1, 22: 0 }, kit: { T: 'x...........x...', c: '......x.........', w: '...x......x.....' },
    tune: ['0:3 2:3 4:2 .:2 7:2 6:2 4:2', '3:2 5:1 4:3 1:2 .:2 3:2 4:4', '4:3 2:3 1:2 0:6 .:2', '6:2 7:1 8:3 6:2 .:2 4:3 3:3'] },
  kelp: { root: 50, scale: [0, 2, 4, 7, 9], ch: [[0, 7, 12, 16], [-3, 4, 9, 12], [-7, 0, 5, 9], [-5, 2, 7, 11]], bpm: 92, lead: 'marimba', arp: 'harp', pat: '0.2.1.3.2.1.3.2.', bass: { 0: 0, 12: 1, 16: 0, 28: 1 }, kit: { k: 'x.......x.......', h: '..x...x...x...x.', t: '......x......x..' },
    tune: ['0:2 1:2 2:4 4:3 3:1 2:4', '1:2 2:2 3:4 2:2 1:2 0:4', '3:2 2:2 1:4 0:8', '4:3 5:1 4:4 3:3 2:1 3:4'] },
  shore: { root: 55, scale: [0, 2, 4, 7, 9], ch: [[0, 7, 12, 16], [5, 9, 12, 17], [-3, 4, 9, 12], [-5, 2, 7, 14]], bpm: 104, swing: .3, lead: 'steel', arp: 'uke', pat: '0..23.2.0.23.23.', bass: { 0: 0, 6: 1, 8: 0, 16: 0, 22: 1, 24: 0 }, kit: { k: 'x.....x.x.......', h: 'x.x.x.x.x.x.x.x.', t: '...x..x....x..x.', s: '....x.......x...' },
    tune: ['2:1 .:1 2:1 3:1 4:3 3:1 2:2 1:2 0:3 .:1', '1:1 .:1 1:1 2:1 3:3 2:1 1:2 2:2 1:4', '4:2 3:1 2:1 3:2 1:2 0:6 .:2', '5:3 4:1 5:2 6:2 5:3 4:1 3:4'] },
  mangrove: { root: 48, scale: [0, 3, 5, 7, 10], ch: [[0, 7, 10, 15], [-4, 3, 8, 12], [-2, 5, 10, 14], [-5, 2, 7, 10]], bpm: 80, swing: .2, lead: 'flute', arp: 'kalimba', pat: '0..2..1.3..2..1.', bass: { 0: 0, 10: 1, 16: 0 }, kit: { w: 'x..x..x...x.x...', T: 'x.......x..x....', h: '....x.......x...' },
    tune: ['0:3 1:1 2:6 1:2 0:4', '3:3 2:1 1:4 .:2 1:2 0:4', '1:2 0:2 -1:4 0:8', '4:4 3:2 2:2 3:6 .:2'] },
  river: { root: 45, scale: [0, 2, 4, 6, 7, 9], ch: [[0, 7, 14, 16], [2, 9, 14, 18], [-3, 4, 9, 16], [-5, 2, 11, 14]], bpm: 96, lead: 'flute', arp: 'harp', pat: '0.1.2.3.2.1.3.2.', bass: { 0: 0, 8: 1, 16: 0, 24: 1 }, kit: { k: 'x.......x..x....', h: 'x.xxx.xxx.xxx.xx', t: '....x..x....x...' },
    tune: ['4:2 2:2 0:2 2:2 4:4 5:4', '5:2 4:2 2:4 1:2 2:2 1:4', '4:2 2:2 1:2 2:2 0:8', '6:4 5:2 4:2 5:4 2:4'] },
  mekong: { root: 46, scale: [0, 2, 5, 7, 9], ch: [[0, 7, 12, 14], [-2, 5, 10, 14], [-5, 2, 7, 12], [-3, 4, 9, 14]], bpm: 84, lead: 'zither', arp: 'kalimba', pat: '0...2.3.1...3.2.', bass: { 0: 0, 16: 0, 26: 1 }, kit: { w: 'x...x.x.....x.x.', T: 'x.....x...x.....' },
    tune: ['3:1 4:1 3:2 2:4 1:2 2:2 3:4', '4:1 5:1 4:2 3:4 2:2 1:2 0:4', '2:2 1:2 0:2 1:2 0:8', '5:3 4:1 3:4 4:3 3:1 2:4'] },
  fjord: { root: 50, scale: [0, 2, 4, 6, 7, 9, 11], ch: [[0, 7, 12, 16], [-5, 2, 7, 14], [-3, 4, 9, 16], [2, 9, 14, 18]], bpm: 100, swing: .25, lead: 'fiddle', arp: 'harp', pat: '0..12..30..12.3.', bass: { 0: 0, 6: 0, 12: 1, 16: 0, 22: 0, 28: 1 }, kit: { b: 'x.....x...x.....', h: 'x..xx..xx..xx.x.', s: '....x.......x...' },
    tune: ['0:2 2:1 3:1 4:4 6:2 5:2 4:4', '4:2 5:1 4:1 2:4 1:2 2:2 1:4', '4:2 2:2 1:2 -1:2 0:8', '7:3 6:1 5:4 6:3 5:1 4:4'] },
  trawler: { root: 43, scale: [0, 2, 3, 5, 7, 10], ch: [[0, 7, 12, 15], [0, 7, 10, 14], [-4, 3, 8, 12], [-2, 5, 10, 14]], bpm: 116, swing: .33, lead: 'squeeze', arp: 'uke', pat: '..1.2...3.1.2.3.', bass: { 0: 0, 4: 1, 8: 0, 12: 1, 16: 0, 20: 1, 24: 0, 28: 1 }, kit: { k: 'x...x...x...x...', s: '..x...x...x...x.', w: 'x.....x.....x...', c: '............x...' },
    tune: ['0:2 0:1 2:1 4:4 3:1 2:1 1:2 2:4', '4:2 4:1 5:1 6:4 5:2 4:2 3:4', '2:1 3:1 2:2 1:2 -1:2 0:8', '6:3 5:1 4:2 2:2 3:3 2:1 1:4'] },
  reef: { root: 53, scale: [0, 2, 4, 7, 9, 11], ch: [[0, 7, 11, 16], [-3, 4, 7, 12], [5, 9, 12, 16], [-5, 2, 7, 12]], bpm: 106, swing: .15, lead: 'steel', arp: 'marimba', pat: '0.2.31.20.2.31.2', bass: { 0: 0, 6: 1, 12: 2, 16: 0, 22: 1, 28: 1 }, kit: { k: 'x...x...x...x...', h: '..x...x...x...x.', t: 'x..x..x..x..x.x.', s: '....x.......x...' },
    tune: ['0:1 2:1 3:2 4:2 3:2 2:3 1:1 2:4', '1:1 2:1 3:2 6:2 4:2 3:3 2:1 1:4', '3:2 2:1 1:1 2:2 1:2 0:8', '6:2 7:2 6:1 4:1 3:2 4:2 6:2 3:4'] },
  lake: { root: 52, scale: [0, 2, 4, 6, 7, 11], ch: [[0, 7, 11, 18], [2, 9, 14, 18], [-3, 4, 11, 16], [-5, 2, 7, 14]], bpm: 72, lead: 'bell', arp: 'harp', pat: '0...1...2...3...', bass: { 0: 0, 16: 1 }, kit: { h: '........x.......', T: 'x...............' },
    tune: ['4:4 2:4 1:2 2:6', '5:4 4:4 2:8', '2:4 1:4 0:8', '6:6 5:2 4:8'] },
  tarn: { root: 55, scale: [0, 2, 4, 5, 7, 9, 11], ch: [[0, 7, 12, 16], [-5, 2, 7, 11], [-7, 0, 5, 9], [-3, 4, 9, 12]], bpm: 94, swing: .33, lead: 'squeeze', arp: 'harp', pat: '..12..3...12..3.', bass: { 0: 0, 6: 1, 12: 0, 16: 0, 22: 1, 28: 1 }, kit: { w: 'x.....x.....x...', h: '..x.x...x.x...x.', s: '......x.......x.' },
    tune: ['2:1 3:1 4:3 5:1 4:2 3:1 2:3 4:4', '3:1 4:1 5:3 4:1 3:2 1:4 4:4', '2:2 1:1 0:3 1:2 0:8', '7:3 6:1 5:2 4:4 5:1 4:1 2:4'] },
  delta: { root: 50, scale: [0, 2, 4, 7, 9], ch: [[0, 7, 12, 16], [5, 9, 12, 17], [0, 7, 12, 16], [-5, 2, 7, 14]], bpm: 112, swing: .22, lead: 'flute', arp: 'kalimba', pat: '0.21.3.20.31.2.1', bass: { 0: 0, 6: 1, 10: 0, 16: 0, 22: 1, 26: 2 }, kit: { k: 'x..x..x.x..x..x.', t: '..x..x.x..x..x.x', h: 'x.xxx.xxx.xxx.xx', s: '....x.......x...' },
    tune: ['4:2 3:1 2:1 3:4 2:2 1:2 0:4', '2:2 3:2 4:3 5:1 4:4 3:4', '4:2 3:1 2:1 1:4 0:8', '7:3 5:1 4:4 5:2 4:2 3:4'] },
  arctic: { root: 57, scale: [0, 2, 4, 6, 7, 9, 11], ch: [[0, 7, 11, 16], [2, 9, 14, 18], [-3, 4, 9, 14], [-5, 2, 7, 14]], bpm: 98, swing: .12, lead: 'bell', arp: 'kalimba', pat: '0.23..1.0.32..1.', bass: { 0: 0, 10: 1, 16: 0, 26: 1 }, kit: { h: 'x.xx..x.x.xx..x.', w: '....x.......x...', b: 'x...............' },
    tune: ['4:1 6:1 7:4 6:2 4:4 2:4', '3:1 5:1 6:4 5:2 3:2 1:6', '4:2 2:2 1:4 0:8', '9:3 8:1 7:4 6:2 5:2 4:4'] },
  chart: { root: 52, scale: [0, 2, 4, 5, 7, 9, 11], ch: [[0, 7, 12, 16], [-3, 4, 9, 12], [-7, 0, 5, 9], [-5, 2, 7, 11]], bpm: 100, swing: .16, lead: 'flute', arp: 'uke', pat: '0.2.1.3.0.2.3.1.', bass: { 0: 0, 6: 1, 8: 0, 16: 0, 22: 1, 24: 0 }, kit: { k: 'x.......x.......', h: '..x...x...x...x.', s: '......x.......x.' },
    tune: ['0:2 2:2 4:3 5:1 4:4 2:4', '3:2 4:2 5:3 4:1 3:4 1:4', '4:2 2:2 1:2 2:2 0:8', '7:3 6:1 5:2 4:2 5:4 4:4'] },
  rig: { root: 40, scale: [0, 3, 5, 6, 7, 10], ch: [[0, 7, 12, 15], [0, 6, 12, 15], [-4, 3, 8, 12], [-2, 5, 10, 13]], bpm: 90, swing: .3, lead: 'reed', arp: 'uke', pat: '0.....2...1...3.', bass: { 0: 0, 3: 0, 8: 1, 14: 2, 16: 0, 19: 0, 24: 1, 30: 1 }, kit: { k: 'x.....x.x.......', s: '....x.......x...', c: 'x.....x.....x...', h: '..x...x...x...x.' },
    tune: ['0:1 .:1 0:1 1:1 2:2 3:2 2:2 1:2 0:4', '4:3 3:1 2:4 1:2 0:2 -1:4', '1:2 0:2 -1:2 -2:2 0:8', '5:2 4:2 5:1 6:1 5:2 4:4 .:4'] },
  hole: { root: 50, scale: [0, 2, 3, 5, 7, 10], ch: [[0, 7, 14, 15], [-2, 5, 12, 14], [-4, 3, 10, 12], [-5, 2, 7, 14]], bpm: 84, swing: .08, lead: 'glass', arp: 'harp', pat: '3.2.1.0.3.2.1.0.', bass: { 0: 0, 12: 1, 16: 0, 28: 1 }, kit: { b: 'x.......x.......', w: '......x.......x.' },
    tune: ['7:6 6:2 5:4 4:4', '4:4 3:4 2:6 .:2', '5:3 4:3 3:2 2:8', '0:4 2:4 4:4 5:4'] },
  trench: { root: 43, scale: [0, 1, 5, 7, 8], ch: [[0, 7, 12, 13], [1, 8, 12, 17], [-4, 3, 8, 12], [-2, 5, 8, 13]], bpm: 64, lead: 'glass', arp: 'bell', pat: '0.....2.....3...', bass: { 0: 0, 24: 1 }, kit: { b: 'x.........x.....' },
    tune: ['0:6 1:2 0:8', '3:4 2:4 1:2 0:6', '1:4 -1:4 0:8', '4:6 3:2 2:4 3:4'] },
};
// Two-bar calls in scale degrees. The main tune answers in bars three and seven.
// Pad waveform and cutoff keep the setting audible even between phrases.
const OPENING = {
  city:     ['triangle', 1300, '4:1 5:1 4:2 2:3 .:1 7:2 5:2 4:4'],
  koi:      ['sine', 1050, '5:1 6:1 5:4 .:2 3:2 2:1 1:5'],
  ghost:    ['sine', 640, '4:4 .:2 2:2 1:2 0:4 .:2'],
  atlantis: ['triangle', 1250, '0:2 2:1 4:3 .:2 6:2 5:1 4:1 2:4'],
  geode:    ['sine', 960, '0:3 2:3 4:2 .:2 2:3 0:3'],
  kelp:     ['triangle', 1050, '0:1 2:2 3:1 .:2 4:2 3:3 1:1 2:2 .:2'],
  shore:    ['triangle', 1400, '.:1 2:2 4:1 5:2 4:1 .:2 3:1 2:2 0:2 .:2'],
  mangrove: ['sine', 750, '3:3 2:1 1:2 .:2 0:4 -1:2 .:2'],
  river:    ['triangle', 1300, '0:1 1:1 2:2 4:2 5:1 4:1 3:2 4:4 .:2'],
  mekong:   ['sine', 920, '4:2 5:1 4:1 2:3 .:1 3:1 2:1 1:2 0:3 .:1'],
  fjord:    ['sawtooth', 1050, '0:3 1:1 2:2 4:2 7:3 6:1 4:4'],
  trawler:  ['sawtooth', 820, '0:2 .:1 3:1 4:2 3:2 2:1 1:1 0:2 -1:2 .:2'],
  reef:     ['triangle', 1550, '2:1 .:2 4:1 6:2 5:1 .:2 4:2 2:1 3:2 .:2'],
  lake:     ['sine', 900, '4:3 6:1 7:4 .:2 3:2 2:4'],
  tarn:     ['triangle', 1150, '4:2 2:1 1:1 0:2 .:2 2:2 4:2 5:3 .:1'],
  delta:    ['triangle', 1250, '3:1 4:1 5:2 .:1 3:1 2:2 1:1 2:1 3:3 .:3'],
  arctic:   ['sine', 1650, '7:2 .:1 6:1 4:3 .:1 3:2 2:2 4:4'],
  chart:    ['triangle', 1200, '0:2 2:2 4:3 5:1 7:4 4:2 .:2'],
  rig:      ['sawtooth', 620, '0:3 .:1 0:2 3:2 4:3 1:1 0:2 .:2'],
  hole:     ['triangle', 600, '5:4 4:2 3:2 2:3 1:1 0:4'],
  trench:   ['sine', 450, '1:5 0:3 .:2 -2:4 .:2'],
};
const FORM = [{ arp: 1, bass: 1, lead: 'intro' }, { arp: 1, bass: 1, lead: 'A', kit: 1 }, { arp: 1, bass: 1, lead: 'B', kit: 1 }, { arp: 1, lead: 'c' }, { arp: 1, bass: 1, lead: 'intro', kit: 1 }, { arp: 1, bass: 1, lead: 'A', kit: 1, duet: 1 }, {}];
const FIGHT = [{ bass: 1, kit: 1, lead: 'intro', arp: 1 }, { bass: 1, kit: 1, lead: 'A', stab: 1 }, { bass: 1, kit: 1, lead: 'B', stab: 1, duet: 1 }, { bass: 1, kit: 1, arp: 1, stab: 1 }, { bass: 1, kit: 1, lead: 'A', arp: 1, stab: 1, duet: 1 }];
const ORDER = { intro: [4, 1, 4, 2], A: [0, 1, 0, 2], B: [3, 3, 0, 2], c: [2, -1, 2, -1] }, TURN = [2, 3, 0, 1]; // which motif over which chord. B starts from the third chord
/* An instrument: [times the pitch, loudness, seconds to die away] for each partial. hold: rings as long as the note. a: attack. */
const BAND = {
  marimba: { p: [[1, 1, .7], [3.93, .22, .09], [9.2, .06, .03]], v: .13, wet: .3 }, kalimba: { p: [[1, 1, 1], [2, .12, .5], [5.4, .13, .08]], v: .1, wet: .45 }, harp: { p: [[1, .9, 1.3], [2, .3, .7], [3, .14, .35], [4, .06, .2]], v: .075, wet: .5 },
  uke: { p: [[1, .9, .34], [2, .42, .22], [3, .25, .13], [4, .1, .08]], v: .075, wet: .2 }, steel: { p: [[1, 1, .8], [2.003, .5, .5], [3.01, .2, .25], [4.02, .1, .12]], v: .095, wet: .35 }, zither: { p: [[1, .8, 1.1], [2.001, .5, .7], [3.004, .32, .4], [4.01, .18, .25], [5.02, .1, .15]], v: .08, wet: .4, bend: 1 },
  bell: { p: [[1, 1, 2.6], [2.76, .24, 1.3], [5.4, .09, .5]], v: .085, wet: .8 }, flute: { hold: 1, a: .07, p: [[1, 1], [2, .16], [3, .06]], v: .1, wet: .55, vib: 5, air: .012 }, glass: { hold: 1, a: .5, p: [[1, 1], [1.004, .8], [2.003, .22]], v: .07, wet: .9 },
  fiddle: { hold: 1, a: .06, p: [[1, .7], [1.004, .5]], type: 'sawtooth', lp: 5, v: .06, wet: .4, vib: 7 }, squeeze: { hold: 1, a: .03, p: [[1, .6], [1.007, .6], [2, .2]], type: 'sawtooth', lp: 4, v: .055, wet: .2 }, reed: { hold: 1, a: .04, p: [[1, .8], [3, .2]], type: 'sawtooth', lp: 3, v: .075, wet: .35, vib: 4 },
  horn: { hold: 1, a: .025, p: [[1, .7], [1.006, .6]], type: 'sawtooth', lp: 4.5, v: .06, wet: .25, vib: 3 }, stab: { p: [[1, .7, .22], [1.006, .6, .22]], type: 'sawtooth', lp: 5, v: .045, wet: .25 },
};
export const songs = Object.fromEntries(Object.entries(SONG).map(([k, s]) => [k, { ...s, pad: OPENING[k][0], cutoff: OPENING[k][1], tune: [...s.tune, OPENING[k][2]].map(m => { let at = 0; return m.trim().split(/\s+/).map(x => { const [n, l] = x.split(':'), o = { at, len: +l, n: n === '.' ? null : +n }; at += +l; return o; }); }) }]));

export class Music {
  /** out: dry way out, wet: the reverb, noise: a second or two of it. */
  constructor(c, out, wet, noise) { this.c = c; this.wetOut = wet; this.out = out; this.noise = noise; this.heat = 0; this.id = null; this.boss = false; this.rage = false; }
  play(id, boss = false) {
    if (!songs[id] || (id === this.id && boss === this.boss)) return; const c = this.c, t = c.currentTime, old = this.bus; if (old) { for (const g of [old.dry, old.wet]) { g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + (boss ? .35 : 1.2)); } setTimeout(() => { old.dry.disconnect(); old.wet.disconnect(); }, 2500); }
    const G = to => { const g = c.createGain(); g.connect(to); return g; }; const b = this.bus = { dry: G(this.out), wet: G(this.wetOut) }; b.dry.gain.value = b.wet.gain.value = boss ? .78 : 1; b.kit = G(b.dry); b.kitWet = G(b.wet); b.kitWet.gain.value = .25; b.kit.connect(b.kitWet); b.pans = [-.45, 0, .45].map(v => { if (!c.createStereoPanner) return b.dry; const p = c.createStereoPanner(); p.pan.value = v; p.connect(b.dry); return p; });
    this.id = id; this.boss = boss; this.rage = false; this.heat = 0; this.next = t + (old ? (boss ? .16 : .42) : .1); this.step = 0;
  }
  /** Writes the next `ahead` seconds. */
  update(ahead = .25) {
    if (!this.bus) return; const c = this.c, S = songs[this.id], bpm = this.boss ? Math.min(150, Math.max(122, S.bpm * 1.4)) * (this.rage ? 1.07 : 1) : S.bpm, e = 15 / bpm; if (this.next < c.currentTime - e) this.next = c.currentTime + .05;
    this.bus.kit.gain.setTargetAtTime(this.boss ? .78 : .48 + this.heat * .42, c.currentTime, .8);
    while (this.next < c.currentTime + ahead) { this.write(S, this.step++, Math.max(this.next, c.currentTime + .005), e); this.next += e; }
  }
  write(S, n, t, e) {
    const boss = this.boss, form = boss ? FIGHT : FORM, i = n % 32, chord = Math.floor(n / 32) % 4, sec = Math.floor(n / 128), F = form[sec % form.length], B = F.lead === 'B', ch = S.ch[B ? TURN[chord] : chord], key = S.root + (boss && this.rage ? 2 : 0), base = 60 + ((key % 12) + 12) % 12, last = chord === 3, L = e * 32;
    const at = t + (i % 4 === 2 ? (S.swing || 0) * e * (boss ? .5 : 1.3) : 0) + (boss ? 0 : (Math.random() - .5) * .008), beat = i % 8 === 0 ? 1 : i % 4 === 0 ? .86 : .7, hum = .9 + Math.random() * .2;
    // the bed: soft chords that breathe in and out
    if (i === 0 && !(boss && !F.lead && !F.arp)) this.pad(ch.map(k => key + k), t, L * 1.06, boss ? .55 : F.lead || F.arp ? .8 : 1.15);
    if (F.bass) { if (boss) { if (i % 2 === 0) this.low(key - 12 + ch[0] + (i % 8 === 6 ? 12 : 0), t, e * 1.7, i % 8 ? .16 : .22, 1); } else if (S.bass[i] !== undefined) this.low(key - 12 + ch[S.bass[i]] - (ch[S.bass[i]] > 9 ? 12 : 0), at, e * 7, .2); }
    if (F.arp) { const k = S.pat[i % 16]; if (k !== '.') { let m = key + ch[+k]; while (m < 55) m += 12; this.note(S.arp, m + (i >= 16 && k === '3' && last ? 12 : 0), at, e * 3, beat * hum * (F.lead ? .62 : .85), i % 4 ? 2 : 0); } }
    else if (!F.lead && !boss && i === 8 * (chord % 3)) this.note('bell', base + 12 + (ch[1 + chord % 3] % 12), at, e * 8, .5, chord % 2 * 2); // the pause: one drop at a time
    if (F.stab && (i === 0 || i === 6 || i === 12 || (last && i === 28))) for (const k of ch) { let m = key + k; while (m < 52) m += 12; this.note('stab', m, t, .2, .8, i % 4 ? 2 : 0); }
    if (F.lead && i % 2 === 0) { const q = ORDER[F.lead][chord], m = q < 0 ? null : S.tune[q].find(x => x.at === i / 2); if (m && m.n !== null) {
      const p = this.pitch(S, m.n, ch, m.len >= 3 || m.at % 8 === 0), k = base + (this.boss && base > 66 ? -12 : 0) + p; this.log?.push({ t, m: k, len: m.len, ch: ch.map(x => (x + key) % 12), key });
      this.note(boss && q !== 4 ? 'horn' : S.lead, k, at, m.len * 2 * e * .94, (m.at % 8 === 0 ? 1 : .86) * hum, 1); if (boss && q !== 4) this.note(S.lead, k + 12, at, m.len * 2 * e * .9, .4, 1);
      if (F.duet) { this.note(boss ? 'horn' : S.arp, base + (this.boss && base > 66 ? -12 : 0) + this.pitch(S, m.n - 2, ch, true, p), at, m.len * 2 * e * .94, .5, 0); } } }
    // drums
    if (F.kit || this.heat > .3 || (F.lead === 'intro' && chord > 0)) { const K = S.kit; for (const d in K) if (K[d][i % 16] === 'x' && !(boss && (d === 'k' || d === 's' || d === 'h'))) this.drum(d, at, beat * hum); }
    if (boss) { if ('x..x..x.x..x..x.'[i % 16] === 'x') this.drum('k', t, 1); if (i % 8 === 4 && F.lead !== undefined || i % 16 === 12) this.drum('s', t, 1.3); if (i % (this.rage ? 1 : 2) === 0) this.drum('h', t, beat * .8); }
    if ((F.kit || boss) && last && i >= 26 && i % 2 === 0) this.drum(i < 28 ? 't' : 'T', t, .7 + (i - 26) * .08); // a turn around the drums before the next part
    if (boss && i === 0 && chord === 0) this.drum('b', t, 1.2);
  }
  /** A step of the scale in semitones. Long notes lean on the chord. */
  pitch(S, n, ch, lean, not = null) {
    const N = S.scale.length, f = d => S.scale[((d % N) + N) % N] + 12 * Math.floor(d / N), p = f(n); if (!lean) return p; const set = ch.map(k => ((k % 12) + 12) % 12), ok = x => set.includes(((x % 12) + 12) % 12) && x !== not; if (ok(p)) return p;
    for (let d = 1; d < 7; d++) for (const x of [p - d, p + d]) if (ok(x)) return x; return p;
  }
  env(g, t, a, v, d) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0004, t + a + d); }
  note(kind, m, t, len, vel = 1, pan = 1) {
    const I = BAND[kind], c = this.c, b = this.bus, f = hz(m), g = c.createGain(), w = c.createGain(), v = I.v * vel, end = I.hold ? t + len + .22 : t + .06 + Math.max(...I.p.map(p => p[2])); w.gain.value = I.wet; let into = g;
    if (I.lp) { const q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.setValueAtTime(Math.min(14000, f * I.lp), t); q.frequency.exponentialRampToValueAtTime(Math.min(14000, f * I.lp) * .55, t + Math.min(len, .8) + .05); q.connect(g); into = q; } g.connect(b.pans[pan]); g.connect(w); w.connect(b.wet);
    if (I.hold) { const a = Math.min(I.a, len * .4); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.linearRampToValueAtTime(v * .72, t + Math.max(a + .01, len * .8)); g.gain.linearRampToValueAtTime(0, end); } else g.gain.value = v;
    let vib; if (I.vib && len > .35) { const l = c.createOscillator(); vib = c.createGain(); l.frequency.value = 5.2; vib.gain.setValueAtTime(0, t); vib.gain.setValueAtTime(0, t + .18); vib.gain.linearRampToValueAtTime(I.vib, t + .5); l.connect(vib); l.start(t); l.stop(end); }
    for (const [r, a, d] of I.p) { if (f * r > 15000) continue; const o = c.createOscillator(); o.type = I.type || 'sine'; o.frequency.value = f * r; if (I.bend && len > .5) { o.detune.setValueAtTime(-90, t); o.detune.linearRampToValueAtTime(0, t + .09); } if (vib) vib.connect(o.detune); const q = c.createGain(); if (I.hold) q.gain.value = a; else this.env(q, t, .004, a, d); o.connect(q); q.connect(into); o.start(t); o.stop(I.hold ? end : t + d + .03); }
    if (I.air) this.puff(t, Math.min(len, .5), f * 2.2, 1.4, I.air * vel, g);
  }
  pad(ms, t, L, v) {
    const c = this.c, b = this.bus, q = c.createBiquadFilter(), g = c.createGain(); q.type = 'lowpass'; q.Q.value = .4; q.frequency.setValueAtTime(420, t); q.frequency.linearRampToValueAtTime(this.boss ? 1350 : songs[this.id].cutoff, t + L * .45); q.frequency.linearRampToValueAtTime(420, t + L); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.024 * v, t + Math.min(1.4, L * .3)); g.gain.setValueAtTime(.024 * v, t + L * .7); g.gain.linearRampToValueAtTime(0, t + L); q.connect(g); g.connect(b.dry); g.connect(b.wet);
    for (const m of ms) for (const d of [-7, 7]) { const o = c.createOscillator(); o.type = songs[this.id].pad; o.frequency.value = hz(m); o.detune.value = d; o.connect(q); o.start(t); o.stop(t + L); }
  }
  low(m, t, len, v, hard = 0) { while (m < 31) m += 12; const c = this.c, g = c.createGain(), q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.setValueAtTime(hard ? 900 : 420, t); q.frequency.exponentialRampToValueAtTime(160, t + Math.max(.1, len * .8)); this.env(g, t, .008, v, Math.max(.12, len)); for (const [ty, a, r] of [['triangle', 1, 1], [hard ? 'sawtooth' : 'sine', hard ? .35 : .4, hard ? 1 : 2]]) { const o = c.createOscillator(), k = c.createGain(); k.gain.value = a; o.type = ty; o.frequency.value = hz(m) * r; o.connect(k); k.connect(q); o.start(t); o.stop(t + len + .2); } q.connect(g); g.connect(this.bus.dry); }
  puff(t, d, f, Q, v, to, type = 'bandpass') { const c = this.c, o = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); o.buffer = this.noise; o.loop = true; q.type = type; q.Q.value = Q; q.frequency.value = f; this.env(g, t, .004, v, d); o.connect(q); q.connect(g); g.connect(to); o.start(t, Math.random()); o.stop(t + d + .03); }
  thud(t, f0, f1, d, v) { const c = this.c, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d * .5); this.env(g, t, .003, v, d); o.connect(g); g.connect(this.bus.kit); o.start(t); o.stop(t + d + .03); }
  drum(k, t, v) {
    const K = this.bus.kit; ({
      k: () => { this.thud(t, 125, 44, .24, .36 * v); }, b: () => { this.thud(t, 92, 50, .7, .36 * v); this.puff(t, .09, 420, .7, .07 * v, K); }, t: () => { this.thud(t, 260, 205, .16, .13 * v); this.puff(t, .02, 1800, 1, .03 * v, K); }, T: () => { this.thud(t, 170, 118, .24, .18 * v); this.puff(t, .02, 900, 1, .03 * v, K); },
      s: () => { this.puff(t, .13, 1900, .6, .085 * v, K); this.thud(t, 210, 160, .07, .06 * v); }, h: () => this.puff(t, .05, 6800, 1.1, .045 * v, K, 'highpass'), w: () => { this.thud(t, 830, 800, .06, .085 * v); this.thud(t, 1240, 1210, .035, .035 * v); }, c: () => { this.thud(t, 523, 520, .28, .035 * v); this.thud(t, 1377, 1371, .2, .03 * v); this.puff(t, .03, 4200, 2, .03 * v, K); },
    })[k]?.();
  }
}
