/* Gomitolo — motore di calcolo per la maglia / knitting math engine */
'use strict';

/* vocabulary */
const W = {
  st: T('m', 'sts'), k: T('dir', 'k'), inc: T('aum', 'M1'), dec: T('2 ins', 'k2tog'), ssk: T('acc', 'ssk'),
  rnd: T('giro', 'round'), rnds: T('giri', 'rounds'), row: T('ferro', 'row'), rows: T('ferri', 'rows'),
  time: T('volta', 'time'), times: T('volte', 'times')
};

const K = {
  g(gauge) { const sPC = gauge.sts / 10, rPC = gauge.rows / 10; return { sPC, rPC, sw: 1 / sPC, rh: 1 / rPC }; },
  sts(cm, gauge) { return Math.round(cm * gauge.sts / 10); },
  rows(cm, gauge) { return Math.max(1, Math.round(cm * gauge.rows / 10)); },
  cm(sts, gauge) { return sts * 10 / gauge.sts; },
  cmR(rows, gauge) { return rows * 10 / gauge.rows; },
  roundTo(n, mult, off = 0) {
    if (mult <= 1) return Math.round(n);
    const base = Math.round((n - off) / mult) * mult + off;
    return Math.max(mult + off, base);
  },
  even(n) { return Math.max(2, Math.round(n / 2) * 2); },
  /* Distribute a change from N to M stitches evenly over one round/row. */
  evenText(N, M) {
    if (M === N) return T('lavora tutte le maglie a diritto', 'knit all stitches');
    if (M > N) {
      const k = M - N;
      if (k >= N) {
        if (k === N) return T('aum in ogni maglia (1 dir, 1 aum) × ', 'increase in every stitch (k1, M1) × ') + N;
        return T('aum in ogni maglia, con un aumento in più ogni ', 'increase in every stitch, plus one extra increase every ') + Math.round(N / (k - N)) + ' ' + W.st;
      }
      const a = Math.floor(N / k), r = N % k;
      const seg = n => '(' + (n > 0 ? (LANG === 'en' ? 'k' + n + ', ' : n + ' dir, ') : '') + (LANG === 'en' ? 'M1)' : '1 aum)');
      return r === 0 ? seg(a) + ' × ' + k : seg(a + 1) + ' × ' + r + T(', poi ', ', then ') + seg(a) + ' × ' + (k - r);
    } else {
      const k = N - M;
      if (k * 2 > N) return T('2 ins a dir per tutto il giro (×', 'k2tog all around (×') + Math.floor(N / 2) + ')';
      const a = Math.floor(N / k), r = N % k;
      const seg = n => n === 2 ? '(' + W.dec + ')' : '(' + (LANG === 'en' ? 'k' + (n - 2) + ', k2tog' : (n - 2) + ' dir, 2 ins') + ')';
      return r === 0 ? seg(a) + ' × ' + k : seg(a + 1) + ' × ' + r + T(', poi ', ', then ') + seg(a) + ' × ' + (k - r);
    }
  },
  /* spread c shaping events over R rows; step=2 => only right-side rows */
  schedule(c, R, step = 2, round = false) {
    const one = round ? W.rnd : W.row, many = round ? W.rnds : W.rows;
    const ev = (e, n) => T('ogni ', 'every ') + (e === 1 ? one : e + ' ' + many) + T(' per ', ' ') + n + ' ' + (n === 1 ? W.time : W.times);
    if (c <= 0) return { ok: true, text: '', used: 0, parts: [] };
    const U = Math.floor(R / step);
    if (c > U) return { ok: false, text: ev(step, c), used: c * step, parts: [[step, c]] };
    const i = Math.floor(U / c), b = U - c * i, a = c - b;
    const parts = []; if (b) parts.push([(i + 1) * step, b]); if (a) parts.push([i * step, a]);
    return { ok: true, text: parts.map(([e, n]) => ev(e, n)).join(T(' e poi ', ', then ')), used: parts.reduce((s, [e, n]) => s + e * n, 0), parts };
  },
  yarnM(stitches, gauge) { const g = K.g(gauge); return stitches * 2.9 * (g.sw + g.rh) / 100 * 1.12; },
  balls(m, gauge) { return Math.max(1, Math.ceil(m / (gauge.mPerBall || 100))); },
  ballsLabel(n) { return n + ' ' + (n === 1 ? T('gomitolo', 'ball') : T('gomitoli', 'balls')); },
  yarnLine(m, gauge) {
    const b = K.balls(m, gauge);
    return T('circa ', 'about ') + Math.ceil(m / 10) * 10 + ' m · ' + K.ballsLabel(b) + T(' da ', ' of ') + (gauge.mPerBall || 100) + ' m' + (gauge.gPerBall ? ' (' + gauge.gPerBall + ' g)' : '');
  }
};

