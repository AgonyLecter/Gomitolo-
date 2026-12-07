/* Gomitolo — Studio Pupazzi 3D: forme, "affettatura" in giri e anteprima WebGL */
'use strict';

const SHAPES = {
  sfera: { name: T('Sfera', 'Sphere'), icon: '<circle cx="12" cy="12" r="8"/>' },
  uovo: { name: T('Uovo', 'Egg'), icon: '<path d="M12 3c4 0 7 6 7 11a7 7 0 0 1-14 0c0-5 3-11 7-11z"/>' },
  goccia: { name: T('Goccia', 'Drop'), icon: '<path d="M12 3c3 5 7 8 7 12a7 7 0 0 1-14 0c0-4 4-7 7-12z"/>' },
  capsula: { name: T('Capsula', 'Capsule'), icon: '<rect x="7" y="3" width="10" height="18" rx="5"/>' },
  cilindro: { name: T('Cilindro', 'Cylinder'), icon: '<path d="M6 6h12v12H6z"/>' },
  cono: { name: T('Cono', 'Cone'), icon: '<path d="M12 3l7 17H5z"/>' },
  cupola: { name: T('Cupola', 'Dome'), icon: '<path d="M4 17a8 8 0 0 1 16 0z"/>' },
  profilo: { name: T('Disegna tu', 'Draw it'), icon: '<path d="M8 3c5 3 2 6 6 9s-1 6 2 9M8 3v18"/>' },
  occhio: { name: T('Occhio', 'Eye'), icon: '<circle cx="12" cy="12" r="5"/><circle cx="13.5" cy="10.5" r="1.4"/>', decor: true },
  naso: { name: T('Nasino', 'Nose'), icon: '<path d="M7 9h10l-5 7z"/>', decor: true }
};
const TOY_COLORS = ['#F3EBDD', '#E8CFA8', '#D9A441', '#E9B44C', '#C2603F', '#E07A5F', '#F2A7B5', '#D45D79', '#8C5A7A', '#6C4F9C', '#5E8AA8', '#3D6B8C', '#7EC4CF', '#7E9A7A', '#4F7A4B', '#9BC53D', '#A8744F', '#6E4A32', '#9A9A9A', '#4A4A4A', '#222222', '#FFFFFF'];

