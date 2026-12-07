/* Gomitolo — libreria di modelli pronti (pupazzi e schemi originali) */
'use strict';

function P(shape, name, w, hh, pos, o = {}) { return Object.assign(Toy.newPart(shape), { name, w, h: hh, pos, rot: o.rot || [0, 0, 0] }, o, { id: uid() }); }
const BROWN = '#A8744F', BEIGE = '#E8CFA8', BLACK = '#222222', WHITE = '#FFFFFF', CREAM = '#F3EBDD';

const TOY_TEMPLATES = [
  { id: 'orso', name: T('Orsetto', 'Teddy bear'), desc: T('Il classico, perfetto per iniziare', 'The classic, perfect to start'), make: () => [
    P('uovo', T('Corpo', 'Body'), 9, 10.5, [0, 5.25, 0], { color: BROWN }),
    P('sfera', T('Pancia', 'Belly'), 6, 6.5, [0, 5, 3.6], { color: BEIGE, d: 0.35 }),
    P('sfera', T('Testa', 'Head'), 8.6, 8, [0, 13.8, 0], { color: BROWN }),
    P('sfera', T('Muso', 'Muzzle'), 3.8, 3, [0, 12.9, 3.5], { color: BEIGE, d: 0.65 }),
    P('sfera', T('Orecchio', 'Ear'), 3, 2.8, [2.9, 17.2, -0.3], { color: BROWN, d: 0.45, mirror: true }),
    P('capsula', T('Braccio', 'Arm'), 2.6, 6, [4.3, 7.4, 0.8], { color: BROWN, rot: [0, 0, 28], mirror: true, openTop: true }),
    P('capsula', T('Gamba', 'Leg'), 3, 5, [2.3, 1.6, 2], { color: BROWN, rot: [-80, 0, 0], mirror: true, openTop: true }),
    P('occhio', T('Occhio', 'Eye'), 0.9, 0.9, [1.5, 14.6, 3.7], { mirror: true }),
    P('naso', T('Naso', 'Nose'), 1.1, 1.1, [0, 13.3, 4.7], { color: BLACK })] },
  { id: 'coniglio', name: T('Coniglietto', 'Bunny'), desc: T('Orecchie lunghe e codina', 'Long ears and a fluffy tail'), make: () => [
    P('uovo', T('Corpo', 'Body'), 8, 9.5, [0, 4.75, 0], { color: CREAM }),
    P('sfera', T('Testa', 'Head'), 7.5, 7, [0, 12.4, 0], { color: CREAM }),
    P('capsula', T('Orecchio', 'Ear'), 2.4, 7.5, [1.6, 18.2, -0.3], { color: CREAM, d: 0.45, rot: [0, 0, -10], mirror: true, openTop: false }),
    P('capsula', T('Braccio', 'Arm'), 2.2, 5, [3.6, 6.6, 0.8], { color: CREAM, rot: [0, 0, 25], mirror: true, openTop: true }),
    P('capsula', T('Gamba', 'Leg'), 2.8, 4.5, [2.1, 1.4, 1.8], { color: CREAM, rot: [-80, 0, 0], mirror: true, openTop: true }),
    P('sfera', T('Codina', 'Tail'), 2.4, 2.4, [0, 2.8, -3.9], { color: WHITE }),
    P('occhio', T('Occhio', 'Eye'), 0.8, 0.8, [1.3, 13, 3.3], { mirror: true }),
    P('naso', T('Naso', 'Nose'), 0.8, 0.8, [0, 12.1, 3.75], { color: '#F2A7B5' })] },
  { id: 'gatto', name: T('Gattino', 'Kitten'), desc: T('Con la coda a righe', 'With a striped tail'), make: () => [
    P('uovo', T('Corpo', 'Body'), 8.5, 9.5, [0, 4.75, 0], { color: '#9A9A9A' }),
    P('sfera', T('Testa', 'Head'), 8, 7.4, [0, 12.6, 0], { color: '#9A9A9A' }),
    P('cono', T('Orecchio', 'Ear'), 2.8, 2.8, [2.3, 16.2, 0], { color: '#9A9A9A', d: 0.5, rot: [0, 0, -15], mirror: true }),
    P('sfera', T('Muso', 'Muzzle'), 3.4, 2.4, [0, 11.8, 3.3], { color: WHITE, d: 0.6 }),
    P('capsula', T('Braccio', 'Arm'), 2.4, 5.5, [4, 6.6, 0.9], { color: '#9A9A9A', rot: [0, 0, 26], mirror: true, openTop: true }),
    P('capsula', T('Gamba', 'Leg'), 2.8, 4.5, [2.2, 1.4, 1.9], { color: WHITE, rot: [-80, 0, 0], mirror: true, openTop: true }),
    P('capsula', T('Coda', 'Tail'), 1.8, 9, [1.8, 4.2, -4.6], { color: '#9A9A9A', color2: '#4A4A4A', stripe: 3, rot: [-55, 0, -25], openTop: true }),
    P('occhio', T('Occhio', 'Eye'), 0.9, 0.9, [1.5, 13.2, 3.55], { mirror: true }),
    P('naso', T('Naso', 'Nose'), 0.7, 0.7, [0, 12.2, 4.25], { color: '#F2A7B5' })] },
  { id: 'pinguino', name: T('Pinguino', 'Penguin'), desc: T('Pancia bianca e becco', 'White belly and a beak'), make: () => [
    P('uovo', T('Corpo', 'Body'), 9, 12, [0, 6, 0], { color: BLACK }),
    P('sfera', T('Pancia', 'Belly'), 7, 9, [0, 5.6, 3.6], { color: WHITE, d: 0.35 }),
    P('sfera', T('Testa', 'Head'), 7.4, 7, [0, 14.4, 0], { color: BLACK }),
    P('sfera', T('Faccia', 'Face'), 5, 4.2, [0, 14.2, 3], { color: WHITE, d: 0.3 }),
    P('cono', T('Becco', 'Beak'), 1.6, 1.8, [0, 13.6, 3.95], { color: '#E9B44C', d: 0.6, rot: [90, 0, 0] }),
    P('capsula', T('Ala', 'Wing'), 2.4, 7, [4.4, 7.6, 0], { color: BLACK, d: 0.4, rot: [0, 0, 15], mirror: true, openTop: true }),
    P('sfera', T('Zampa', 'Foot'), 2.6, 1.1, [1.7, 0.55, 2.6], { color: '#E9B44C', mirror: true }),
    P('occhio', T('Occhio', 'Eye'), 0.8, 0.8, [1.2, 14.9, 3.4], { mirror: true })] },
  { id: 'fantasma', name: T('Fantasmino', 'Little ghost'), desc: T('Sagoma disegnata a mano', 'Hand-drawn outline'), make: () => [
    P('profilo', T('Corpo', 'Body'), 9, 12, [0, 6, 0], { color: WHITE, prof: [1, 0.96, 0.9, 0.9, 0.85, 0.66, 0.35] }),
    P('capsula', T('Braccino', 'Little arm'), 2, 4, [4.3, 6.4, 0.6], { color: WHITE, rot: [0, 0, 62], mirror: true, openTop: true }),
    P('occhio', T('Occhio', 'Eye'), 1, 1, [1.4, 8.4, 3.65], { mirror: true }),
    P('sfera', T('Guancia', 'Cheek'), 1.2, 0.8, [2.3, 7.4, 3.2], { color: '#F2A7B5', d: 0.4, mirror: true })] },
  { id: 'fungo', name: T('Funghetto', 'Mushroom'), desc: T('Cappello a pois', 'Polka-dot cap'), make: () => [
    P('cilindro', T('Gambo', 'Stem'), 5, 6, [0, 3, 0], { color: CREAM }),
    P('cupola', T('Cappello', 'Cap'), 10, 5, [0, 7.8, 0], { color: '#C2603F' }),
    P('sfera', T('Pois', 'Dot'), 1.8, 1.8, [0, 9, 3.3], { color: WHITE, d: 0.35, rot: [-45, 0, 0] }),
    P('sfera', T('Pois laterale', 'Side dot'), 1.8, 1.8, [3.3, 9, 0], { color: WHITE, d: 0.35, rot: [-45, 90, 0], mirror: true }),
    P('sfera', T('Pois dietro', 'Back dot'), 1.8, 1.8, [0, 9, -3.3], { color: WHITE, d: 0.35, rot: [-45, 180, 0] }),
    P('occhio', T('Occhio', 'Eye'), 0.8, 0.8, [0.9, 4.4, 2.45], { mirror: true })] },
  { id: 'polpo', name: T('Polpetto', 'Octopus'), desc: T('8 tentacoli, 4 coppie specchiate', '8 tentacles, 4 mirrored pairs'), make: () => {
    const l = [P('uovo', T('Testa', 'Head'), 8, 8.5, [0, 8, 0], { color: '#8C5A7A' })];
    [22.5, 67.5, 112.5, 157.5].forEach((a, i) => { const r = a * Math.PI / 180; l.push(P('capsula', T('Tentacolo ', 'Tentacolo ') + (i + 1), 1.8, 6, [+(2.6 * Math.sin(r)).toFixed(2), 2.6, +(2.6 * Math.cos(r)).toFixed(2)], { color: '#8C5A7A', rot: [-45, a, 0], mirror: true, openTop: true })); });
    l.push(P('occhio', T('Occhio', 'Eye'), 1, 1, [1.5, 8.8, 3.6], { mirror: true }));
    return l; } },
  { id: 'dino', name: T('Dinosauro', 'Dinosaur'), desc: T('Con coda e spuntoni', 'With tail and spikes'), make: () => [
    P('uovo', T('Corpo', 'Body'), 8.5, 10, [0, 5.5, 0], { color: '#4F7A4B' }),
    P('sfera', T('Pancia', 'Belly'), 5.5, 7, [0, 5, 3.7], { color: '#E8CFA8', d: 0.35 }),
    P('capsula', T('Testa', 'Head'), 6, 8, [0, 12.6, 1.2], { color: '#4F7A4B', rot: [90, 0, 0] }),
    P('cono', T('Coda', 'Tail'), 5, 9, [0, 3.2, -5], { color: '#4F7A4B', rot: [-110, 0, 0], openBottom: true }),
    P('capsula', T('Braccino', 'Little arm'), 1.6, 3, [3, 8, 2.2], { color: '#4F7A4B', rot: [-60, 0, 20], mirror: true, openTop: true }),
    P('capsula', T('Zampa', 'Foot'), 3.2, 4, [2.4, 2, 0.6], { color: '#4F7A4B', mirror: true, openTop: true }),
    P('cono', T('Spuntone', 'Spike'), 1.8, 2, [0, 15.2, 0.2], { color: '#E9B44C', d: 0.4 }),
    P('cono', T('Spuntone 2', 'Spike 2'), 1.8, 2, [0, 8.6, -3.6], { color: '#E9B44C', d: 0.4, rot: [-50, 0, 0] }),
    P('cono', T('Spuntone 3', 'Spike 3'), 1.8, 2, [0, 5.4, -4.4], { color: '#E9B44C', d: 0.4, rot: [-90, 0, 0] }),
    P('occhio', T('Occhio', 'Eye'), 0.9, 0.9, [1.6, 14.2, 3.9], { mirror: true })] },
  { id: 'alieno', name: T('Alieno', 'Alien'), desc: T('Testone e antenne', 'Big head and antennae'), make: () => [
    P('sfera', T('Testa', 'Head'), 9, 8, [0, 11.6, 0], { color: '#9BC53D' }),
    P('capsula', T('Corpo', 'Body'), 5, 6, [0, 4.2, 0], { color: '#9BC53D' }),
    P('capsula', T('Antenna', 'Antenna'), 0.7, 3, [1.4, 16.4, 0], { color: '#9BC53D', rot: [0, 0, -20], mirror: true, openTop: true }),
    P('sfera', T('Pallina', 'Ball'), 1.4, 1.4, [2, 17.9, 0], { color: '#D45D79', mirror: true }),
    P('capsula', T('Braccio', 'Arm'), 1.6, 4.5, [3, 4.8, 0.4], { color: '#9BC53D', rot: [0, 0, 35], mirror: true, openTop: true }),
    P('capsula', T('Gamba', 'Leg'), 1.8, 3.5, [1.3, 1.3, 0], { color: '#9BC53D', mirror: true, openTop: true }),
    P('occhio', T('Occhio', 'Eye'), 1.7, 1.7, [1.8, 12.2, 3.6], { mirror: true })] },
  { id: 'omino', name: T('Personaggio base', 'Base character'), desc: T('Stile videogioco: cambia i colori ed è il tuo eroe', 'Video-game style: change the colours and it\'s your hero'), make: () => [
    P('cilindro', T('Testa', 'Head'), 7, 6.5, [0, 13.75, 0], { color: BEIGE }),
    P('cupola', T('Capelli', 'Hair'), 7.4, 2.8, [0, 17, 0], { color: '#6E4A32', openBottom: true }),
    P('cilindro', T('Corpo', 'Body'), 6.5, 6.5, [0, 7.4, 0], { color: '#C2603F' }),
    P('cilindro', T('Braccio', 'Arm'), 2.4, 6, [4.5, 7.4, 0], { color: '#C2603F', mirror: true, openTop: true }),
    P('cilindro', T('Gamba', 'Leg'), 2.8, 4.4, [1.6, 2.2, 0], { color: '#3D6B8C', mirror: true, openTop: true }),
    P('occhio', T('Occhio', 'Eye'), 0.9, 0.9, [1.3, 14.3, 3.5], { mirror: true })] },
  { id: 'palla', name: T('Forma libera', 'Free form'), desc: T('Parti da una sfera e costruisci tu', 'Start from a sphere and build your own'), make: () => [P('sfera', T('Sfera', 'Sphere'), 8, 8, [0, 4, 0], { color: '#7EC4CF' })] }
];

