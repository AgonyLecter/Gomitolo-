/* Gomitolo — Editor di schemi a colori (jacquard / intarsio / pixel art) */
'use strict';

const SYMBOLS = ['', '●', '×', '▲', '■', '○', '◆', '+', '★', '▼', '◇', '□', '♥', '◐', '#', '%'];
const YARN_PALETTE = ['#FFFFFF', '#F3EBDD', '#E8CFA8', '#C9A27E', '#A8744F', '#6E4A32', '#3E2A1E', '#222222', '#4A4A4A', '#9A9A9A', '#D6D6D6',
  '#FFE45C', '#E9B44C', '#D9A441', '#F28C28', '#E05A2B', '#C2603F', '#B3261E', '#7A1F2B', '#F2A7B5', '#D45D79', '#9C2A6B', '#8C5A7A', '#6C4F9C', '#3B2F7A',
  '#1F3A93', '#3D6B8C', '#5E8AA8', '#7EC4CF', '#2E8B8B', '#1E5E52', '#4F7A4B', '#7E9A7A', '#9BC53D', '#3FA34D', '#C7E5C2'];

const Chart = {
  blank(w = 30, hh = 30) { return { w, h: hh, cells: new Array(w * hh).fill(0), palette: [{ c: '#F3EBDD', n: T('Fondo', 'Background') }, { c: '#C2603F', n: T('Colore 2', 'Colour 2') }], flat: true }; },
  counts(ch) { const n = new Array(ch.palette.length).fill(0); ch.cells.forEach(v => n[v]++); return n; },
  rowRuns(ch, row, rs) { // row 0 = bottom; returns runs in working order
    const y = ch.h - 1 - row, out = [];
    const order = []; for (let x = 0; x < ch.w; x++) order.push(x);
    if (rs) order.reverse();
    order.forEach(x => { const v = ch.cells[y * ch.w + x]; if (out.length && out[out.length - 1][0] === v) out[out.length - 1][1]++; else out.push([v, 1]); });
    return out;
  },
  isRS(ch, row) { return !ch.flat || row % 2 === 0; },
  render(ch, c, opt) { // draw to 2D context
    const { cw, chh, ox, oy, grid, symbols, highlight } = opt;
    for (let y = 0; y < ch.h; y++) for (let x = 0; x < ch.w; x++) {
      const v = ch.cells[y * ch.w + x]; c.fillStyle = ch.palette[v] ? ch.palette[v].c : '#fff';
      c.fillRect(ox + x * cw, oy + y * chh, cw + 0.5, chh + 0.5);
    }
    if (symbols && cw > 7) {
      c.font = `${Math.min(cw, chh) * 0.62}px system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle';
      for (let y = 0; y < ch.h; y++) for (let x = 0; x < ch.w; x++) {
        const v = ch.cells[y * ch.w + x]; if (!v) continue; const col = ch.palette[v].c;
        const lum = hex2rgb(col).reduce((a, b, i) => a + b * [0.3, 0.59, 0.11][i], 0);
        c.fillStyle = lum > 0.55 ? '#000a' : '#fffc'; c.fillText(SYMBOLS[v % SYMBOLS.length], ox + x * cw + cw / 2, oy + y * chh + chh / 2 + 1);
      }
    }
    if (grid && cw > 4) {
      c.strokeStyle = 'rgba(59,42,32,.18)'; c.lineWidth = 1; c.beginPath();
      for (let x = 0; x <= ch.w; x++) { c.moveTo(ox + x * cw, oy); c.lineTo(ox + x * cw, oy + ch.h * chh); }
      for (let y = 0; y <= ch.h; y++) { c.moveTo(ox, oy + y * chh); c.lineTo(ox + ch.w * cw, oy + y * chh); }
      c.stroke();
      c.strokeStyle = 'rgba(59,42,32,.5)'; c.beginPath();
      for (let x = 0; x <= ch.w; x += 10) { const xx = ox + (ch.w - x) * cw; c.moveTo(xx, oy); c.lineTo(xx, oy + ch.h * chh); }
      for (let y = 0; y <= ch.h; y += 10) { const yy = oy + (ch.h - y) * chh; c.moveTo(ox, yy); c.lineTo(ox + ch.w * cw, yy); }
      c.stroke();
    }
    if (highlight != null) {
      const y = ch.h - 1 - highlight;
      c.fillStyle = 'rgba(255,252,247,.55)'; c.fillRect(ox, oy, ch.w * cw, y * chh); c.fillRect(ox, oy + (y + 1) * chh, ch.w * cw, (ch.h - y - 1) * chh);
      c.strokeStyle = '#C2603F'; c.lineWidth = 3; c.strokeRect(ox - 1, oy + y * chh - 1, ch.w * cw + 2, chh + 2);
    }
  },
  image(ch, g, maxW = 900, withNums = true) {
    const ratio = g.rows / g.sts; let cw = Math.max(4, Math.floor((maxW - 60) / ch.w)); const chh = cw / ratio;
    const W = ch.w * cw + (withNums ? 40 : 0), H = ch.h * chh + (withNums ? 26 : 0);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
    c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
    this.render(ch, c, { cw, chh, ox: 0, oy: 0, grid: withNums, symbols: withNums });
    if (withNums) {
      c.fillStyle = '#3B2A20'; c.font = '11px system-ui'; c.textBaseline = 'middle';
      for (let r = 0; r < ch.h; r++) if (r === 0 || (r + 1) % 5 === 0) { const y = (ch.h - 1 - r) * chh + chh / 2; c.textAlign = 'left'; c.fillText(String(r + 1), ch.w * cw + 4, y); }
      c.textAlign = 'center';
      for (let x = 0; x < ch.w; x++) if (x === 0 || (x + 1) % 5 === 0) c.fillText(String(x + 1), (ch.w - 1 - x) * cw + cw / 2, ch.h * chh + 13);
    }
    return cv;
  },
  /* image -> chart */
  quantize(pixels, k) { // pixels: array of [r,g,b]
    const samp = pixels.length > 5000 ? pixels.filter((_, i) => i % Math.ceil(pixels.length / 5000) === 0) : pixels.slice();
    const d2 = (a, b) => (a[0] - b[0]) ** 2 * 0.3 + (a[1] - b[1]) ** 2 * 0.59 + (a[2] - b[2]) ** 2 * 0.11;
    const cen = [samp[Math.floor(samp.length / 2)].slice()];
    while (cen.length < k) { let best = null, bd = -1; samp.forEach(p => { const d = Math.min(...cen.map(c => d2(p, c))); if (d > bd) { bd = d; best = p; } }); if (bd <= 0) break; cen.push(best.slice()); }
    for (let it = 0; it < 10; it++) {
      const acc = cen.map(() => [0, 0, 0, 0]);
      samp.forEach(p => { let bi = 0, bd = 1e12; cen.forEach((c, i) => { const d = d2(p, c); if (d < bd) { bd = d; bi = i; } }); const a = acc[bi]; a[0] += p[0]; a[1] += p[1]; a[2] += p[2]; a[3]++; });
      acc.forEach((a, i) => { if (a[3]) cen[i] = [a[0] / a[3], a[1] / a[3], a[2] / a[3]]; });
    }
    return { cen, near: p => { let bi = 0, bd = 1e12; cen.forEach((c, i) => { const d = d2(p, c); if (d < bd) { bd = d; bi = i; } }); return bi; } };
  },
  fromImage(img, g, w, k, pixel) {
    const ratio = g.rows / g.sts; const hh = Math.max(1, Math.round(w * img.height / img.width * ratio));
    const cv = document.createElement('canvas'); const c = cv.getContext('2d');
    let px = [];
    if (pixel) { cv.width = img.width; cv.height = img.height; c.imageSmoothingEnabled = false; c.drawImage(img, 0, 0); const d = c.getImageData(0, 0, img.width, img.height).data;
      for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) { const sx = Math.min(img.width - 1, Math.floor((x + 0.5) * img.width / w)), sy = Math.min(img.height - 1, Math.floor((y + 0.5) * img.height / hh)); const i = (sy * img.width + sx) * 4; px.push(d[i + 3] < 100 ? [255, 255, 255] : [d[i], d[i + 1], d[i + 2]]); } }
    else { cv.width = w; cv.height = hh; c.imageSmoothingQuality = 'high'; c.fillStyle = '#fff'; c.fillRect(0, 0, w, hh); c.drawImage(img, 0, 0, w, hh); const d = c.getImageData(0, 0, w, hh).data; for (let i = 0; i < w * hh; i++) px.push([d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]); }
    const q = this.quantize(px, k);
    let cells = px.map(q.near);
    const cnt = q.cen.map((_, i) => cells.filter(v => v === i).length);
    const order = q.cen.map((_, i) => i).filter(i => cnt[i] > 0).sort((a, b) => cnt[b] - cnt[a]);
    const remap = {}; order.forEach((o, i) => remap[o] = i);
    cells = cells.map(v => remap[v]);
    const toHex = c => '#' + c.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('').toUpperCase();
    return { w, h: hh, cells, palette: order.map((o, i) => ({ c: toHex(q.cen[o]), n: i === 0 ? T('Fondo', 'Background') : T('Colore ', 'Colour ') + (i + 1) })), flat: true };
  },
  pattern(proj) {
    const ch = proj.chart, g = proj.gauge, cnt = this.counts(ch);
    const steps = [
      { t: T(`Lo schema è largo <b class="cnt">${ch.w} maglie</b> e alto <b class="cnt">${ch.h} ${ch.flat ? 'ferri' : 'giri'}</b>: ogni quadretto è una maglia.`, `The chart is <b class="cnt">${ch.w} stitches</b> wide and <b class="cnt">${ch.h} ${ch.flat ? 'rows' : 'rounds'}</b> tall: each square is one stitch.`) },
      { t: ch.flat ? T('Lavori in piano: i ferri dispari (diritto del lavoro) si leggono da destra a sinistra, i ferri pari (rovescio) da sinistra a destra. Il ferro 1 è quello in basso.', 'Worked flat: odd (right-side) rows are read from right to left, even (wrong-side) rows from left to right. Row 1 is at the bottom.') : T('Lavori in tondo: tutti i giri si leggono da destra a sinistra, partendo dal basso.', 'Worked in the round: every round is read from right to left, starting at the bottom.') },
      { t: T('Se un colore resta fermo per più di 5 maglie, intreccia il filo sul retro (jacquard) per non lasciare fili lunghi. Per grandi zone di colore usa un gomitolino separato per ogni zona (intarsio).', 'If a colour is not used for more than 5 stitches, catch the float at the back (stranded colourwork) to avoid long floats. For large colour areas use a separate bobbin for each area (intarsia).') }
    ];
    const rows = [];
    for (let r = 0; r < ch.h; r++) {
      const rs = this.isRS(ch, r), runs = this.rowRuns(ch, r, rs);
      rows.push({ t: `<b>${ch.flat ? T('Ferro', 'Row') : T('Giro', 'Round')} ${r + 1}</b> (${rs ? (ch.flat ? T('DL, da destra', 'RS, from right') : T('da destra', 'from right')) : T('RL, da sinistra', 'WS, from left')}): ` + runs.map(([v, n]) => `${n} ${esc(ch.palette[v].n)}`).join(', '), row: r });
    }
    const m = cnt.map(n => K.yarnM(n, g) * 1.15);
    return {
      title: proj.name, chart: true,
      summary: [[ch.w + ' × ' + ch.h, T('maglie × ', 'stitches × ') + (ch.flat ? W.rows : W.rnds)], [fmt(K.cm(ch.w, g)) + ' × ' + fmt(K.cmR(ch.h, g)), 'cm'], [ch.palette.length + T(' colori', ' colours'), ''], [Math.ceil(m.reduce((a, b) => a + b, 0) / 5) * 5 + ' m', T('di lana', 'of yarn')]],
      materials: ch.palette.map((p, i) => `<i style="display:inline-block;width:14px;height:14px;border-radius:4px;background:${p.c};border:1px solid #0002;vertical-align:-2px"></i> ${SYMBOLS[i] ? '<b>' + SYMBOLS[i] + '</b> ' : ''}${esc(p.n)} — ${cnt[i]} ${W.st}, ${T('circa', 'about')} ${Math.max(1, Math.ceil(m[i]))} ${T('m di lana', 'm of yarn')}`).concat([T(`Ferri ${g.needle} mm`, `${g.needle} mm needles`)]),
      svg: null, sections: [{ title: T('Come leggere lo schema', 'How to read the chart'), steps }, { title: T('Ferro per ferro', 'Row by row'), steps: rows, collapsed: true }], warn: [], notes: [T(`Campione: ${g.sts} m × ${g.rows} ferri = 10 cm. I quadretti sono disegnati con le proporzioni reali della maglia.`, `Gauge: ${g.sts} sts × ${g.rows} rows = 10 cm. The squares are drawn with the real proportions of a stitch.`)]
    };
  }
};

function ChartEditor(proj) {
  const ch = proj.chart, g = proj.gauge;
  let tool = 'pen', color = Math.min(1, ch.palette.length - 1), mirror = false, showGrid = true, real = true;
  let scale = 1, ox = 20, oy = 20, cv, ctx, wrap, palEl, info, undo = [], redo = [], raf = 0;
  const save = () => DB.upsert(proj);
  const cellSize = () => { const base = 18 * scale; return real ? [base, base / (g.rows / g.sts)] : [base, base]; };
  const snap = () => { undo.push(ch.cells.slice()); if (undo.length > 60) undo.shift(); redo = []; };
  const draw = () => {
    cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
      const r = wrap.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = r.width * dpr; cv.height = r.height * dpr; cv.style.width = r.width + 'px'; cv.style.height = r.height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, r.width, r.height);
      const [cw, chh] = cellSize();
      ctx.fillStyle = 'rgba(0,0,0,.08)'; ctx.fillRect(ox + 3, oy + 4, ch.w * cw, ch.h * chh);
      Chart.render(ch, ctx, { cw, chh, ox, oy, grid: showGrid, symbols: false });
      ctx.fillStyle = '#3B2A20'; ctx.font = '600 10px system-ui'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      if (chh > 5) for (let rr = 0; rr < ch.h; rr++) if (rr === 0 || (rr + 1) % 5 === 0) ctx.fillText(rr + 1, ox + ch.w * cw + 4, oy + (ch.h - 1 - rr) * chh + chh / 2);
      if (mirror) { ctx.strokeStyle = '#5E8AA8'; ctx.setLineDash([6, 4]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ox + ch.w * cw / 2, oy - 6); ctx.lineTo(ox + ch.w * cw / 2, oy + ch.h * chh + 6); ctx.stroke(); ctx.setLineDash([]); }
      info.textContent = `${ch.w} × ${ch.h} ${W.st} · ${fmt(K.cm(ch.w, g))} × ${fmt(K.cmR(ch.h, g))} cm`;
    });
  };
  const cellAt = (x, y) => { const r = cv.getBoundingClientRect(), [cw, chh] = cellSize(); const cx = Math.floor((x - r.left - ox) / cw), cy = Math.floor((y - r.top - oy) / chh); return (cx >= 0 && cy >= 0 && cx < ch.w && cy < ch.h) ? [cx, cy] : null; };
  const paint = (cx, cy, v) => { ch.cells[cy * ch.w + cx] = v; if (mirror) ch.cells[cy * ch.w + (ch.w - 1 - cx)] = v; };
  const flood = (cx, cy, v) => {
    const t0 = ch.cells[cy * ch.w + cx]; if (t0 === v) return; const st = [[cx, cy]];
    while (st.length) { const [x, y] = st.pop(); if (x < 0 || y < 0 || x >= ch.w || y >= ch.h || ch.cells[y * ch.w + x] !== t0) continue; ch.cells[y * ch.w + x] = v; st.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
  };
  const line = (a, b, v) => { let [x0, y0] = a; const [x1, y1] = b; const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy; for (;;) { paint(x0, y0, v); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } };

  function renderPal() {
    palEl.innerHTML = ''; const cnt = Chart.counts(ch);
    ch.palette.forEach((p, i) => {
      const b = h('button', { class: 'sw' + (i === color ? ' on' : ''), style: { background: p.c } }, h('small', null, SYMBOLS[i] || '·'));
      let lp; b.onpointerdown = () => { lp = setTimeout(() => { lp = null; editColor(i); }, 500); };
      b.onpointerup = () => { if (lp) { clearTimeout(lp); color = i; if (tool === 'erase' || tool === 'pick') tool = 'pen'; renderTools(); renderPal(); } };
      b.onpointerleave = () => lp && clearTimeout(lp);
      b.title = p.n + ' (' + cnt[i] + ')';
      palEl.appendChild(b);
    });
    if (ch.palette.length < 16) palEl.appendChild(h('button', { class: 'sw add', onclick: () => { ch.palette.push({ c: YARN_PALETTE[(ch.palette.length * 7) % YARN_PALETTE.length], n: T('Colore ', 'Colour ') + (ch.palette.length + 1) }); color = ch.palette.length - 1; editColor(color); save(); } }, '+'));
  }
  function editColor(i) {
    const p = ch.palette[i]; const name = h('input', { class: 'inp', value: p.n });
    const prev = h('div', { style: { height: '54px', borderRadius: '14px', background: p.c, border: '1px solid var(--line)', marginBottom: '10px' } });
    const grid = h('div', { class: 'swatches' }, YARN_PALETTE.map(c => h('button', { class: 'sw' + (c === p.c ? ' on' : ''), style: { background: c }, onclick: e => { p.c = c; prev.style.background = c; $$('.sw', grid).forEach(x => x.classList.remove('on')); e.currentTarget.classList.add('on'); } })));
    const hexI = h('input', { class: 'inp', value: p.c, onchange: e => { if (/^#[0-9a-f]{6}$/i.test(e.target.value)) { p.c = e.target.value.toUpperCase(); prev.style.background = p.c; } } });
    sheet(h('div', null, h('h2', { style: { marginTop: 0 } }, T('Colore ', 'Colour ') + (i + 1)), prev, field(T('Nome della lana', 'Yarn name'), name), grid, field(T('Codice colore', 'Colour code'), hexI),
      h('div', { class: 'btns' },
        i > 0 ? h('button', { class: 'btn sec', onclick: () => { snap(); ch.cells = ch.cells.map(v => v === i ? 0 : v > i ? v - 1 : v); ch.palette.splice(i, 1); color = Math.min(color, ch.palette.length - 1); closeSheet(); renderPal(); draw(); save(); } }, T('Elimina', 'Delete')) : null,
        h('button', { class: 'btn', onclick: () => { p.n = name.value || p.n; closeSheet(); renderPal(); draw(); save(); } }, T('Fatto', 'Done')))));
  }
  let toolsEl;
  function renderTools() {
    toolsEl.innerHTML = '';
    const T = (id, icon, on) => h('button', { class: 'tbtn' + (tool === id || on ? ' on' : ''), onclick: () => { if (id === 'mirror') { mirror = !mirror; draw(); } else if (id === 'grid') { showGrid = !showGrid; draw(); } else tool = id; renderTools(); } }, ico(icon));
    toolsEl.append(T('pen', 'pen'), T('line', 'line'), T('rect', 'rect'), T('fill', 'fill'), T('pick', 'pick'), T('erase', 'erase'), T('mirror', 'mirror', mirror), T('grid', 'grid', showGrid),
      h('button', { class: 'tbtn', onclick: () => { if (!undo.length) return; redo.push(ch.cells.slice()); ch.cells = undo.pop(); draw(); save(); } }, ico('undo')),
      h('button', { class: 'tbtn', onclick: () => { if (!redo.length) return; undo.push(ch.cells.slice()); ch.cells = redo.pop(); draw(); save(); } }, ico('redo')));
  }
  const screen = {
    title: proj.name, full: true,
    actions: [{ icon: 'image', label: T('Da foto', 'From photo'), on: () => importImage() }, { icon: 'eye', label: T('Schema', 'Pattern'), on: () => { save(); openPattern(proj); } }, { icon: 'more', label: T('Altro', 'More'), on: () => chartMenu() }],
    render(view) {
      cv = h('canvas'); ctx = cv.getContext('2d'); wrap = h('div', { class: 'cv-wrap' }, cv);
      info = h('div', { class: 'small muted', style: { fontWeight: '600', flex: '1', textAlign: 'right' } });
      palEl = h('div', { class: 'pal' }); toolsEl = h('div', { class: 'toolrow' });
      const realBtn = h('button', { class: 'chip', onclick: () => { real = !real; realBtn.textContent = real ? T('Proporzioni reali', 'Real proportions') : T('Quadretti', 'Square grid'); draw(); } }, T('Proporzioni reali', 'Real proportions'));
      view.appendChild(h('div', { class: 'ced' }, wrap, h('div', { class: 'tools' }, toolsEl, palEl, h('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' } }, realBtn, info))));
      renderTools(); renderPal();
      // fit
      setTimeout(() => { const r = wrap.getBoundingClientRect(); const [cw, chh] = [18, real ? 18 / (g.rows / g.sts) : 18]; scale = Math.min((r.width - 50) / (ch.w * cw), (r.height - 30) / (ch.h * chh)); scale = clamp(scale, 0.15, 4); const [a, b] = cellSize(); ox = (r.width - ch.w * a) / 2 - 8; oy = (r.height - ch.h * b) / 2; draw(); }, 20);
      // gestures
      const pts = new Map(); let stroke = null, startCell = null, base = null, pz = null;
      wrap.addEventListener('pointerdown', e => {
        wrap.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
        if (pts.size === 1) {
          const c = cellAt(e.clientX, e.clientY); stroke = { before: ch.cells.slice(), last: c }; startCell = c;
          if (!c) return;
          if (tool === 'pick') { color = ch.cells[c[1] * ch.w + c[0]]; tool = 'pen'; renderTools(); renderPal(); stroke = null; return; }
          if (tool === 'fill') { snap(); flood(c[0], c[1], color); if (mirror) flood(ch.w - 1 - c[0], c[1], color); draw(); save(); stroke = null; renderPal(); return; }
          if (tool === 'pen' || tool === 'erase') { paint(c[0], c[1], tool === 'erase' ? 0 : color); draw(); }
          base = ch.cells.slice();
        } else if (pts.size === 2) {
          if (stroke) { ch.cells = stroke.before; stroke = null; draw(); }
          const a = [...pts.values()]; pz = { d: Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]), mx: (a[0][0] + a[1][0]) / 2, my: (a[0][1] + a[1][1]) / 2, s: scale, ox, oy };
        }
      });
      wrap.addEventListener('pointermove', e => {
        if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
        if (pts.size === 2 && pz) {
          const a = [...pts.values()], d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]), mx = (a[0][0] + a[1][0]) / 2, my = (a[0][1] + a[1][1]) / 2;
          const r = wrap.getBoundingClientRect(); const ns = clamp(pz.s * d / pz.d, 0.1, 6), k = ns / pz.s;
          scale = ns; ox = mx - r.left - (pz.mx - r.left - pz.ox) * k; oy = my - r.top - (pz.my - r.top - pz.oy) * k; draw(); return;
        }
        if (!stroke) return; const c = cellAt(e.clientX, e.clientY); if (!c) return;
        if (tool === 'pen' || tool === 'erase') { if (stroke.last) line(stroke.last, c, tool === 'erase' ? 0 : color); else paint(c[0], c[1], color); stroke.last = c; draw(); }
        else if ((tool === 'line' || tool === 'rect') && startCell) {
          ch.cells = base.slice();
          if (tool === 'line') line(startCell, c, color);
          else { const [x0, x1] = [Math.min(startCell[0], c[0]), Math.max(startCell[0], c[0])], [y0, y1] = [Math.min(startCell[1], c[1]), Math.max(startCell[1], c[1])]; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) paint(x, y, color); }
          draw();
        }
      });
      const end = e => {
        pts.delete(e.pointerId);
        if (pts.size === 0) { if (stroke && stroke.before.join() !== ch.cells.join()) { undo.push(stroke.before); redo = []; save(); renderPal(); } stroke = null; pz = null; }
      };
      wrap.addEventListener('pointerup', end); wrap.addEventListener('pointercancel', end);
      wrap.addEventListener('wheel', e => { e.preventDefault(); scale = clamp(scale * (e.deltaY > 0 ? 0.9 : 1.1), 0.1, 6); draw(); }, { passive: false });
      new ResizeObserver(draw).observe(wrap);
    }
  };
  function resizeSheet() {
    let W = ch.w, H = ch.h;
    const lab = h('div', { class: 'note sage' });
    const upd = () => lab.textContent = T(`${W} × ${H} maglie = ${fmt(K.cm(W, g))} × ${fmt(K.cmR(H, g))} cm con il tuo campione`, `${W} × ${H} stitches = ${fmt(K.cm(W, g))} × ${fmt(K.cmR(H, g))} cm with your gauge`);
    upd();
    sheet(h('div', null, h('h2', { style: { marginTop: 0 } }, T('Dimensioni dello schema', 'Chart size')),
      field(T('Larghezza (maglie)', 'Width (stitches)'), stepper(W, { min: 4, max: 300 }, v => { W = v; upd(); })),
      field(T('Altezza (ferri)', 'Height (rows)'), stepper(H, { min: 4, max: 400 }, v => { H = v; upd(); })), lab,
      h('div', { class: 'btns' }, h('button', { class: 'btn sec', onclick: closeSheet }, T('Annulla', 'Cancel')), h('button', { class: 'btn', onclick: () => {
        snap(); const nc = new Array(W * H).fill(0);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const sy = ch.h - H + y; if (sy >= 0 && x < ch.w) nc[y * W + x] = ch.cells[sy * ch.w + x]; }
        ch.w = W; ch.h = H; ch.cells = nc; undo = []; closeSheet(); save(); Nav.refresh();
      } }, T('Applica', 'Apply')))));
  }
  function chartMenu() {
    menuSheet(T('Schema', 'Chart'), [
      { icon: 'resize', label: T('Dimensioni', 'Size'), sub: `${ch.w} × ${ch.h} ${W.st}`, on: resizeSheet },
      { icon: 'image', label: T('Crea da foto o pixel art', 'Create from photo or pixel art'), sub: T('Carica un\'immagine dal telefono', 'Load an image from your phone'), on: importImage },
      { icon: 'mirror', label: T('Rifletti orizzontalmente', 'Flip horizontally'), on: () => { snap(); const n = ch.cells.slice(); for (let y = 0; y < ch.h; y++) for (let x = 0; x < ch.w; x++) n[y * ch.w + x] = ch.cells[y * ch.w + ch.w - 1 - x]; ch.cells = n; draw(); save(); } },
      { icon: 'trash', label: T('Svuota', 'Clear'), on: () => { snap(); ch.cells.fill(0); draw(); save(); } },
      { icon: 'layers', label: ch.flat ? T('Lavoro in piano (cambia in tondo)', 'Worked flat (switch to round)') : T('Lavoro in tondo (cambia in piano)', 'Worked in the round (switch to flat)'), sub: T('Cambia il verso di lettura dei ferri', 'Changes the reading direction of the rows'), on: () => { ch.flat = !ch.flat; save(); toast(ch.flat ? T('In piano', 'Flat') : T('In tondo', 'In the round')); } },
      { icon: 'more', label: T('Altre opzioni del progetto', 'More project options'), on: () => projectMenu(proj) }
    ]);
  }
  function importImage() {
    fileInput('image/*', url => {
      const img = new Image(); img.onload = () => {
        let W = Math.min(60, Math.max(10, Math.round(img.width > 200 ? 50 : img.width))), Kc = Math.min(6, ch.palette.length + 2), pixel = img.width <= 256;
        const prev = h('canvas', { style: { width: '100%', borderRadius: '12px', border: '1px solid var(--line)', background: '#fff' } });
        let res;
        const upd = () => { res = Chart.fromImage(img, g, W, Kc, pixel); const im = Chart.image(res, g, 640, false); prev.width = im.width; prev.height = im.height; prev.getContext('2d').drawImage(im, 0, 0); lab.textContent = `${res.w} × ${res.h} ${T('maglie', 'sts')} · ${res.palette.length} ${T('colori', 'colours')} · ${fmt(K.cm(res.w, g))} × ${fmt(K.cmR(res.h, g))} cm`; };
        const lab = h('div', { class: 'small muted', style: { margin: '6px 0', fontWeight: '600' } });
        sheet(h('div', null, h('h2', { style: { marginTop: 0 } }, T('Da immagine a schema', 'From image to chart')), prev, lab,
          field(T('Larghezza in maglie', 'Width in stitches'), stepper(W, { min: 8, max: 200 }, v => { W = v; upd(); })),
          field(T('Numero di colori (gomitoli)', 'Number of colours (yarns)'), stepper(Kc, { min: 2, max: 12 }, v => { Kc = v; upd(); })),
          field(T('Tipo di immagine', 'Image type'), seg([[true, 'Pixel art'], [false, T('Foto / disegno', 'Photo / drawing')]], pixel, v => { pixel = v; upd(); }), T('Pixel art: bordi netti, ideale per i personaggi dei videogiochi. Foto: sfuma i colori.', 'Pixel art: crisp edges, ideal for video-game characters. Photo: blends the colours.')),
          h('div', { class: 'note small' }, T('Usa solo immagini tue o che hai il diritto di usare, soprattutto se vendi il lavoro finito.', 'Only use your own images or images you have the right to use, especially if you sell the finished piece.')),
          h('div', { class: 'btns' }, h('button', { class: 'btn sec', onclick: closeSheet }, T('Annulla', 'Cancel')), h('button', { class: 'btn', onclick: () => { snap(); Object.assign(ch, res); color = Math.min(1, ch.palette.length - 1); closeSheet(); save(); Nav.refresh(); toast(T('Schema creato: puoi ritoccarlo a mano', 'Chart created: you can retouch it by hand')); } }, T('Usa questo schema', 'Use this chart')))));
        setTimeout(upd, 50);
      };
      img.src = url;
    });
  }
  return screen;
}