const Toy = {
  newPart(shape, o = {}) {
    const decor = SHAPES[shape] && SHAPES[shape].decor;
    return Object.assign({ id: uid(), name: SHAPES[shape].name, shape, w: decor ? 0.9 : 5, h: decor ? 0.9 : 5, d: 1, pos: [0, decor ? 5 : 3, 0], rot: [0, 0, 0], color: decor ? '#222222' : '#E8CFA8', color2: '#FFFFFF', stripe: 0, mirror: false, openTop: false, openBottom: false, prof: [0.55, 0.8, 0.95, 1, 0.92, 0.75, 0.45] }, o);
  },
  isDecor(p) { return SHAPES[p.shape] && SHAPES[p.shape].decor; },
  /* meridian profile: array of [y, r] from bottom to top, centered on y=0 */
  profile(p) {
    const W = p.w / 2, H = p.h, out = [], N = 48;
    const push = (y, r) => out.push([y - H / 2, Math.max(0, r)]);
    switch (p.shape) {
      case 'sfera': case 'occhio': case 'naso':
        for (let i = 0; i <= N; i++) { const t = Math.PI * i / N; push(H / 2 * (1 - Math.cos(t)), W * Math.sin(t)); } break;
      case 'uovo':
        for (let i = 0; i <= N; i++) { const t = Math.PI * i / N; push(H / 2 * (1 - Math.cos(t)), W * Math.sin(t) * (1 + 0.16 * Math.cos(t)) / 1.03); } break;
      case 'goccia':
        for (let i = 0; i <= N; i++) { const t = Math.PI * i / N; push(H * (1 - Math.cos(t)) / 2, W * 1.25 * Math.sin(t) * Math.pow((1 + Math.cos(t)) / 2, 0.55)); } break;
      case 'capsula': {
        const R = Math.min(W, H / 2), mid = H - 2 * R;
        for (let i = 0; i <= 16; i++) { const t = Math.PI / 2 * i / 16; push(R * (1 - Math.cos(t)), W * Math.sin(t)); }
        if (p.openTop) push(H, W);
        else for (let i = 0; i <= 16; i++) { const t = Math.PI / 2 + Math.PI / 2 * i / 16; push(R + mid + R * (-Math.cos(t)), W * Math.sin(t)); }
        break;
      }
      case 'cilindro': {
        const c = Math.min(W, H) * 0.18;
        if (!p.openBottom) { push(0, 0); push(0, W - c); for (let i = 1; i <= 6; i++) { const t = Math.PI / 2 * i / 6; push(c * (1 - Math.cos(t)), W - c + c * Math.sin(t)); } }
        else push(0, W);
        if (!p.openTop) { for (let i = 0; i <= 6; i++) { const t = Math.PI / 2 * i / 6; push(H - c + c * Math.sin(t), W - c + c * Math.cos(t)); } push(H, 0); }
        else push(H, W);
        break;
      }
      case 'cono': {
        const c = Math.min(W, H) * 0.15;
        if (!p.openBottom) { push(0, 0); push(0, W - c); for (let i = 1; i <= 6; i++) { const t = Math.PI / 2 * i / 6; push(c * (1 - Math.cos(t)), W - c + c * Math.sin(t)); } }
        else push(0, W);
        const tipR = Math.min(W * 0.18, 0.5);
        for (let i = 1; i <= 20; i++) { const t = i / 20; push(c + (H - c - tipR * 0.6) * t, (W) * (1 - t) + tipR * t * 0.6); }
        if (!p.openTop) push(H, 0);
        break;
      }
      case 'cupola': {
        if (!p.openBottom) { push(0, 0); push(0, W * 0.96); }
        else push(0, W);
        for (let i = 1; i <= N / 2; i++) { const t = Math.PI / 2 * i / (N / 2); push(H * Math.sin(t), W * Math.cos(t)); }
        break;
      }
      case 'profilo': {
        const pr = p.prof, n = pr.length, pts = [];
        const at = x => { // catmull-rom over control points
          const f = x * (n - 1), i = Math.min(n - 2, Math.floor(f)), u = f - i;
          const P = k => pr[clamp(k, 0, n - 1)];
          const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
          return 0.5 * (2 * p1 + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u);
        };
        if (!p.openBottom) pts.push([0, 0]);
        for (let i = 0; i <= N; i++) { const t = i / N; pts.push([H * t, W * clamp(at(t), 0.02, 1.2)]); }
        if (!p.openTop) pts.push([H, 0]);
        pts.forEach(q => push(q[0], q[1]));
        break;
      }
    }
    return out;
  },
  ellipseC(r, d) { if (d >= 0.999) return 2 * Math.PI * r; const a = r, b = r * d; return Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b))); },
  /* resample profile by arc length; returns {pts:[{y,r,s}], L} */
  arc(prof) {
    const out = [{ y: prof[0][0], r: prof[0][1], s: 0 }]; let s = 0;
    for (let i = 1; i < prof.length; i++) { const dy = prof[i][0] - prof[i - 1][0], dr = prof[i][1] - prof[i - 1][1]; const l = Math.hypot(dy, dr); if (l < 1e-6) continue; s += l; out.push({ y: prof[i][0], r: prof[i][1], s }); }
    return { pts: out, L: s };
  },
  rAt(a, s) {
    const P = a.pts; if (s <= 0) return P[0]; if (s >= a.L) return P[P.length - 1];
    let lo = 0, hi = P.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P[m].s < s) lo = m; else hi = m; }
    const t = (s - P[lo].s) / (P[hi].s - P[lo].s || 1);
    return { y: P[lo].y + (P[hi].y - P[lo].y) * t, r: P[lo].r + (P[hi].r - P[lo].r) * t, s };
  },
  /* "slice" a part into rounds */
  slice(p, g) {
    const rowH = 10 / g.rows, sw = 10 / g.sts;
    const a = this.arc(this.profile(p));
    const closedB = a.pts[0].r < 0.05, closedT = a.pts[a.pts.length - 1].r < 0.05;
    const nR = Math.max(3, Math.round(a.L / rowH));
    const counts = [];
    for (let i = 0; i < nR; i++) {
      const q = this.rAt(a, (i + 0.5) * a.L / nR);
      counts.push(Math.max(1, Math.round(this.ellipseC(q.r, p.d || 1) / sw)));
    }
    // quantize to multiples of 6 (6 "spicchi", come negli schemi amigurumi) with hysteresis
    const S = 6, raw = counts.slice();
    for (let i = 0; i < counts.length; i++) {
      const r = Math.max(S, raw[i]);
      if (i === 0) { counts[0] = closedB ? S : Math.max(S, Math.round(r / S) * S); continue; }
      const pv = counts[i - 1]; let n = pv;
      if (r >= pv + S * 0.65) n = Math.max(pv + S, Math.round(r / S) * S);
      else if (r <= pv - S * 0.65) n = Math.min(pv - S, Math.round(r / S) * S);
      counts[i] = clamp(Math.max(S, n), Math.ceil(pv / 2 / S) * S, pv * 2);
    }
    if (closedT) { while (counts[counts.length - 1] > S) counts.push(Math.max(S, Math.ceil(counts[counts.length - 1] / 2 / S) * S)); while (counts.length > 3 && counts[counts.length - 1] === S && counts[counts.length - 2] === S) counts.pop(); }
    return { counts, closedB, closedT, L: a.L, rowH };
  },
  roundsText(p, g) {
    const sl = this.slice(p, g), c = sl.counts, lines = [];
    let i = 0;
    if (sl.closedB) lines.push({ r: '1', t: T(`Avvio magico con <b class="cnt">${c[0]} m</b>: distribuiscile su 3 ferri a doppia punta (2 per ferro) e chiudi in tondo.`, `Magic ring with <b class="cnt">${c[0]} sts</b>: divide them over 3 double-pointed needles (2 per needle) and join in the round.`), n: c[0] });
    else lines.push({ r: '1', t: T(`Avvia <b class="cnt">${c[0]} m</b>, distribuiscile sui ferri a doppia punta e chiudi in tondo${p.openBottom ? ' (bordo aperto: servirà per cucire il pezzo)' : ''}. Lavora 1 giro a diritto.`, `Cast on <b class="cnt">${c[0]} sts</b>, divide them over double-pointed needles and join in the round${p.openBottom ? ' (open edge: used to sew the piece on)' : ''}. Knit 1 round.`), n: c[0] });
    i = 1;
    while (i < c.length) {
      if (c[i] === c[i - 1]) {
        let j = i; while (j + 1 < c.length && c[j + 1] === c[i]) j++;
        const k = j - i + 1;
        lines.push({ r: k > 1 ? `${i + 1}–${j + 1}` : `${i + 1}`, t: k > 1 ? T(`Lavora a diritto (${k} giri)`, `Knit (${k} rounds)`) : T('Lavora a diritto', 'Knit'), n: c[i], rounds: k });
        i = j + 1;
      } else {
        lines.push({ r: `${i + 1}`, t: K.evenText(c[i - 1], c[i]), n: c[i] });
        i++;
      }
    }
    const stuffAt = sl.closedT ? Math.max(1, c.length - Math.min(4, Math.ceil(c.length * 0.15))) : -1;
    return { lines, sl, stuffAt };
  },
  partStitches(p, g) { return this.slice(p, g).counts.reduce((a, b) => a + b, 0); },
  /* world placement helpers */
  instances(parts) {
    const out = [];
    parts.forEach(p => { out.push({ p, m: false }); if (p.mirror) out.push({ p, m: true }); });
    return out;
  },
  where(p, parts) {
    if (this.isDecor(p)) return '';
    let best = null, bd = 1e9;
    parts.forEach(q => { if (q === p || this.isDecor(q)) return; const d = Math.hypot(q.pos[0] - p.pos[0], q.pos[1] - p.pos[1], q.pos[2] - p.pos[2]) / Math.max(q.w, q.h); if (q.w * q.h > p.w * p.h && d < bd) { bd = d; best = q; } });
    if (!best) return '';
    const dx = p.pos[0] - best.pos[0], dy = p.pos[1] - best.pos[1], dz = p.pos[2] - best.pos[2];
    const parts2 = [];
    if (Math.abs(dy) > best.h * 0.18) parts2.push(dy > 0 ? T('in alto', 'at the top') : T('in basso', 'at the bottom'));
    if (Math.abs(dz) > best.w * 0.2) parts2.push(dz > 0 ? T('sul davanti', 'at the front') : T('sul dietro', 'at the back'));
    if (Math.abs(dx) > best.w * 0.2) parts2.push(p.mirror ? T('ai due lati', 'on both sides') : (dx > 0 ? T('a sinistra', 'on the left') : T('a destra', 'on the right')));
    return T(`Cucilo su «${best.name}» ${parts2.length ? parts2.join(', ') : 'al centro'}.`, `Sew it onto the ${best.name.toLowerCase()} ${parts2.length ? parts2.join(', ') : 'in the centre'}.`);
  },
  pattern(t, g) {
    const parts = t.parts, S = [], colors = {}, decor = [];
    const knit = parts.filter(p => !this.isDecor(p));
    knit.forEach((p, idx) => {
      const rt = this.roundsText(p, g), st = rt.sl.counts.reduce((a, b) => a + b, 0) * (p.mirror ? 2 : 1);
      const m = K.yarnM(st, g);
      if (p.stripe > 0) { colors[p.color] = (colors[p.color] || 0) + m / 2; colors[p.color2] = (colors[p.color2] || 0) + m / 2; }
      else colors[p.color] = (colors[p.color] || 0) + m;
      const steps = rt.lines.map((l, i) => ({ t: `<b>${T('G', 'Rnd ')}${l.r}:</b> ${l.t} — <b class="cnt">${l.n} ${W.st}</b>`, n: l.rounds || 0, u: W.rnds }));
      if (p.stripe > 0) steps.splice(1, 0, { t: T(`Righe: cambia colore ogni ${p.stripe} giri, alternando ${colorName(p.color)} e ${colorName(p.color2)}.`, `Stripes: change colour every ${p.stripe} rounds, alternating ${colorName(p.color)} and ${colorName(p.color2)}.`) });
      if (rt.sl.closedT) {
        const at = steps.findIndex((s, i) => i > 0 && rt.lines[i] && (+String(rt.lines[i].r).split('–')[0]) >= rt.stuffAt);
        steps.splice(at > 0 ? at : steps.length, 0, { t: T('Ora imbottisci bene il pezzo (dà la forma!), poi continua.', 'Now stuff the piece firmly (it gives the shape!), then continue.') });
        steps.push({ t: T('Taglia il filo lasciando 20 cm, passalo con l\'ago nelle maglie rimaste, stringi e fissa.', 'Cut the yarn leaving 20 cm, thread it through the remaining sts, pull tight and secure.') });
      } else steps.push({ t: (p.openTop ? T('Imbottisci leggermente e lascia il bordo aperto: ', 'Stuff lightly and leave the edge open: ') : T('Chiudi le maglie e ', 'Bind off and ')) + T('lascia una coda di 30 cm per cucire il pezzo.', 'leave a 30 cm tail to sew the piece on.') });
      const w = this.where(p, parts); if (w) steps.push({ t: w });
      S.push({ title: p.name + (p.mirror ? T(' (fanne 2)', ' (make 2)') : ''), steps, color: p.color, rounds: rt.sl.counts.length });
    });
    parts.filter(p => this.isDecor(p)).forEach(p => decor.push(p));
    const totalM = Object.values(colors).reduce((a, b) => a + b, 0);
    const assembly = [{ t: T('Imbottisci tutti i pezzi. Fissa i pezzi con gli spilli guardando l\'anteprima 3D, poi cucili a punto materasso con le code lasciate.', 'Stuff all the pieces. Pin them in place following the 3D preview, then sew them on with mattress stitch using the tails.') }];
    decor.forEach(p => assembly.push({ t: p.shape === 'occhio' ? T(`${p.mirror ? 'Occhi' : 'Occhio'}: occhi di sicurezza da ${Math.round(p.w * 10)} mm (o ricamati), da fissare prima di chiudere la testa.`, `${p.mirror ? 'Eyes' : 'Eye'}: ${Math.round(p.w * 10)} mm safety eyes (or embroidered), fixed before closing the head.`) : T(`${p.name}: ricamalo con lana ${colorName(p.color)} oppure usa un nasino di sicurezza da ${Math.round(p.w * 10)} mm.`, `${p.name}: embroider it with ${colorName(p.color)} yarn or use a ${Math.round(p.w * 10)} mm safety nose.`) }));
    S.push({ title: T('Montaggio', 'Assembly'), steps: assembly });
    const hgt = this.bounds(parts);
    return {
      title: t.name || T('Pupazzo', 'Toy'), summary: [[cm(hgt.h), T('Altezza', 'Height')], [knit.length + T(' pezzi', ' pieces'), knit.reduce((a, p) => a + (p.mirror ? 2 : 1), 0) + T(' da lavorare', ' to knit')], [Object.keys(colors).length + T(' colori', ' colours'), T('di lana', 'of yarn')], [Math.ceil(totalM / 5) * 5 + ' m', T('di lana in tutto', 'of yarn in total')]],
      materials: [
        ...Object.keys(colors).map(c => `${T('Lana', 'Yarn')} ${colorName(c)} <i style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${c};border:1px solid #0002;vertical-align:-1px"></i> — ${T('circa', 'about')} ${Math.ceil(colors[c] / 5) * 5} m`),
        T(`Ferri a doppia punta ${g.needle} mm (lavoro stretto: l'imbottitura non deve vedersi)`, `${g.needle} mm double-pointed needles (knit tightly: the stuffing must not show)`),
        T('Imbottitura in fibra sintetica, marcapunti, ago da lana, spilli', 'Polyester fibre fill, stitch markers, tapestry needle, pins'),
        ...decor.map(p => p.shape === 'occhio' ? T(`${p.mirror ? 2 : 1} occhi di sicurezza da ${Math.round(p.w * 10)} mm`, `${p.mirror ? 2 : 1} safety eyes, ${Math.round(p.w * 10)} mm`) : T(`Nasino di sicurezza da ${Math.round(p.w * 10)} mm (facoltativo)`, `${Math.round(p.w * 10)} mm safety nose (optional)`))
      ],
      svg: null, sections: S, warn: [],
      notes: [T(`Campione: ${g.sts} m × ${g.rows} giri = 10 cm. Per i pupazzi usa ferri 0,5-1 mm più sottili di quelli consigliati per la lana.`, `Gauge: ${g.sts} sts × ${g.rows} rounds = 10 cm. For toys use needles 0.5-1 mm smaller than recommended for the yarn.`), T('I pezzi si lavorano tutti in tondo dal basso verso l\'alto, come vedi nell\'anteprima a strati.', 'All pieces are worked in the round from the bottom up, exactly as shown in the layer preview.')]
    };
  },
  bounds(parts) {
    let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    this.instances(parts).forEach(({ p, m }) => {
      const r = Math.max(p.w, p.h) / 2, x = m ? -p.pos[0] : p.pos[0];
      y0 = Math.min(y0, p.pos[1] - r); y1 = Math.max(y1, p.pos[1] + r); x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); z0 = Math.min(z0, p.pos[2] - r); z1 = Math.max(z1, p.pos[2] + r);
    });
    if (y0 > y1) return { h: 0, c: [0, 0, 0], r: 5 };
    return { h: y1 - Math.max(0, y0), c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.max(x1 - x0, y1 - y0, z1 - z0) / 2 };
  }
};
const COLOR_NAMES = LANG === 'en'
  ? { '#F3EBDD': 'cream', '#E8CFA8': 'beige', '#D9A441': 'mustard', '#E9B44C': 'yellow', '#C2603F': 'terracotta', '#E07A5F': 'coral', '#F2A7B5': 'pink', '#D45D79': 'fuchsia', '#8C5A7A': 'plum', '#6C4F9C': 'purple', '#5E8AA8': 'light blue', '#3D6B8C': 'blue', '#7EC4CF': 'aqua', '#7E9A7A': 'sage', '#4F7A4B': 'green', '#9BC53D': 'lime', '#A8744F': 'hazel', '#6E4A32': 'brown', '#9A9A9A': 'grey', '#4A4A4A': 'charcoal', '#222222': 'black', '#FFFFFF': 'white' }
  : { '#F3EBDD': 'panna', '#E8CFA8': 'beige', '#D9A441': 'senape', '#E9B44C': 'giallo', '#C2603F': 'terracotta', '#E07A5F': 'corallo', '#F2A7B5': 'rosa', '#D45D79': 'fucsia', '#8C5A7A': 'prugna', '#6C4F9C': 'viola', '#5E8AA8': 'azzurro', '#3D6B8C': 'blu', '#7EC4CF': 'acqua', '#7E9A7A': 'salvia', '#4F7A4B': 'verde', '#9BC53D': 'lime', '#A8744F': 'nocciola', '#6E4A32': 'marrone', '#9A9A9A': 'grigio', '#4A4A4A': 'antracite', '#222222': 'nero', '#FFFFFF': 'bianco' };