const NEEDLES = [
  [2, '0', '14'], [2.25, '1', '13'], [2.5, '1.5', '–'], [2.75, '2', '12'], [3, '2.5', '11'], [3.25, '3', '10'], [3.5, '4', '–'],
  [3.75, '5', '9'], [4, '6', '8'], [4.5, '7', '7'], [5, '8', '6'], [5.5, '9', '5'], [6, '10', '4'], [6.5, '10.5', '3'],
  [7, '–', '2'], [8, '11', '0'], [9, '13', '00'], [10, '15', '000'], [12, '17', '–'], [15, '19', '–'], [20, '35', '–']
];
const YARNS = [
  { id: 'lace', name: T('Lace (pizzo)', 'Lace'), sts: 32, rows: 42, needle: 2.25, m: 400 },
  { id: 'fing', name: T('Fingering / calze', 'Fingering / sock'), sts: 28, rows: 36, needle: 2.75, m: 210 },
  { id: 'sport', name: 'Sport', sts: 25, rows: 34, needle: 3.5, m: 150 },
  { id: 'dk', name: 'DK / Light worsted', sts: 22, rows: 30, needle: 4, m: 115 },
  { id: 'wors', name: 'Worsted / Aran', sts: 18, rows: 24, needle: 5, m: 90 },
  { id: 'bulky', name: 'Chunky / Bulky', sts: 14, rows: 19, needle: 7, m: 60 },
  { id: 'super', name: 'Super chunky', sts: 9, rows: 12, needle: 10, m: 40 }
];
const GLOSS = LANG === 'en' ? [
  ['st / sts', 'Stitch / stitches: each loop on your needle.'],
  ['k', 'Knit: the basic stitch, yarn held at the back.'],
  ['p', 'Purl: yarn held in front, needle enters from the right.'],
  ['M1', 'Make one: lift the strand between two stitches and knit it through the back loop. Adds 1 stitch.'],
  ['k2tog', 'Knit 2 together: removes 1 stitch, leans right.'],
  ['ssk', 'Slip, slip, knit: removes 1 stitch, leans left. Used with k2tog for symmetrical decreases.'],
  ['CO / BO', 'Cast on / bind off (long-tail cast on is the most common).'],
  ['RS / WS', 'Right side (the pretty side) / wrong side.'],
  ['rnd', 'Round: one full pass when knitting in the round (circular or double-pointed needles).'],
  ['row', 'One full pass when knitting flat, back and forth.'],
  ['pm / sm', 'Place marker / slip marker from left to right needle.'],
  ['sl1', 'Slip 1 stitch to the right needle without working it.'],
  ['Stockinette', 'Flat: knit 1 row, purl 1 row. In the round: knit every round.'],
  ['Garter stitch', 'Flat: knit every row. In the round: alternate knit and purl rounds.'],
  ['Ribbing 1x1, 2x2', 'Alternate 1 (or 2) knit and 1 (or 2) purl, stacking like stitches. Stretchy: used for edges and cuffs.'],
  ['Seed stitch', 'Alternate k1, p1, and on the next row work the opposite: knit the purls and purl the knits.'],
  ['Gauge swatch', 'A test square (at least 12×12 cm) worked with the project yarn and needles. Wash it, let it dry and count stitches and rows in 10 cm. Every calculation in the app starts from this.'],
  ['Waste yarn', 'A contrasting thread to park stitches on and pick them up later.'],
  ['Short rows', 'Work only part of a row and turn before the end, to raise one area (e.g. the back neck).'],
  ['Magic ring', 'A cast on for pieces worked in the round from a point (toys, sock toes): a few stitches on a loop you then close by pulling the tail.'],
  ['Kitchener stitch', 'Invisible grafting with a needle that joins two rows of live stitches, e.g. sock toes.'],
  ['Ease', 'How much bigger (positive ease) or smaller (negative ease) the garment is than the body. Hats have negative ease so they stay on.']
] : [
  ['m', 'Maglia / maglie. Ogni anello che hai sul ferro.'],
  ['dir', 'Diritto: la maglia base, con il filo dietro al lavoro.'],
  ['rov', 'Rovescio: con il filo davanti al lavoro, il ferro entra da destra.'],
  ['aum', 'Aumento intercalato (M1): solleva il filo tra due maglie e lavoralo a diritto ritorto. Aggiunge 1 maglia.'],
  ['2 ins', '2 maglie insieme a diritto: toglie 1 maglia, inclinata a destra.'],
  ['acc', 'Accavallata semplice (o SSK): toglie 1 maglia, inclinata a sinistra. Si usa in coppia con 2 ins per diminuzioni simmetriche.'],
  ['avv', 'Avvia: monta le maglie sul ferro (avvio a coda lunga, il più usato).'],
  ['DL / RL', 'Diritto del lavoro (la parte bella) / Rovescio del lavoro.'],
  ['g', 'Giro: un passaggio completo quando lavori in tondo (ferri circolari o a doppia punta).'],
  ['f', 'Ferro: un passaggio completo quando lavori in piano, avanti e indietro.'],
  ['PM / SM', 'Posiziona marcapunti / sposta il marcapunti dal ferro sinistro al destro.'],
  ['Maglia rasata', 'In piano: 1 ferro a diritto e 1 a rovescio. In tondo: sempre a diritto.'],
  ['Legaccio', 'In piano: sempre a diritto. In tondo: 1 giro a diritto e 1 a rovescio.'],
  ['Coste 1/1, 2/2', 'Alterna 1 (o 2) diritto e 1 (o 2) rovescio, sovrapponendo le maglie uguali. Elastico, si usa per bordi e polsi.'],
  ['Punto riso', 'Alterna 1 dir e 1 rov, ma al giro dopo lavora le maglie al contrario: dir sul rov e rov sul dir.'],
  ['Campione', 'Un quadrato di prova (almeno 12×12 cm) lavorato con la lana e i ferri del progetto. Lo lavi, lo lasci asciugare e conti maglie e ferri in 10 cm. Tutti i calcoli dell\'app partono da lì.'],
  ['Filo di scarto', 'Un filo di colore diverso su cui parcheggi delle maglie per riprenderle dopo.'],
  ['Ferri accorciati', 'Lavori solo una parte del ferro e giri il lavoro prima della fine, per alzare una zona (per esempio il dietro del collo).'],
  ['Avvio magico', 'Avvio per lavori in tondo che partono da un punto (pupazzi, punte di calze): poche maglie su un anello che poi chiudi tirando la coda.'],
  ['Punto maglia (Kitchener)', 'Cucitura invisibile con ago che unisce due file di maglie aperte, ad esempio la punta delle calze.'],
  ['Agio (ease)', 'Quanto il capo è più largo (agio positivo) o più stretto (agio negativo) del corpo. I berretti hanno agio negativo per stare su.']
];