function pix(rows, map) {
  const keys = Object.keys(map), w = Math.max(...rows.map(r => r.length));
  const cells = []; rows.forEach(r => { for (let x = 0; x < w; x++) cells.push(Math.max(0, keys.indexOf(r[x] || keys[0]))); });
  return { w, h: rows.length, cells, palette: keys.map(k => ({ c: map[k][0], n: map[k][1] })), flat: true };
}
const CHART_TEMPLATES = [
  { id: 'cuore', name: T('Cuore', 'Heart'), desc: T('13 × 11 · 2 colori', '13 × 11 · 2 colours'), make: () => pix([
    '..XX.....XX..', '.XXXX...XXXX.', 'XXXXXX.XXXXXX', 'XXXXXXXXXXXXX', 'XXXXXXXXXXXXX', '.XXXXXXXXXXX.', '..XXXXXXXXX..', '...XXXXXXX...', '....XXXXX....', '.....XXX.....', '......X......'],
    { '.': ['#F3EBDD', T('Panna', 'Cream')], X: ['#B3261E', T('Rosso', 'Red')] }) },
  { id: 'fantasma', name: T('Fantasmino pixel', 'Pixel ghost'), desc: T('14 × 14 · 4 colori', '14 × 14 · 4 colours'), make: () => pix([
    '.....WWWW.....', '...WWWWWWWW...', '..WWWWWWWWWW..', '.WWWWWWWWWWWW.', '.WWBBWWWWBBWW.', '.WWBBWWWWBBWW.', 'WWWWWWWWWWWWWW', 'WWWWWWPPWWWWWW', 'WWWWWWPPWWWWWW', 'WWWWWWWWWWWWWW', 'WWWWWWWWWWWWWW', 'WWWWWWWWWWWWWW', 'WW.WWW..WWW.WW', 'W...WW..WW...W'],
    { '.': ['#3B2F7A', T('Viola notte', 'Night purple')], W: ['#FFFFFF', T('Bianco', 'White')], B: ['#222222', T('Nero', 'Black')], P: ['#F2A7B5', T('Rosa', 'Pink')] }) },
  { id: 'fungo', name: T('Funghetto pixel', 'Pixel mushroom'), desc: T('16 × 14 · 5 colori', '16 × 14 · 5 colours'), make: () => pix([
    '.....RRRRRR.....', '...RRWWRRRRRR...', '..RRWWWWRRWWRR..', '.RRRWWWWRRWWWRR.', '.RRRRWWRRRRWWRR.', 'RRWWRRRRRRRRRRRR', 'RWWWWRRRRWWRRRRR', 'RRWWRRRRWWWWRRRR', '.RRRRRRRRRRRRRR.', '....SSSSSSSS....', '....SBSSSSBS....', '....SBSSSSBS....', '....SSSSSSSS....', '.....SSSSSS.....'],
    { '.': ['#7EC4CF', T('Acqua', 'Aqua')], R: ['#C2603F', T('Terracotta', 'Terracotta')], W: ['#FFFFFF', T('Bianco', 'White')], S: ['#E8CFA8', T('Beige', 'Beige')], B: ['#222222', T('Nero', 'Black')] }) },
  { id: 'gatto', name: T('Muso di gatto', 'Cat face'), desc: T('11 × 10 · 4 colori', '11 × 10 · 4 colours'), make: () => pix([
    'X.........X', 'XX.......XX', 'XXXXXXXXXXX', 'XXXXXXXXXXX', 'XXGXXXXXGXX', 'XXGXXXXXGXX', 'XXXXXPXXXXX', 'XXXXXXXXXXX', '.XXXXXXXXX.', '..XXXXXXX..'],
    { '.': ['#F3EBDD', T('Panna', 'Cream')], X: ['#F28C28', T('Arancio', 'Orange')], G: ['#3FA34D', T('Verde', 'Green')], P: ['#F2A7B5', T('Rosa', 'Pink')] }) },
  { id: 'stella', name: T('Stella', 'Star'), desc: T('11 × 10 · 2 colori', '11 × 10 · 2 colours'), make: () => pix([
    '.....X.....', '.....X.....', '....XXX....', 'XXXXXXXXXXX', '.XXXXXXXXX.', '..XXXXXXX..', '..XXXXXXX..', '.XXXX.XXXX.', '.XX.....XX.', 'X.........X'],
    { '.': ['#1F3A93', T('Blu', 'Blue')], X: ['#FFE45C', T('Giallo', 'Yellow')] }) },
  { id: 'fiocco', name: T('Fiocco di neve', 'Snowflake'), desc: T('15 × 15 · 2 colori', '15 × 15 · 2 colours'), make: () => pix([
    '.......X.......', '....X..X..X....', '.....X.X.X.....', '..X...XXX...X..', '...X...X...X...', '....XX.X.XX....', '.X.....X.....X.', 'XXXXXXXXXXXXXXX', '.X.....X.....X.', '....XX.X.XX....', '...X...X...X...', '..X...XXX...X..', '.....X.X.X.....', '....X..X..X....', '.......X.......'],
    { '.': ['#7A1F2B', T('Bordeaux', 'Burgundy')], X: ['#FFFFFF', T('Bianco', 'White')] }) },
  { id: 'albero', name: T('Alberello', 'Little tree'), desc: T('11 × 12 · 5 colori', '11 × 12 · 5 colours'), make: () => pix([
    '.....Y.....', '....YYY....', '.....G.....', '....GGG....', '...GGRGG...', '..GGGGGGG..', '...GGGGG...', '..GGRGGGG..', '.GGGGGGGRG.', 'GGGGGGGGGGG', '....BBB....', '....BBB....'],
    { '.': ['#F3EBDD', T('Panna', 'Cream')], Y: ['#E9B44C', T('Giallo', 'Yellow')], G: ['#1E5E52', T('Verde bosco', 'Forest green')], R: ['#B3261E', T('Rosso', 'Red')], B: ['#6E4A32', T('Marrone', 'Brown')] }) },
  { id: 'greca', name: T('Fascia norvegese', 'Nordic band'), desc: T('12 × 7 · da ripetere', '12 × 7 · repeating'), make: () => pix([
    'X.....X.....', 'XX...XXX...X', '.XX.XX.XX.XX', '..XXX...XXX.', '.XX.XX.XX.XX', 'XX...XXX...X', 'X.....X.....'],
    { '.': ['#F3EBDD', T('Panna', 'Cream')], X: ['#3D6B8C', T('Blu', 'Blue')] }) },
  { id: 'vuoto', name: T('Foglio bianco', 'Blank sheet'), desc: T('30 × 30 · disegna tu', '30 × 30 · draw your own'), make: () => Chart.blank(30, 30) }
];

const TOY_GAUGE = { sts: 26, rows: 34, needle: 3, yarn: T('DK in cotone', 'Cotton DK'), mPerBall: 120, gPerBall: 50 };