function colorName(c) { return COLOR_NAMES[String(c).toUpperCase()] || COLOR_NAMES[c] || c; }

/* ===================== tiny mat4 ===================== */
const M4 = {
  id() { return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; },
  mul(a, b) { const o = new Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; },
  persp(f, asp, n, fa) { const t = 1 / Math.tan(f / 2); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0]; },
  look(e, c, u) {
    let z = [e[0] - c[0], e[1] - c[1], e[2] - c[2]]; const zl = Math.hypot(...z); z = z.map(v => v / zl);
    let x = [u[1] * z[2] - u[2] * z[1], u[2] * z[0] - u[0] * z[2], u[0] * z[1] - u[1] * z[0]]; const xl = Math.hypot(...x); x = x.map(v => v / xl);
    const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
    return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -(x[0] * e[0] + x[1] * e[1] + x[2] * e[2]), -(y[0] * e[0] + y[1] * e[1] + y[2] * e[2]), -(z[0] * e[0] + z[1] * e[1] + z[2] * e[2]), 1];
  },
  tr(x, y, z) { const m = this.id(); m[12] = x; m[13] = y; m[14] = z; return m; },
  sc(x, y, z) { const m = this.id(); m[0] = x; m[5] = y; m[10] = z; return m; },
  rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; },
  ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; },
  rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; },
  normal(m) { // inverse transpose of upper 3x3
    const a = m[0], b = m[1], c = m[2], d = m[4], e = m[5], f = m[6], g = m[8], h2 = m[9], i = m[10];
    const A = e * i - f * h2, B = -(d * i - f * g), C = d * h2 - e * g, det = a * A + b * B + c * C || 1;
    return [A / det, B / det, C / det, -(b * i - c * h2) / det, (a * i - c * g) / det, -(a * h2 - b * g) / det, (b * f - c * e) / det, -(a * f - c * d) / det, (a * e - b * d) / det];
  }
};
function hex2rgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }

/* ===================== WebGL renderer ===================== */
class ToyGL {
  constructor(canvas) {
    this.cv = canvas;
    const gl = this.gl = canvas.getContext('webgl', { antialias: true, preserveDrawingBuffer: true, alpha: true });
    if (!gl) { this.fail = true; return; }
    const vs = `attribute vec3 aP;attribute vec3 aN;attribute vec3 aU;uniform mat4 uMVP;uniform mat4 uM;uniform mat3 uNM;varying vec3 vN;varying vec3 vU;varying vec3 vW;
      void main(){vN=normalize(uNM*aN);vU=aU;vec4 w=uM*vec4(aP,1.0);vW=w.xyz;gl_Position=uMVP*vec4(aP,1.0);}`;
    const fs = `precision mediump float;varying vec3 vN;varying vec3 vU;varying vec3 vW;uniform vec3 uC;uniform vec3 uC2;uniform float uStripe;uniform float uMaxRow;uniform float uSel;uniform float uKnit;uniform float uGloss;uniform vec3 uEye;uniform float uFlat;uniform vec3 uFlatC;
      void main(){ if(uFlat>0.5){gl_FragColor=vec4(uFlatC,1.0);return;}
        float row=vU.y; if(row>uMaxRow+0.5) discard;
        vec3 base=uC; if(uStripe>0.5 && mod(floor(row/uStripe),2.0)>0.5) base=uC2;
        float k=1.0;
        if(uKnit>0.5){ float u=vU.x*max(vU.z,1.0); float fu=fract(u); float fv=fract(row+abs(fu-0.5)*0.9);
          float vv=smoothstep(0.0,0.18,fv)*(1.0-smoothstep(0.72,1.0,fv)); float edge=smoothstep(0.0,0.12,min(fu,1.0-fu)*2.0);
          k=0.74+0.26*vv*(0.65+0.35*edge); }
        vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n;
        vec3 L1=normalize(vec3(0.5,0.9,0.7)); vec3 L2=normalize(vec3(-0.7,0.3,-0.4));
        float d=max(dot(n,L1),0.0)*0.75+max(dot(n,L2),0.0)*0.25;
        vec3 V=normalize(uEye-vW); float rim=pow(1.0-max(dot(n,V),0.0),2.5)*0.25;
        vec3 H=normalize(L1+V); float sp=pow(max(dot(n,H),0.0),60.0)*uGloss;
        vec3 col=base*k*(0.42+0.7*d)+rim*vec3(1.0,0.95,0.9)+sp;
        if(uMaxRow<9999.0 && row>uMaxRow-0.5) col=mix(col,vec3(0.85,0.35,0.2),0.55);
        col=mix(col,vec3(1.0,0.75,0.55),uSel*0.18);
        gl_FragColor=vec4(col,1.0);}`;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.log(gl.getShaderInfoLog(o)); return o; };
    const pr = this.pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
    this.loc = {}; ['aP', 'aN', 'aU'].forEach(n => this.loc[n] = gl.getAttribLocation(pr, n));
    ['uMVP', 'uM', 'uNM', 'uC', 'uC2', 'uStripe', 'uMaxRow', 'uSel', 'uKnit', 'uGloss', 'uEye', 'uFlat', 'uFlatC'].forEach(n => this.loc[n] = gl.getUniformLocation(pr, n));
    // shadow program
    const svs = 'attribute vec2 aP;uniform mat4 uMVP;uniform float uY;uniform float uR;uniform vec2 uC;varying vec2 vP;void main(){vP=aP;gl_Position=uMVP*vec4(uC.x+aP.x*uR,uY,uC.y+aP.y*uR,1.0);}';
    const sfs = 'precision mediump float;varying vec2 vP;void main(){float d=length(vP);gl_FragColor=vec4(0.25,0.15,0.08,0.28*(1.0-smoothstep(0.2,1.0,d)));}';
    const sp = this.sp = gl.createProgram(); gl.attachShader(sp, sh(gl.VERTEX_SHADER, svs)); gl.attachShader(sp, sh(gl.FRAGMENT_SHADER, sfs)); gl.linkProgram(sp);
    this.sq = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.sq); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    this.meshes = {}; this.yaw = 0.5; this.pitch = 0.18; this.dist = 40; this.target = [0, 8, 0];
    this.layer = null; this.sel = null; this.knit = true;
  }
  meshFor(p, g) {
    const key = JSON.stringify([p.shape, p.w, p.h, p.d, p.openTop, p.openBottom, p.prof, g.sts, g.rows]);
    const c = this.meshes[p.id]; if (c && c.key === key) return c;
    if (c) { this.gl.deleteBuffer(c.vb); this.gl.deleteBuffer(c.ib); }
    const a = Toy.arc(Toy.profile(p)), rowH = 10 / g.rows, sw = 10 / g.sts;
    const decor = Toy.isDecor(p), NS = decor ? 18 : 44, NR = decor ? 14 : Math.max(24, Math.min(160, Math.round(a.L / rowH * 2)));
    const v = [], idx = [];
    const samp = []; for (let i = 0; i <= NR; i++) samp.push(Toy.rAt(a, a.L * i / NR));
    for (let i = 0; i <= NR; i++) {
      const q = samp[i], q0 = samp[Math.max(0, i - 1)], q1 = samp[Math.min(NR, i + 1)];
      let ty = q1.y - q0.y, tr = q1.r - q0.r; const tl = Math.hypot(ty, tr) || 1; ty /= tl; tr /= tl;
      const nr = ty, ny = -tr; // outward normal in (r,y)
      const sc = Toy.ellipseC(q.r, p.d || 1) / sw;
      for (let j = 0; j <= NS; j++) {
        const th = 2 * Math.PI * j / NS, cs = Math.cos(th), sn = Math.sin(th);
        v.push(q.r * sn, q.y, q.r * cs, nr * sn, ny, nr * cs, j / NS, q.s / rowH, sc);
      }
    }
    for (let i = 0; i < NR; i++) for (let j = 0; j < NS; j++) { const a0 = i * (NS + 1) + j, b0 = a0 + NS + 1; idx.push(a0, b0, a0 + 1, a0 + 1, b0, b0 + 1); }
    const gl = this.gl, vb = gl.createBuffer(), ib = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    return this.meshes[p.id] = { key, vb, ib, n: idx.length };
  }
  model(p, mir) {
    const r = Math.PI / 180, s = mir ? -1 : 1;
    let m = M4.tr(p.pos[0] * s, p.pos[1], p.pos[2]);
    m = M4.mul(m, M4.ry(p.rot[1] * r * s)); m = M4.mul(m, M4.rx(p.rot[0] * r)); m = M4.mul(m, M4.rz(p.rot[2] * r * s));
    m = M4.mul(m, M4.sc(1, 1, p.d || 1));
    return m;
  }
  camera() {
    const W = this.cv.width, H = this.cv.height, cp = Math.cos(this.pitch);
    const eye = [this.target[0] + this.dist * Math.sin(this.yaw) * cp, this.target[1] + this.dist * Math.sin(this.pitch), this.target[2] + this.dist * Math.cos(this.yaw) * cp];
    const P = M4.persp(0.62, W / H, 0.5, 500), V = M4.look(eye, this.target, [0, 1, 0]);
    return { VP: M4.mul(P, V), eye };
  }
  resize() {
    if (this.fixed) return;
    const r = this.cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.round(r.width * dpr)), hh = Math.max(1, Math.round(r.height * dpr));
    if (this.cv.width !== w || this.cv.height !== hh) { this.cv.width = w; this.cv.height = hh; }
  }
  draw(parts, g, pickMode) {
    if (this.fail) return;
    const gl = this.gl; this.resize();
    gl.viewport(0, 0, this.cv.width, this.cv.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
    const cam = this.camera(), L = this.loc;
    if (!pickMode) { // shadow
      const b = Toy.bounds(parts); gl.useProgram(this.sp); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.sp, 'uMVP'), false, cam.VP);
      gl.uniform1f(gl.getUniformLocation(this.sp, 'uY'), Math.min(0, b.c[1] - b.h / 2) + 0.01);
      gl.uniform1f(gl.getUniformLocation(this.sp, 'uR'), b.r * 1.15 + 1);
      gl.uniform2f(gl.getUniformLocation(this.sp, 'uC'), b.c[0], b.c[2]);
      const ap = gl.getAttribLocation(this.sp, 'aP'); gl.bindBuffer(gl.ARRAY_BUFFER, this.sq); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disableVertexAttribArray(ap);
      gl.depthMask(true); gl.disable(gl.BLEND);
    }
    gl.useProgram(this.pr);
    gl.uniform3fv(L.uEye, cam.eye); gl.uniform1f(L.uKnit, this.knit ? 1 : 0); gl.uniform1f(L.uFlat, pickMode ? 1 : 0);
    let pid = 0;
    Toy.instances(parts).forEach(({ p, m }) => {
      pid++;
      const ms = this.meshFor(p, g), Mm = this.model(p, m);
      gl.uniformMatrix4fv(L.uMVP, false, M4.mul(cam.VP, Mm)); gl.uniformMatrix4fv(L.uM, false, Mm); gl.uniformMatrix3fv(L.uNM, false, M4.normal(Mm));
      const dec = Toy.isDecor(p);
      gl.uniform3fv(L.uC, hex2rgb(p.color)); gl.uniform3fv(L.uC2, hex2rgb(p.color2 || '#ffffff')); gl.uniform1f(L.uStripe, p.stripe || 0);
      gl.uniform1f(L.uMaxRow, this.layer && this.layer.id === p.id ? this.layer.row : (this.layer && this.layer.only ? -1 : 99999));
      gl.uniform1f(L.uSel, this.sel === p.id && !this.layer ? 1 : 0); gl.uniform1f(L.uGloss, dec ? 0.9 : 0.04);
      gl.uniform1f(L.uKnit, (this.knit && !dec) ? 1 : 0);
      if (pickMode) { const idn = parts.indexOf(p) + 1; gl.uniform3f(L.uFlatC, (idn & 255) / 255, 0, 1); }
      gl.bindBuffer(gl.ARRAY_BUFFER, ms.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ms.ib);
      gl.enableVertexAttribArray(L.aP); gl.vertexAttribPointer(L.aP, 3, gl.FLOAT, false, 36, 0);
      gl.enableVertexAttribArray(L.aN); gl.vertexAttribPointer(L.aN, 3, gl.FLOAT, false, 36, 12);
      gl.enableVertexAttribArray(L.aU); gl.vertexAttribPointer(L.aU, 3, gl.FLOAT, false, 36, 24);
      gl.drawElements(gl.TRIANGLES, ms.n, gl.UNSIGNED_SHORT, 0);
    });
  }
  pick(parts, g, x, y) {
    if (this.fail) return -1;
    this.draw(parts, g, true);
    const gl = this.gl, px = new Uint8Array(4), r = this.cv.getBoundingClientRect();
    const sx = Math.round((x - r.left) / r.width * this.cv.width), sy = Math.round(this.cv.height - (y - r.top) / r.height * this.cv.height);
    gl.readPixels(sx, sy, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    this.draw(parts, g, false);
    return px[2] > 200 ? px[0] - 1 : -1;
  }
  fit(parts) { const b = Toy.bounds(parts); this.target = b.c.slice(); this.dist = Math.max(10, b.r * 4); }
  snapshot(parts, g, w = 256, hh = 256) {
    this.draw(parts, g); try { return this.cv.toDataURL('image/png'); } catch (e) { return null; }
  }
}

/* ===================== Studio screen ===================== */
function ToyStudio(proj) {
  const t = proj.toy, g = proj.gauge;
  let gl, raf = 0, selId = t.parts[0] ? t.parts[0].id : null, mode = 'orbit', layerOn = false, layerRow = 0, dirty = true;
  const save = () => { DB.upsert(proj); };
  const sel = () => t.parts.find(p => p.id === selId);
  const screen = {
    title: proj.name, full: true,
    actions: [{ icon: 'eye', label: T('Schema', 'Pattern'), on: () => { save(); openPattern(proj); } }, { icon: 'more', label: T('Altro', 'More'), on: () => projectMenu(proj) }],
    render(view) {
      const cv = h('canvas', { class: 'gl' });
      const modeBtn = h('button', { class: 'pill', onclick: () => { mode = mode === 'orbit' ? 'move' : 'orbit'; updPills(); } });
      const layBtn = h('button', { class: 'pill', onclick: () => { layerOn = !layerOn; if (layerOn) { const p = sel(); if (!p || Toy.isDecor(p)) { const k = t.parts.find(q => !Toy.isDecor(q)); if (k) selId = k.id; } layerRow = 0; } updPills(); renderPanel(); dirty = true; } }, ico('layers'), T('Strati', 'Layers'));
      const knitBtn = h('button', { class: 'pill', onclick: () => { gl.knit = !gl.knit; updPills(); dirty = true; } }, T('Maglia', 'Stitches'));
      const fitBtn = h('button', { class: 'pill', onclick: () => { gl.fit(t.parts); dirty = true; } }, ico('reset'));
      const layerBar = h('div', { class: 'layerbar' });
      const bl = h('div', { class: 'ovl bl' }, layerBar);
      const stage = h('div', { class: 'stage' }, cv, h('div', { class: 'ovl tl' }, modeBtn), h('div', { class: 'ovl tr' }, layBtn, knitBtn, fitBtn), bl);
      const panel = h('div', { class: 'panel' });
      function updPills() {
        modeBtn.innerHTML = ''; modeBtn.appendChild(ico(mode === 'orbit' ? 'reset' : 'move')); modeBtn.appendChild(document.createTextNode(mode === 'orbit' ? T('Ruota vista', 'Rotate view') : T('Sposta pezzo', 'Move piece')));
        modeBtn.classList.toggle('on', mode === 'move'); layBtn.classList.toggle('on', layerOn); knitBtn.classList.toggle('on', gl && gl.knit);
        bl.style.display = layerOn ? 'flex' : 'none';
        if (layerOn) {
          const p = sel(); if (!p) return; const sl = Toy.slice(p, g), n = sl.counts.length;
          layerRow = clamp(layerRow, 0, n - 1);
          layerBar.innerHTML = '';
          const lab = h('span', { style: { minWidth: '108px' } }, `G${layerRow + 1}/${n} · ${sl.counts[layerRow]} m`);
          const r = h('input', { type: 'range', min: 0, max: n - 1, value: layerRow, style: { flex: '1' } });
          r.oninput = () => { layerRow = +r.value; lab.textContent = `G${layerRow + 1}/${n} · ${sl.counts[layerRow]} m`; dirty = true; };
          layerBar.append(lab, r);
        }
      }
      const wrap = h('div', { class: 'studio' }, stage, panel);
      view.appendChild(wrap);
      gl = new ToyGL(cv);
      if (gl.fail) { stage.appendChild(h('div', { class: 'empty' }, T('Anteprima 3D non disponibile su questo dispositivo.', '3D preview is not available on this device.'))); }
      gl.fit(t.parts); updPills();
      // gestures
      const pts = new Map(); let last = null, moved = 0, pinch0 = 0, dist0 = 0;
      cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; last = [e.clientX, e.clientY]; if (pts.size === 2) { const a = [...pts.values()]; pinch0 = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); dist0 = gl.dist; } });
      cv.addEventListener('pointermove', e => {
        if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
        if (pts.size === 2) { const a = [...pts.values()]; const d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); gl.dist = clamp(dist0 * pinch0 / d, 4, 200); moved += 10; dirty = true; return; }
        const dx = e.clientX - last[0], dy = e.clientY - last[1]; last = [e.clientX, e.clientY]; moved += Math.abs(dx) + Math.abs(dy);
        if (mode === 'move' && sel()) {
          const p = sel(), k = gl.dist / cv.getBoundingClientRect().height * 1.15;
          const rx = Math.cos(gl.yaw), rz = -Math.sin(gl.yaw);
          p.pos[0] = +(p.pos[0] + dx * k * rx).toFixed(2); p.pos[2] = +(p.pos[2] + dx * k * rz).toFixed(2); p.pos[1] = +(p.pos[1] - dy * k).toFixed(2);
          dirty = true; panelDirty = true;
        } else { gl.yaw -= dx * 0.01; gl.pitch = clamp(gl.pitch + dy * 0.008, -1.2, 1.4); dirty = true; }
      });
      const up = e => {
        if (pts.size === 1 && moved < 8) { const i = gl.pick(t.parts, g, e.clientX, e.clientY); if (i >= 0) { selId = t.parts[i].id; A.vibrate(8); renderPanel(); if (layerOn) updPills(); dirty = true; } }
        pts.delete(e.pointerId); if (panelDirty) { renderPanel(); save(); panelDirty = false; }
      };
      cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', e => pts.delete(e.pointerId));
      cv.addEventListener('wheel', e => { gl.dist = clamp(gl.dist * (e.deltaY > 0 ? 1.1 : 0.9), 4, 200); dirty = true; e.preventDefault(); }, { passive: false });
      let panelDirty = false;
      // render loop
      const loop = () => {
        if (dirty) { gl.layer = layerOn && sel() ? { id: selId, row: layerRow, only: false } : null; gl.sel = selId; gl.draw(t.parts, g); dirty = false; }
        raf = requestAnimationFrame(loop);
      };
      loop();
      screen.cleanup = () => { cancelAnimationFrame(raf); proj.thumb = toyThumb(t.parts, g); save(); };
      // panel
      function renderPanel() {
        panel.innerHTML = '';
        const chips = h('div', { class: 'chips' },
          h('button', { class: 'chip', style: { background: 'var(--accent)', color: '#fff', borderColor: 'var(--accent)' }, onclick: addPart }, T('+ Forma', '+ Shape')),
          t.parts.map(p => h('button', { class: 'chip' + (p.id === selId ? ' on' : ''), onclick: () => { selId = p.id; renderPanel(); updPills(); dirty = true; } }, h('i', { class: 'dot', style: { background: p.color } }), p.name + (p.mirror ? ' ×2' : ''))));
        panel.appendChild(chips);
        const p = sel();
        if (!p) { panel.appendChild(h('p', { class: 'muted small' }, T('Aggiungi una forma per iniziare.', 'Add a shape to start.'))); return; }
        const ch = () => { dirty = true; save(); if (layerOn) updPills(); };
        const decor = Toy.isDecor(p);
        panel.appendChild(h('div', { style: { display: 'flex', gap: '8px', alignItems: 'center', margin: '6px 0' } },
          h('input', { class: 'inp', value: p.name, style: { flex: '1', height: '42px' }, onchange: e => { p.name = e.target.value || p.name; renderPanel(); save(); } }),
          iconBtn('copy', () => { const c = deep(p); c.id = uid(); c.name = p.name + ' 2'; c.pos[0] += 1; t.parts.push(c); selId = c.id; renderPanel(); ch(); }, T('Duplica', 'Duplicate')),
          iconBtn('trash', () => confirmSheet(T('Eliminare «', 'Delete «') + p.name + '»?', T('Il pezzo verrà rimosso dal pupazzo.', 'The piece will be removed from the toy.'), T('Elimina', 'Delete'), () => { t.parts = t.parts.filter(q => q !== p); selId = t.parts[0] && t.parts[0].id; renderPanel(); ch(); }, true), 'Elimina')));
        if (!decor) {
          const shp = h('div', { class: 'chips' }, Object.keys(SHAPES).filter(k => !SHAPES[k].decor).map(k => h('button', { class: 'chip' + (p.shape === k ? ' on' : ''), onclick: () => { p.shape = k; renderPanel(); ch(); } }, svgEl(`<svg viewBox="0 0 24 24" style="width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2">${SHAPES[k].icon}</svg>`), SHAPES[k].name)));
          panel.appendChild(shp);
          if (p.shape === 'profilo') panel.appendChild(profileEditor(p, ch));
        }
        const fmtc = v => fmt(v, 1) + ' cm';
        panel.appendChild(h('div', { style: { marginTop: '6px' } },
          slider(decor ? T('Diametro', 'Diameter') : T('Larghezza', 'Width'), p.w, decor ? 0.4 : 1, decor ? 3 : 30, 0.1, v => { p.w = v; if (decor) p.h = v; ch(); }, fmtc),
          !decor ? slider(T('Altezza', 'Height'), p.h, 1, 40, 0.1, v => { p.h = v; ch(); }, fmtc) : null,
          !decor ? slider(T('Spessore', 'Depth'), p.d || 1, 0.25, 1, 0.05, v => { p.d = v; ch(); }, v => Math.round(v * 100) + '%') : null,
          slider(T('Su / giù', 'Up / down'), p.pos[1], -5, 50, 0.1, v => { p.pos[1] = v; ch(); }, fmtc),
          slider(T('Destra / sin.', 'Left / right'), p.pos[0], -20, 20, 0.1, v => { p.pos[0] = v; ch(); }, fmtc),
          slider(T('Avanti / dietro', 'Front / back'), p.pos[2], -20, 20, 0.1, v => { p.pos[2] = v; ch(); }, fmtc),
          !decor ? slider(T('Inclina avanti', 'Tilt forward'), p.rot[0], -180, 180, 1, v => { p.rot[0] = v; ch(); }, v => v + '°') : null,
          !decor ? slider(T('Inclina lato', 'Tilt sideways'), p.rot[2], -180, 180, 1, v => { p.rot[2] = v; ch(); }, v => v + '°') : null,
          !decor ? slider(T('Gira', 'Turn'), p.rot[1], -180, 180, 1, v => { p.rot[1] = v; ch(); }, v => v + '°') : null));
        panel.appendChild(switchEl(T('Specchia (coppia destra/sinistra)', 'Mirror (left/right pair)'), p.mirror, v => { p.mirror = v; if (v && Math.abs(p.pos[0]) < 0.5) p.pos[0] = 2; renderPanel(); ch(); }, T('Per braccia, gambe, orecchie, occhi', 'For arms, legs, ears, eyes')));
        if (!decor && ['cilindro', 'cono', 'capsula', 'cupola', 'profilo'].includes(p.shape)) {
          panel.appendChild(switchEl(T('Aperto in alto', 'Open at the top'), p.openTop, v => { p.openTop = v; ch(); }, T('Per i pezzi da cucire con il bordo aperto', 'For pieces sewn on with an open edge')));
          if (p.shape !== 'capsula') panel.appendChild(switchEl(T('Aperto in basso', 'Open at the bottom'), p.openBottom, v => { p.openBottom = v; ch(); }));
        }
        panel.appendChild(h('div', { class: 'field' }, h('label', null, T('Colore', 'Colour')), swatches(p.color, c => { p.color = c; renderPanel(); ch(); })));
        if (!decor) {
          panel.appendChild(h('div', { class: 'field' }, h('label', null, T('Righe', 'Stripes')), seg([[0, T('Nessuna', 'None')], [1, T('Ogni giro', 'Every rnd')], [2, T('Ogni 2', 'Every 2')], [3, T('Ogni 3', 'Every 3')], [4, T('Ogni 4', 'Every 4')]], p.stripe || 0, v => { p.stripe = v; renderPanel(); ch(); })));
          if (p.stripe) panel.appendChild(h('div', { class: 'field' }, h('label', null, T('Secondo colore', 'Second colour')), swatches(p.color2, c => { p.color2 = c; renderPanel(); ch(); })));
          const sl = Toy.slice(p, g);
          panel.appendChild(h('div', { class: 'note sage small' }, T(`Questo pezzo: ${sl.counts.length} giri, da ${sl.counts[0]} a ${Math.max(...sl.counts)} maglie. ${p.mirror ? 'Da fare 2 volte.' : ''}`, `This piece: ${sl.counts.length} rounds, from ${sl.counts[0]} to ${Math.max(...sl.counts)} stitches. ${p.mirror ? 'Make 2.' : ''}`)));
        }
      }
      function addPart() {
        sheet(h('div', null, h('h2', { style: { marginTop: 0 } }, T('Aggiungi una forma', 'Add a shape')), h('div', { class: 'grid3' },
          Object.keys(SHAPES).map(k => h('button', { class: 'tile', style: { minHeight: '96px', alignItems: 'center', textAlign: 'center' }, onclick: () => {
            closeSheet(); const b = Toy.bounds(t.parts);
            const np = Toy.newPart(k, { pos: [0, Math.max(3, b.c[1] + b.h * 0.2), SHAPES[k].decor ? b.r * 0.6 : 0], color: SHAPES[k].decor ? '#222222' : (sel() ? sel().color : '#E8CFA8') });
            t.parts.push(np); selId = np.id; renderPanel(); dirty = true; save(); toast(T('Trascina con «Sposta pezzo» o usa i cursori', 'Drag it with «Move piece» or use the sliders'));
          } }, svgEl(`<svg viewBox="0 0 24 24" style="width:36px;height:36px;fill:var(--accentSoft);stroke:var(--accent2);stroke-width:1.6">${SHAPES[k].icon}</svg>`), h('b', { style: { fontSize: '14px' } }, SHAPES[k].name))))));
      }
      renderPanel();
      new ResizeObserver(() => { dirty = true; }).observe(stage);
    }
  };
  return screen;
}
function swatches(cur, on) {
  return h('div', { class: 'swatches' }, TOY_COLORS.map(c => h('button', { class: 'sw' + (c.toUpperCase() === String(cur).toUpperCase() ? ' on' : ''), style: { background: c }, title: colorName(c), onclick: () => on(c) })));
}
function profileEditor(p, onCh) {
  const cv = h('canvas', { class: 'profile-cv' }); let drag = -1;
  const draw = () => {
    const r = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1; cv.width = r.width * dpr; cv.height = r.height * dpr;
    const c = cv.getContext('2d'); c.scale(dpr, dpr); const W = r.width, H = r.height, cx = W / 2, pad = 18, n = p.prof.length;
    const X = v => v * (W / 2 - 30), Y = i => H - pad - (H - 2 * pad) * i / (n - 1);
    c.fillStyle = '#F4DED3'; c.strokeStyle = '#A94F31'; c.lineWidth = 2; c.beginPath();
    const tmp = Object.assign({}, p, { w: 2, h: 1 }); const prof = Toy.profile(tmp);
    prof.forEach((q, i) => { const x = cx + X(q[1]), y = H - pad - (H - 2 * pad) * (q[0] + 0.5); i ? c.lineTo(x, y) : c.moveTo(x, y); });
    for (let i = prof.length - 1; i >= 0; i--) { const q = prof[i]; c.lineTo(cx - X(q[1]), H - pad - (H - 2 * pad) * (q[0] + 0.5)); }
    c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = '#3B2A2033'; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(cx, 6); c.lineTo(cx, H - 6); c.stroke(); c.setLineDash([]);
    p.prof.forEach((v, i) => { c.fillStyle = '#C2603F'; c.beginPath(); c.arc(cx + X(v), Y(i), 9, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(cx + X(v), Y(i), 4, 0, 7); c.fill(); });
  };
  const hit = e => { const r = cv.getBoundingClientRect(), n = p.prof.length, pad = 18; return clamp(Math.round((r.height - pad - (e.clientY - r.top)) / (r.height - 2 * pad) * (n - 1)), 0, n - 1); };
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); drag = hit(e); move(e); });
  const move = e => { if (drag < 0) return; const r = cv.getBoundingClientRect(); p.prof[drag] = +clamp(Math.abs(e.clientX - r.left - r.width / 2) / (r.width / 2 - 30), 0.05, 1.2).toFixed(3); draw(); onCh(); };
  cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', () => drag = -1);
  setTimeout(draw, 30);
  return h('div', { class: 'field' }, h('label', null, T('Trascina i punti per disegnare la sagoma', 'Drag the points to draw the outline')), cv);
}

/* offscreen thumbnails */
let _thumbGL = null;
function toyThumb(parts, g, size = 200) {
  try {
    if (!_thumbGL) { const c = document.createElement('canvas'); c.width = size; c.height = size; _thumbGL = new ToyGL(c); _thumbGL.fixed = true; }
    const T = _thumbGL; if (T.fail) return null;
    T.cv.width = size; T.cv.height = size; T.fit(parts); T.dist *= 0.86; T.yaw = 0.45; T.pitch = 0.15; T.layer = null; T.sel = null; T.knit = true;
    T.draw(parts, g);
    const o = document.createElement('canvas'); o.width = size; o.height = size; const c = o.getContext('2d');
    c.fillStyle = '#F4E9DA'; c.fillRect(0, 0, size, size); c.drawImage(T.cv, 0, 0);
    return o.toDataURL('image/jpeg', 0.82);
  } catch (e) { return null; }
}
