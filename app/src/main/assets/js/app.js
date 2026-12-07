/* Gomitolo — schermate dell'app / app screens. Creato da AgonyApp */
'use strict';

const VERSION = '1.0';
const MADE_BY = T('Creato da AgonyApp', 'Created by AgonyApp');
const DATE_LOC = LANG === 'en' ? 'en-GB' : 'it-IT';
$$('#tabs [data-en]').forEach(s => s.textContent = s.dataset[LANG]);

const GICONS = {
  sweater: '<path d="M18 14l8-6h12l8 6 10 6-5 12-5-2v26H18V30l-5 2-5-12z" fill="#F4DED3" stroke="#A94F31" stroke-width="2.5" stroke-linejoin="round"/><path d="M26 8q6 6 12 0" fill="none" stroke="#A94F31" stroke-width="2.5"/><path d="M18 52h28" stroke="#A94F31" stroke-width="2" stroke-dasharray="2 3"/>',
  hat: '<path d="M14 44a18 20 0 0 1 36 0z" fill="#F6E8C8" stroke="#8A6418" stroke-width="2.5"/><rect x="12" y="42" width="40" height="9" rx="3" fill="#E9CF8F" stroke="#8A6418" stroke-width="2.5"/><circle cx="32" cy="18" r="6" fill="#F6E8C8" stroke="#8A6418" stroke-width="2.5"/>',
  scarf: '<path d="M18 10h14v30l6 14H24l-6-14z" fill="#E3EBDF" stroke="#4F6B4B" stroke-width="2.5" stroke-linejoin="round"/><path d="M32 22h14v10H32" fill="#E3EBDF" stroke="#4F6B4B" stroke-width="2.5"/><path d="M26 54v5M30 54v5M34 54v5" stroke="#4F6B4B" stroke-width="2"/>',
  cowl: '<ellipse cx="32" cy="20" rx="18" ry="6" fill="#EEDFE8" stroke="#6B3F5C" stroke-width="2.5"/><path d="M14 20v22a18 6 0 0 0 36 0V20" fill="#EEDFE8" stroke="#6B3F5C" stroke-width="2.5"/><path d="M20 26v18M26 27v19M32 27v19M38 27v19M44 26v18" stroke="#6B3F5C" stroke-width="1.5" opacity=".5"/>',
  socks: '<path d="M22 8h14v26l12 8a6 6 0 0 1-4 12H28a8 8 0 0 1-6-6z" fill="#DDE8F0" stroke="#3D6B8C" stroke-width="2.5" stroke-linejoin="round"/><path d="M22 14h14" stroke="#3D6B8C" stroke-width="2"/>',
  mittens: '<path d="M22 56V30q0-16 10-16t10 16v8l6-4q4 2 1 7l-7 7v8z" fill="#F4DED3" stroke="#A94F31" stroke-width="2.5" stroke-linejoin="round"/><path d="M22 50h20" stroke="#A94F31" stroke-width="2"/>',
  blanket: '<rect x="10" y="12" width="44" height="40" rx="4" fill="#F6E8C8" stroke="#8A6418" stroke-width="2.5"/><path d="M10 26h44M10 38h44M24 12v40M40 12v40" stroke="#8A6418" stroke-width="1.5" opacity=".45"/>'
};
const gIcon = (id, s = 40) => svgEl(`<svg viewBox="0 0 64 64" style="width:${s}px;height:${s}px">${GICONS[id] || ''}</svg>`);
const ART = {
  garment: '<svg viewBox="0 0 64 64">' + GICONS.sweater + '</svg>',
  toy: '<svg viewBox="0 0 64 64"><circle cx="32" cy="40" r="15" fill="#E8CFA8" stroke="#8A6418" stroke-width="2.5"/><circle cx="32" cy="20" r="11" fill="#E8CFA8" stroke="#8A6418" stroke-width="2.5"/><circle cx="23" cy="11" r="4.5" fill="#E8CFA8" stroke="#8A6418" stroke-width="2.5"/><circle cx="41" cy="11" r="4.5" fill="#E8CFA8" stroke="#8A6418" stroke-width="2.5"/><circle cx="28" cy="19" r="1.6" fill="#3B2A20"/><circle cx="36" cy="19" r="1.6" fill="#3B2A20"/><path d="M14 46h36M15 40h34M17 34h30" stroke="#8A6418" stroke-width="1.3" opacity=".4"/></svg>',
  chart: '<svg viewBox="0 0 64 64"><rect x="8" y="8" width="48" height="48" rx="6" fill="#fff" stroke="#3D6B8C" stroke-width="2.5"/><g fill="#5E8AA8"><rect x="20" y="16" width="8" height="8"/><rect x="36" y="16" width="8" height="8"/><rect x="12" y="24" width="40" height="8"/><rect x="16" y="32" width="32" height="8"/><rect x="24" y="40" width="16" height="8"/></g></svg>',
  gauge: '<svg viewBox="0 0 64 64"><rect x="10" y="10" width="44" height="44" rx="6" fill="#E3EBDF" stroke="#4F6B4B" stroke-width="2.5"/><path d="M10 21h44M10 32h44M10 43h44M21 10v44M32 10v44M43 10v44" stroke="#4F6B4B" stroke-width="1.5" opacity=".5"/><path d="M10 60h44" stroke="#C2603F" stroke-width="3"/></svg>'
};

/* ============ project factory ============ */
function newProject(type, extra) {
  const s = DB.settings();
  return Object.assign({ id: uid(), type, created: Date.now(), updated: Date.now(), gauge: deep(type === 'toy' ? TOY_GAUGE : s.gauge), progress: { done: {}, step: 0, count: 0, row: 0 } }, extra);
}
function createGarment(model, params, name) {
  const p = newProject('garment', { model, name: name || GARMENTS[model].name, params: garmentParams(model, params) });
  DB.upsert(p); Nav.push(GarmentEditor(p));
}
function createToy(tpl, name) {
  const p = newProject('toy', { name: name || tpl.name, toy: { name: name || tpl.name, parts: tpl.make() } });
  p.thumb = toyThumb(p.toy.parts, p.gauge); DB.upsert(p); Nav.push(ToyStudio(p));
}
function createChart(tpl, name) {
  const p = newProject('chart', { name: name || tpl.name, chart: tpl.make() });
  DB.upsert(p); Nav.push(ChartEditor(p));
}
function openProject(p) {
  if (p.type === 'garment') Nav.push(GarmentEditor(p));
  else if (p.type === 'toy') Nav.push(ToyStudio(p));
  else Nav.push(ChartEditor(p));
}
function computePattern(p) {
  if (p.type === 'garment') return GARMENTS[p.model].generate(p.params, p.gauge);
  if (p.type === 'toy') return Toy.pattern(p.toy, p.gauge);
  return Chart.pattern(p);
}
function thumbFor(p) {
  if (p.type === 'toy') return p.thumb ? h('img', { src: p.thumb, style: { width: '100%', height: '100%', objectFit: 'cover' } }) : svgEl(ART.toy);
  if (p.type === 'chart') { const cv = Chart.image(p.chart, { sts: 1, rows: 1 }, 120, false); cv.style.cssText = 'width:100%;height:100%;object-fit:contain;image-rendering:pixelated'; return cv; }
  return gIcon(p.model, 40);
}
const TYPE_LABEL = { garment: T('Capo', 'Garment'), toy: T('Pupazzo', 'Toy'), chart: T('Schema a colori', 'Colour chart') };
const TYPE_CLS = { garment: 'c-acc', toy: 'c-must', chart: 'c-sky' };

/* ============ HOME ============ */
function HomeScreen() {
  return {
    title: 'Gomitolo',
    actions: [{ icon: 'info', label: 'Info', on: () => Nav.push(InfoScreen()) }],
    render() {
      const all = DB.projects();
      const big = (cls, art, title, sub, on) => h('button', { class: 'tile big-tile', onclick: on }, h('div', { class: 'ill ' + cls, html: art }), h('div', null, h('b', null, title), h('span', { style: { display: 'block', marginTop: '3px' } }, sub)));
      return h('div', { class: 'page' },
        h('div', { class: 'hero' }, h('h1', null, T('Cosa creiamo oggi?', 'What shall we make today?')), h('p', null, T('Scegli cosa fare: Gomitolo calcola maglie, ferri e lana al posto tuo.', 'Pick a project: Gomitolo works out stitches, rows and yarn for you.'))),
        h('div', { class: 'list', style: { marginTop: '14px' } },
          big('c-acc', ART.garment, T('Capi su misura', 'Made-to-measure garments'), T('Maglioni, cardigan, berretti, sciarpe, calzini… con le taglie e lo schema.', 'Sweaters, cardigans, hats, scarves, socks… with sizes and schematics.'), () => Nav.push(GarmentPicker())),
          big('c-must', ART.toy, T('Studio Pupazzi 3D', '3D Toy Studio'), T('Costruisci un personaggio in 3D: l\'app lo divide in giri e ti dice ogni maglia.', 'Build a character in 3D: the app slices it into rounds and tells you every stitch.'), () => Nav.push(LibraryScreen('toy', true))),
          big('c-sky', ART.chart, T('Schemi a colori', 'Colour charts'), T('Disegna a quadretti o trasforma una pixel art in uno schema jacquard.', 'Draw on a grid or turn pixel art into a colourwork chart.'), () => Nav.push(LibraryScreen('chart', true)))),
        all.length ? h('h2', null, T('Continua a lavorare', 'Keep knitting')) : null,
        all.length ? h('div', { class: 'list' }, all.slice(0, 3).map(projRow)) : null,
        h('h2', null, T('Strumenti veloci', 'Quick tools')),
        h('div', { class: 'grid3' },
          quick(T('Campione', 'Gauge'), 'grid', () => Nav.push(GaugeTool())), quick(T('Aumenti', 'Increases'), 'plus', () => Nav.push(EvenTool())), quick(T('Contaferri', 'Row counter'), 'layers', () => Nav.push(CounterTool()))));
    }
  };
}
function quick(label, icon, on) { return h('button', { class: 'tile', style: { minHeight: '92px', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }, onclick: on }, ico(icon, 'style="width:28px;height:28px;fill:none;stroke:#C2603F;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"'), h('b', { style: { fontSize: '14px', fontFamily: 'var(--sans)' } }, label)); }
function projRow(p) {
  const done = Object.keys((p.progress || {}).done || {}).length;
  return h('button', { class: 'row-item', onclick: () => openProject(p) },
    h('div', { class: 'thumb ' + TYPE_CLS[p.type] }, thumbFor(p)),
    h('div', { class: 'txt' }, h('b', null, p.name), h('span', null, TYPE_LABEL[p.type] + ' · ' + new Date(p.updated).toLocaleDateString(DATE_LOC, { day: 'numeric', month: 'short' }) + (done ? ' · ' + done + T(' passi fatti', ' steps done') : ''))),
    iconBtn('more', e => { e.stopPropagation(); projectMenu(p); }, T('Altro', 'More')));
}

/* ============ GARMENTS ============ */
function GarmentPicker() {
  return {
    title: T('Capi su misura', 'Garments'),
    render() {
      const cats = {}; Object.keys(GARMENTS).forEach(k => (cats[GARMENTS[k].cat] = cats[GARMENTS[k].cat] || []).push(k));
      return h('div', { class: 'page' }, h('p', { class: 'muted' }, T('Scegli un modello: lo adatti alla taglia, alla lana e ai ferri che hai.', 'Choose a model: you adapt it to the size, yarn and needles you have.')),
        Object.keys(cats).map(c => [h('h2', null, c), h('div', { class: 'grid2 wide' }, cats[c].map(garmentTile))]));
    }
  };
}
const garmentTile = k => h('button', { class: 'tile', onclick: () => createGarment(k) }, h('div', { class: 'ill ' + GARMENTS[k].cls }, gIcon(k, 40)), h('b', null, GARMENTS[k].name), h('span', null, GARMENTS[k].desc));
function GarmentEditor(proj) {
  const M = GARMENTS[proj.model];
  return {
    title: proj.name,
    actions: [{ icon: 'more', label: T('Altro', 'More'), on: () => projectMenu(proj) }],
    render() {
      const p = proj.params, page = h('div', { class: 'page' }), prev = h('div'), form = h('div');
      const save = () => DB.upsert(proj);
      const updPrev = () => {
        prev.innerHTML = ''; let pat;
        try { pat = M.generate(p, proj.gauge); } catch (e) { prev.appendChild(h('div', { class: 'note warn' }, T('Valori non validi: ', 'Invalid values: ') + e.message)); return; }
        prev.append(h('div', { class: 'sum' }, pat.summary.map(([a, b]) => h('div', null, h('b', null, a), h('span', null, b)))));
        if (pat.svg) prev.append(h('div', { class: 'schem', html: pat.svg }));
        pat.warn.forEach(w => prev.append(h('div', { class: 'note warn small' }, w)));
      };
      const renderForm = () => {
        form.innerHTML = ''; const meas = [];
        M.params.forEach(q => {
          if (q.group === 'm') { meas.push(q); return; }
          if (q.type === 'seg') form.appendChild(field(q.label, seg(q.options, p[q.k], v => { p[q.k] = v; M.onChange && M.onChange(p, q.k); save(); if (M.onChange) renderForm(); updPrev(); })));
          else if (q.type === 'size') form.appendChild(field(q.label, h('div', { class: 'chips' }, Object.keys(q.table).map(k => h('button', { class: 'chip' + (p.size === k ? ' on' : ''), onclick: () => { applySize(M, p, k); save(); renderForm(); updPrev(); } }, q.table[k][0])), h('button', { class: 'chip custom' + (p.size === 'custom' ? ' on' : '') }, CUSTOM))));
          else if (q.type === 'num') form.appendChild(field(q.label, stepper(p[q.k], { min: q.min, max: q.max, step: q.step || 1, unit: q.unit, dec: 1 }, v => { p[q.k] = v; save(); updPrev(); }), q.hint));
          else if (q.type === 'bool') form.appendChild(switchEl(q.label, !!p[q.k], v => { p[q.k] = v; save(); updPrev(); }));
        });
        if (meas.length) {
          form.appendChild(h('h2', null, T('Misure', 'Measurements')));
          form.appendChild(h('p', { class: 'small muted' }, T('Sono già compilate dalla taglia. Se hai le misure vere della persona, cambiale qui.', 'They are filled in from the size. If you have the person\'s real measurements, change them here.')));
          const g2 = h('div', { class: 'grid2' });
          meas.forEach(q => g2.appendChild(field(q.label, stepper(p[q.k], { min: q.min, max: q.max, step: q.step || 0.5, dec: 1 }, v => { p[q.k] = v; if (M.params.some(x => x.type === 'size')) { p.size = 'custom'; $$('.chip', form).forEach(c => c.classList.toggle('on', c.classList.contains('custom'))); } save(); updPrev(); }), q.hint)));
          form.appendChild(g2);
        }
      };
      page.append(gaugeCard(proj, updPrev), form, h('h2', null, T('Anteprima', 'Preview')), prev,
        h('div', { class: 'btns' }, h('button', { class: 'btn block', onclick: () => openPattern(proj) }, ico('eye'), T('Vedi lo schema completo', 'See the full pattern'))));
      renderForm(); updPrev();
      return page;
    }
  };
}
function gaugeCard(proj, onCh) {
  const g = proj.gauge;
  return h('button', { class: 'row-item', style: { marginTop: '6px' }, onclick: () => gaugeSheet(proj, () => { DB.upsert(proj); Nav.refresh(); onCh && onCh(); }) },
    h('div', { class: 'thumb c-sage' }, ico('grid', 'style="width:28px;height:28px;fill:none;stroke:#4F6B4B;stroke-width:2"')),
    h('div', { class: 'txt' }, h('b', null, T(`Campione: ${g.sts} m × ${g.rows} ferri`, `Gauge: ${g.sts} sts × ${g.rows} rows`)), h('span', null, `${g.yarn || T('Lana', 'Yarn')} · ${T('ferri', 'needles')} ${fmt(g.needle, 2)} mm · ${T('tocca per cambiare', 'tap to change')}`)));
}
function gaugeSheetRaw(proj, done) {
  const g = proj.gauge;
  const yarnChips = h('div', { class: 'chips' }, YARNS.map(y => h('button', { class: 'chip' + (g.yarn === y.name ? ' on' : ''), onclick: () => { Object.assign(g, { sts: y.sts, rows: y.rows, needle: y.needle, yarn: y.name, mPerBall: y.m }); gaugeSheetRaw(proj, done); } }, y.name)));
  sheet(h('div', null, h('h2', { style: { marginTop: 0 } }, T('Il tuo campione', 'Your gauge')),
    h('p', { class: 'small muted' }, T('Lavora un quadrato di almeno 12×12 cm con la lana e i ferri che userai, lavalo e lascialo asciugare. Poi conta quante maglie e quanti ferri ci sono in 10 cm. Se non lo hai ancora fatto, scegli lo spessore della lana: useremo valori tipici.', 'Knit a square of at least 12×12 cm with the yarn and needles you will use, wash it and let it dry. Then count the stitches and rows in 10 cm. If you haven\'t made one yet, pick the yarn weight: typical values will be used.')),
    field(T('Spessore della lana', 'Yarn weight'), yarnChips),
    h('div', { class: 'grid2' },
      field(T('Maglie in 10 cm', 'Stitches in 10 cm'), stepper(g.sts, { min: 4, max: 60, step: 0.5, dec: 1 }, v => g.sts = v)),
      field(T('Ferri in 10 cm', 'Rows in 10 cm'), stepper(g.rows, { min: 4, max: 80, step: 0.5, dec: 1 }, v => g.rows = v)),
      field(T('Ferri (mm)', 'Needles (mm)'), stepper(g.needle, { min: 1.5, max: 25, step: 0.25, dec: 2 }, v => g.needle = v)),
      field(T('Metri per gomitolo', 'Metres per ball'), stepper(g.mPerBall || 100, { min: 10, max: 1000, step: 5 }, v => g.mPerBall = v))),
    field(T('Nome della lana (facoltativo)', 'Yarn name (optional)'), h('input', { class: 'inp', value: g.yarn || '', onchange: e => g.yarn = e.target.value })),
    h('button', { class: 'btn ghost', style: { padding: 0 }, onclick: () => { closeSheet(); Nav.push(GaugeTool(proj.id ? proj : null)); } }, T('Hai contato su meno di 10 cm? Usa il calcolatore →', 'Counted over less than 10 cm? Use the calculator →')),
    h('div', { class: 'btns' }, h('button', { class: 'btn block', onclick: () => { closeSheet(); done(); } }, T('Fatto', 'Done')))));
}
function gaugeSheet(proj, done) {
  if (!proj.id) gaugeSheetRaw(proj, () => { const st = DB.settings(); st.gauge = proj.gauge; DB.saveSettings(st); toast(T('Campione predefinito salvato', 'Default gauge saved')); Nav.refresh(); });
  else gaugeSheetRaw(proj, done);
}

/* ============ PATTERN VIEW ============ */
function openPattern(proj) { Nav.push(PatternScreen(proj)); }
function PatternScreen(proj) {
  let pat;
  return {
    title: T('Schema', 'Pattern'),
    actions: [{ icon: 'share', label: T('Condividi', 'Share'), on: () => A.share(pat.title, patternText(pat)) }, { icon: 'print', label: 'PDF', on: () => printPattern(proj, pat) }],
    render() {
      pat = computePattern(proj);
      const pr = proj.progress = proj.progress || { done: {} }; pr.done = pr.done || {};
      const page = h('div', { class: 'page' });
      page.append(h('div', { class: 'hero' }, h('span', { class: 'badge ' + (proj.type === 'toy' ? 'must' : proj.type === 'chart' ? 'sage' : '') }, TYPE_LABEL[proj.type]), h('h1', { style: { marginTop: '8px' } }, pat.title)));
      page.append(h('div', { class: 'sum' }, pat.summary.map(([a, b]) => h('div', null, h('b', null, a), h('span', null, b)))));
      pat.warn.forEach(w => page.append(h('div', { class: 'note warn small' }, w)));
      if (pat.svg) page.append(h('div', { class: 'schem', html: pat.svg }));
      if (proj.type === 'toy') { const src = toyThumb(proj.toy.parts, proj.gauge, 480); if (src) page.append(h('div', { class: 'schem', style: { padding: 0, overflow: 'hidden' } }, h('img', { src, style: { width: '100%', display: 'block' } }))); }
      if (proj.type === 'chart') { const cv = Chart.image(proj.chart, proj.gauge, 900); cv.style.cssText = 'width:100%;height:auto;display:block'; page.append(h('div', { class: 'schem' }, cv)); }
      page.append(h('button', { class: 'btn block', style: { margin: '6px 0 4px' }, onclick: () => Nav.push(proj.type === 'chart' ? ChartWork(proj) : WorkMode(proj)) }, ico('play'), T('Inizia a lavorare', 'Start knitting')));
      page.append(h('h2', null, T('Occorrente', 'You will need')), h('ul', { class: 'mat' }, pat.materials.map(m => h('li', { html: m }))));
      pat.notes.forEach(n => page.append(h('div', { class: 'note sage small' }, n)));
      pat.sections.forEach((s, si) => {
        page.append(h('div', { class: 'sec-title' }, h('div', { class: 'n', style: s.color ? { background: s.color, color: hex2rgb(s.color).reduce((a, b) => a + b, 0) > 2.2 ? '#3B2A20' : '#fff', border: '1px solid #0001' } : null }, si + 1), h('h3', null, s.title), s.rounds ? h('span', { class: 'small muted' }, s.rounds + ' ' + W.rnds) : null));
        const list = h('div');
        const mk = (st, i) => {
          const key = si + '-' + i;
          const el = h('div', { class: 'step' + (pr.done[key] ? ' done' : '') }, h('div', { class: 'ck' }), h('div', { style: { flex: 1 } }, h('span', { html: st.t }), st.n ? h('span', { class: 'meta' }, st.n + ' ' + st.u) : null));
          el.onclick = () => { pr.done[key] = !pr.done[key]; if (!pr.done[key]) delete pr.done[key]; el.classList.toggle('done', !!pr.done[key]); A.vibrate(8); DB.upsert(proj); };
          return el;
        };
        const limit = s.collapsed ? 6 : 1e9;
        s.steps.slice(0, limit).forEach((st, i) => list.appendChild(mk(st, i)));
        if (s.steps.length > limit) list.appendChild(h('button', { class: 'btn sec block', onclick: e => { e.target.remove(); s.steps.slice(limit).forEach((st, i) => list.appendChild(mk(st, i + limit))); } }, T(`Mostra tutti i ${s.steps.length} ferri`, `Show all ${s.steps.length} rows`)));
        page.append(list);
      });
      page.append(h('p', { class: 'small muted', style: { textAlign: 'center', marginTop: '26px' } }, T('Schema generato con Gomitolo · ', 'Pattern generated with Gomitolo · ') + MADE_BY));
      return page;
    }
  };
}
const strip = s => String(s).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');
function patternText(pat) {
  let t = pat.title.toUpperCase() + '\n\n' + pat.summary.map(([a, b]) => `• ${b}: ${a}`).join('\n') + '\n\n' + T('OCCORRENTE', 'YOU WILL NEED') + '\n' + pat.materials.map(m => '- ' + strip(m)).join('\n') + '\n';
  pat.notes.forEach(n => t += '\n' + T('Nota: ', 'Note: ') + n);
  pat.sections.forEach((s, i) => { t += `\n\n${i + 1}. ${s.title.toUpperCase()}\n` + s.steps.map(st => '☐ ' + strip(st.t)).join('\n'); });
  return t + '\n\n— ' + T('Schema creato con Gomitolo (AgonyApp)', 'Pattern created with Gomitolo (AgonyApp)');
}
function printPattern(proj, pat) {
  const pr = $('#print'); pr.innerHTML = '';
  pr.append(h('h1', null, pat.title), h('p', null, pat.summary.map(([a, b]) => b + ': ' + a).join(' · ')));
  if (pat.svg) pr.append(h('div', { class: 'schem', html: pat.svg }));
  if (proj.type === 'toy') { const src = toyThumb(proj.toy.parts, proj.gauge, 520); if (src) pr.append(h('img', { src, style: { width: '60%', display: 'block', margin: '0 auto' } })); }
  if (proj.type === 'chart') pr.append(h('img', { class: 'chart-img', src: Chart.image(proj.chart, proj.gauge, 1100).toDataURL(), style: { width: '100%' } }));
  pr.append(h('h2', null, T('Occorrente', 'You will need')), h('ul', null, pat.materials.map(m => h('li', { html: m }))));
  pat.notes.forEach(n => pr.append(h('p', null, h('i', null, n))));
  pat.sections.forEach((s, i) => { pr.append(h('h2', null, (i + 1) + '. ' + s.title)); s.steps.forEach(st => pr.append(h('div', { class: 'step' }, h('div', { class: 'ck' }), h('div', { html: st.t })))); });
  pr.append(h('div', { class: 'foot' }, T('Schema creato con Gomitolo · ', 'Pattern created with Gomitolo · ') + MADE_BY));
  setTimeout(() => A.print(pat.title), 300);
}

/* ============ WORK MODE ============ */
function WorkMode(proj) {
  const pat = computePattern(proj), steps = [];
  pat.sections.forEach((s, si) => s.steps.forEach((st, i) => steps.push(Object.assign({ sec: s.title, key: si + '-' + i }, st))));
  const pr = proj.progress; pr.step = clamp(pr.step || 0, 0, steps.length - 1); pr.count = pr.count || 0; pr.done = pr.done || {};
  return {
    title: pat.title, full: true,
    cleanup() { A.keepAwake(false); DB.upsert(proj); },
    render() {
      A.keepAwake(true);
      const wrap = h('div', { class: 'work' });
      const draw = () => {
        wrap.innerHTML = '';
        const st = steps[pr.step], target = st.n || 0, doneN = Object.keys(pr.done).length;
        wrap.append(h('div', { class: 'where' }, `${st.sec} · ${T('passo', 'step')} ${pr.step + 1} ${T('di', 'of')} ${steps.length}`),
          h('div', { class: 'prog' }, h('i', { style: { width: Math.round(doneN / steps.length * 100) + '%' } })),
          h('div', { class: 'cur' }, h('div', { class: 'txt', html: st.t })));
        const num = h('div', { class: 'num' }, String(pr.count), h('small', null, target ? `${T('di', 'of')} ${target} ${st.u}` : T('contaferri', 'row counter')));
        if (target && pr.count >= target) num.style.color = 'var(--sage)';
        const bump = d => {
          pr.count = Math.max(0, pr.count + d); A.vibrate(d > 0 ? 12 : 6); DB.upsert(proj);
          if (target && pr.count === target && d > 0) { A.vibrate(60); toast(T('Passo completato! Tocca «Fatto» per andare avanti', 'Step complete! Tap «Done» to move on')); }
          draw();
        };
        wrap.append(h('div', { class: 'counter' }, h('button', { class: 'cbtn', onclick: () => bump(-1) }, '−'), num, h('button', { class: 'cbtn plus', onclick: () => bump(1) }, '+')));
        wrap.append(h('div', { class: 'nav' },
          h('button', { class: 'btn sec', onclick: () => { if (pr.step > 0) { pr.step--; pr.count = 0; DB.upsert(proj); draw(); } } }, T('‹ Indietro', '‹ Back')),
          h('button', { class: 'btn', onclick: () => { pr.done[st.key] = true; if (pr.step < steps.length - 1) { pr.step++; pr.count = 0; DB.upsert(proj); draw(); } else { DB.upsert(proj); toast(T('Hai finito! Complimenti 🧶', 'All done! Well knitted 🧶')); Nav.pop(); } } }, pr.step < steps.length - 1 ? T('Fatto ›', 'Done ›') : T('Finito!', 'Finished!'))));
      };
      draw();
      return wrap;
    }
  };
}
function ChartWork(proj) {
  const ch = proj.chart, g = proj.gauge, pr = proj.progress; pr.row = clamp(pr.row || 0, 0, ch.h - 1);
  const RW = ch.flat ? T('Ferro', 'Row') : T('Giro', 'Round');
  return {
    title: proj.name, full: true,
    cleanup() { A.keepAwake(false); DB.upsert(proj); },
    render(view) {
      A.keepAwake(true);
      const cv = h('canvas', { style: { display: 'block', borderRadius: '12px', touchAction: 'manipulation' } });
      const box = h('div', { style: { flex: '1', overflow: 'auto', margin: '6px 0' } }, cv);
      const info = h('div'), wrap = h('div', { class: 'work' }, info, box);
      const numEl = h('div', { class: 'num', style: { fontSize: '52px' } });
      const geo = () => { const ratio = g.rows / g.sts, cw = Math.max(6, (box.getBoundingClientRect().width - 34) / ch.w); return [cw, cw / ratio]; };
      const draw = () => {
        const dpr = Math.min(2, window.devicePixelRatio || 1), [cw, chh] = geo();
        cv.width = (ch.w * cw + 34) * dpr; cv.height = (ch.h * chh + 2) * dpr; cv.style.height = (ch.h * chh + 2) + 'px'; cv.style.width = (ch.w * cw + 34) + 'px';
        const c = cv.getContext('2d'); c.scale(dpr, dpr);
        Chart.render(ch, c, { cw, chh, ox: 1, oy: 1, grid: true, symbols: true, highlight: pr.row });
        c.fillStyle = '#3B2A20'; c.font = '600 11px system-ui'; c.textBaseline = 'middle';
        for (let rr = 0; rr < ch.h; rr++) if (rr === pr.row || (rr + 1) % 5 === 0 || rr === 0) c.fillText(rr + 1, ch.w * cw + 6, 1 + (ch.h - 1 - rr) * chh + chh / 2);
        const rs = Chart.isRS(ch, pr.row), runs = Chart.rowRuns(ch, pr.row, rs);
        info.innerHTML = '';
        info.append(h('div', { class: 'where' }, `${RW} ${pr.row + 1} ${T('di', 'of')} ${ch.h} · ${rs ? (ch.flat ? T('diritto, leggi da destra →', 'right side, read from the right →') : T('leggi da destra', 'read from the right')) : T('rovescio, leggi da sinistra ←', 'wrong side, read from the left ←')}`),
          h('div', { class: 'rowtext' }, runs.map(([v, n]) => h('span', null, h('i', { style: { background: ch.palette[v].c } }), n + ' ' + ch.palette[v].n))));
        numEl.innerHTML = ''; numEl.append(String(pr.row + 1), h('small', null, RW + ' · ' + T('tocca lo schema per saltare', 'tap the chart to jump')));
        const yRow = (ch.h - 1 - pr.row) * chh; if (yRow < box.scrollTop || yRow > box.scrollTop + box.clientHeight - chh) box.scrollTop = yRow - box.clientHeight / 2;
      };
      cv.onclick = e => { const r = cv.getBoundingClientRect(), [, chh] = geo(); const row = ch.h - 1 - Math.floor((e.clientY - r.top - 1) / chh); if (row >= 0 && row < ch.h) { pr.row = row; DB.upsert(proj); draw(); } };
      const move = d => { pr.row = clamp(pr.row + d, 0, ch.h - 1); A.vibrate(d > 0 ? 12 : 6); DB.upsert(proj); draw(); if (d > 0 && pr.row === ch.h - 1) toast(T('Ultimo ferro!', 'Last row!')); };
      wrap.append(h('div', { class: 'counter', style: { margin: '6px 0 0' } }, h('button', { class: 'cbtn', onclick: () => move(-1) }, '−'), numEl, h('button', { class: 'cbtn plus', onclick: () => move(1) }, '+')));
      view.appendChild(wrap); setTimeout(draw, 20);
    }
  };
}

/* ============ PROJECTS ============ */
function ProjectsScreen() {
  return {
    title: T('I miei progetti', 'My projects'),
    actions: [{ icon: 'upload', label: T('Importa', 'Import'), on: importFile }],
    render(view) {
      const l = DB.projects(), page = h('div', { class: 'page' });
      if (!l.length) page.append(h('div', { class: 'empty', html: ART.toy }, h('h3', null, T('Ancora nessun progetto', 'No projects yet')), h('p', null, T('Inizia da un capo, un pupazzo o uno schema a colori.', 'Start with a garment, a toy or a colour chart.')), h('button', { class: 'btn', onclick: newMenu }, T('Nuovo progetto', 'New project'))));
      else page.append(h('div', { class: 'list', style: { marginTop: '6px' } }, l.map(projRow)));
      view.append(page, h('button', { class: 'fab', onclick: newMenu, style: { position: 'fixed', bottom: 'calc(80px + var(--safeB))' } }, ico('plus')));
    }
  };
}
function newMenu() {
  menuSheet(T('Nuovo progetto', 'New project'), [
    { icon: 'edit', label: T('Capo su misura', 'Made-to-measure garment'), sub: T('Maglione, berretto, sciarpa, calzini…', 'Sweater, hat, scarf, socks…'), cls: 'c-acc', on: () => Nav.push(GarmentPicker()) },
    { icon: 'layers', label: T('Pupazzo 3D', '3D toy'), sub: T('Dalla libreria o da zero', 'From the library or from scratch'), cls: 'c-must', on: () => Nav.push(LibraryScreen('toy', true)) },
    { icon: 'grid', label: T('Schema a colori', 'Colour chart'), sub: T('Disegna o parti da una foto', 'Draw it or start from a photo'), cls: 'c-sky', on: () => Nav.push(LibraryScreen('chart', true)) },
    { icon: 'upload', label: T('Importa un file .gomitolo', 'Import a .gomitolo file'), sub: T('Un modello ricevuto da un\'amica', 'A pattern a friend sent you'), cls: 'c-sage', on: importFile }
  ]);
}
function projectMenu(p) {
  menuSheet(p.name, [
    { icon: 'edit', label: T('Rinomina', 'Rename'), on: () => promptSheet(T('Nuovo nome', 'New name'), p.name, v => { p.name = v; if (p.toy) p.toy.name = v; DB.upsert(p); Nav.setTitle(v); Nav.refresh(); }) },
    { icon: 'grid', label: T('Campione e lana', 'Gauge and yarn'), sub: `${p.gauge.sts} ${W.st} × ${p.gauge.rows} ${W.rows} · ${fmt(p.gauge.needle, 2)} mm`, on: () => gaugeSheet(p, () => { DB.upsert(p); Nav.refresh(); }) },
    { icon: 'eye', label: T('Vedi lo schema', 'View the pattern'), on: () => openPattern(p) },
    { icon: 'save', label: T('Salva come mio modello', 'Save as my model'), sub: T('Lo ritrovi in Libreria › Miei', 'Find it in Library › Mine'), on: () => { const m = deep(p); m.progress = { done: {} }; DB.saveModel({ id: uid(), name: p.name, type: p.type, data: m, created: Date.now() }); toast(T('Salvato nei tuoi modelli', 'Saved to your models')); } },
    { icon: 'download', label: T('Esporta file da condividere', 'Export a file to share'), sub: T('Un file .gomitolo che altri possono importare', 'A .gomitolo file others can import'), on: () => exportProject(p) },
    { icon: 'copy', label: T('Duplica', 'Duplicate'), on: () => { const c = deep(p); c.id = uid(); c.name = p.name + T(' (copia)', ' (copy)'); c.progress = { done: {} }; DB.upsert(c); toast(T('Progetto duplicato', 'Project duplicated')); Nav.refresh(); } },
    { icon: 'reset', label: T('Azzera i progressi', 'Reset progress'), on: () => { p.progress = { done: {}, step: 0, count: 0, row: 0 }; DB.upsert(p); toast(T('Progressi azzerati', 'Progress reset')); } },
    { icon: 'trash', label: T('Elimina', 'Delete'), cls: 'c-acc', on: () => confirmSheet(T('Eliminare «', 'Delete «') + p.name + '»?', T('Non si può annullare.', 'This cannot be undone.'), T('Elimina', 'Delete'), () => { DB.remove(p.id); if (Nav.stack.length > 1) Nav.setTab(Nav.tab, rootFor(Nav.tab)); else Nav.refresh(); }, true) }
  ]);
}
function exportProject(p) {
  const d = deep(p); delete d.progress;
  A.save(p.name.replace(/[^\w\- àèéìòù]/gi, '').trim().replace(/\s+/g, '_') + '.gomitolo', 'application/json', JSON.stringify({ app: 'Gomitolo', v: 1, project: d }));
}
function importFile() {
  fileInput('*/*', txt => {
    try {
      const o = JSON.parse(txt), p = o.project || o; if (!p.type || !(p.params || p.toy || p.chart)) throw 0;
      p.id = uid(); p.progress = { done: {} }; p.updated = Date.now();
      if (p.type === 'toy') { p.toy.parts.forEach(x => x.id = uid()); p.thumb = toyThumb(p.toy.parts, p.gauge); }
      DB.upsert(p); toast(T('Importato: ', 'Imported: ') + p.name); openProject(p);
    } catch (e) { toast(T('Questo file non è un modello di Gomitolo', 'This file is not a Gomitolo pattern')); }
  }, true);
}

/* ============ LIBRARY ============ */
const _tplThumbs = {};
function LibraryScreen(tab = 'garment', pushed) {
  let cur = tab;
  return {
    title: pushed ? (tab === 'toy' ? T('Studio Pupazzi 3D', '3D Toy Studio') : tab === 'chart' ? T('Schemi a colori', 'Colour charts') : T('Libreria', 'Library')) : T('Libreria', 'Library'),
    render(view) {
      const page = h('div', { class: 'page' }), body = h('div');
      const draw = () => {
        body.innerHTML = '';
        if (cur === 'garment') body.append(h('div', { class: 'grid2 wide' }, Object.keys(GARMENTS).map(garmentTile)));
        if (cur === 'toy') {
          body.append(h('p', { class: 'muted small' }, T('Scegli un personaggio da cui partire: puoi cambiare forme, colori e misure. Oppure usa «Forma libera» e costruisci il tuo da zero.', 'Pick a character to start from: you can change shapes, colours and sizes. Or choose «Free form» and build your own from scratch.')));
          body.append(h('div', { class: 'grid2 wide' }, TOY_TEMPLATES.map(t => {
            if (!_tplThumbs[t.id]) _tplThumbs[t.id] = toyThumb(t.make(), TOY_GAUGE, 240);
            return h('button', { class: 'tile', style: { padding: '0', minHeight: '0' }, onclick: () => createToy(t) },
              _tplThumbs[t.id] ? h('img', { src: _tplThumbs[t.id], style: { width: '100%', aspectRatio: '1', objectFit: 'cover', display: 'block' } }) : h('div', { class: 'ill c-must', style: { width: '100%', height: '140px', borderRadius: 0 }, html: ART.toy }),
              h('div', { style: { padding: '10px 12px 12px' } }, h('b', null, t.name), h('span', { style: { display: 'block' } }, t.desc)));
          })));
        }
        if (cur === 'chart') {
          body.append(h('p', { class: 'muted small' }, T('Motivi pronti da usare su maglioni, berretti e coperte. Oppure crea il tuo schema da una foto o da una pixel art.', 'Ready-made motifs for sweaters, hats and blankets. Or create your own chart from a photo or pixel art.')));
          body.append(h('button', { class: 'row-item', style: { marginBottom: '12px' }, onclick: () => { const p = newProject('chart', { name: T('Da immagine', 'From image'), chart: Chart.blank(30, 30) }); DB.upsert(p); const s = ChartEditor(p); Nav.push(s); setTimeout(() => s.actions[0].on(), 300); } },
            h('div', { class: 'thumb c-sky' }, ico('image', 'style="width:28px;height:28px;fill:none;stroke:#3D6B8C;stroke-width:2"')), h('div', { class: 'txt' }, h('b', null, T('Crea da foto o pixel art', 'Create from photo or pixel art')), h('span', null, T('L\'app adatta le proporzioni e riduce i colori', 'The app fixes the proportions and reduces the colours')))));
          body.append(h('div', { class: 'grid2 wide' }, CHART_TEMPLATES.map(t => {
            const cv = Chart.image(t.make(), { sts: 22, rows: 30 }, 200, false); cv.style.cssText = 'width:100%;height:110px;object-fit:contain;display:block;image-rendering:pixelated;background:#fff;border-radius:12px';
            return h('button', { class: 'tile', onclick: () => createChart(t) }, cv, h('b', null, t.name), h('span', null, t.desc));
          })));
        }
        if (cur === 'mine') {
          const ms = DB.models();
          if (!ms.length) body.append(h('div', { class: 'empty' }, h('h3', null, T('Nessun modello salvato', 'No saved models')), h('p', null, T('Apri un progetto, tocca ⋮ e scegli «Salva come mio modello». Puoi anche importare i file .gomitolo ricevuti.', 'Open a project, tap ⋮ and choose «Save as my model». You can also import .gomitolo files you receive.')), h('button', { class: 'btn sec', onclick: importFile }, T('Importa un file', 'Import a file'))));
          else body.append(h('div', { class: 'list' }, ms.map(m => h('button', { class: 'row-item', onclick: () => { const p = deep(m.data); p.id = uid(); p.created = p.updated = Date.now(); p.progress = { done: {} }; if (p.toy) p.toy.parts.forEach(x => x.id = uid()); DB.upsert(p); openProject(p); } },
            h('div', { class: 'thumb ' + TYPE_CLS[m.type] }, thumbFor(m.data)), h('div', { class: 'txt' }, h('b', null, m.name), h('span', null, TYPE_LABEL[m.type])),
            iconBtn('trash', e => { e.stopPropagation(); confirmSheet(T('Eliminare il modello?', 'Delete this model?'), m.name, T('Elimina', 'Delete'), () => { DB.removeModel(m.id); draw(); }, true); })))));
        }
      };
      if (!pushed) page.append(h('div', { style: { margin: '4px 0 14px' } }, seg([['garment', T('Capi', 'Garments')], ['toy', T('Pupazzi', 'Toys')], ['chart', T('Schemi', 'Charts')], ['mine', T('Miei', 'Mine')]], cur, v => { cur = v; draw(); })));
      page.append(body); draw(); view.append(page);
    }
  };
}

/* ============ TOOLS ============ */
function ToolsScreen() {
  const row = (icon, title, sub, on, cls = 'c-acc') => h('button', { class: 'row-item', onclick: on }, h('div', { class: 'thumb ' + cls, style: { width: '46px', height: '46px' } }, ico(icon, 'style="width:24px;height:24px;fill:none;stroke:#3B2A20;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"')), h('div', { class: 'txt' }, h('b', null, title), h('span', null, sub)));
  return {
    title: T('Strumenti', 'Tools'),
    render() {
      return h('div', { class: 'page' }, h('div', { class: 'list', style: { marginTop: '6px' } },
        row('grid', T('Calcola il campione', 'Gauge calculator'), T('Da quello che hai contato a maglie e ferri in 10 cm', 'From what you counted to stitches and rows in 10 cm'), () => Nav.push(GaugeTool()), 'c-sage'),
        row('resize', T('Quante maglie mi servono?', 'How many stitches do I need?'), T('Da centimetri a maglie e ferri', 'From centimetres to stitches and rows'), () => Nav.push(CmTool()), 'c-sage'),
        row('plus', T('Aumenti e diminuzioni uniformi', 'Even increases and decreases'), T('Come distribuirli in un giro o in un ferro', 'How to spread them over a round or row'), () => Nav.push(EvenTool())),
        row('layers', T('Distribuisci sui ferri', 'Spread over rows'), T('Es. 12 diminuzioni in 60 ferri: ogni quanto?', 'E.g. 12 decreases over 60 rows: how often?'), () => Nav.push(SpreadTool())),
        row('check', T('Contaferri', 'Row counter'), T('Contatori grandi, lo schermo resta acceso', 'Big counters, the screen stays on'), () => Nav.push(CounterTool()), 'c-must'),
        row('pen', T('Misure dei ferri', 'Needle sizes'), T('Conversione mm, US e UK', 'mm, US and UK conversion'), () => Nav.push(NeedleTool()), 'c-sky'),
        row('info', T('Spessori della lana', 'Yarn weights'), T('Campioni e ferri tipici', 'Typical gauges and needles'), () => Nav.push(YarnTool()), 'c-sky'),
        row('edit', T('Glossario', 'Glossary'), T('Cosa vogliono dire le abbreviazioni', 'What the abbreviations mean'), () => Nav.push(GlossTool()), 'c-plum'),
        row('more', T('Impostazioni', 'Settings'), T('Lingua, lana e campione predefiniti, backup', 'Language, default yarn and gauge, backup'), () => Nav.push(SettingsScreen()), 'c-plum'),
        row('info', T('Informazioni', 'About'), 'Gomitolo ' + VERSION + ' · ' + MADE_BY, () => Nav.push(InfoScreen()), 'c-plum')));
    }
  };
}
const resultBox = () => h('div', { class: 'card', style: { marginTop: '14px', fontSize: '17px', lineHeight: '1.5' } });
function GaugeTool(proj) {
  return {
    title: T('Calcola il campione', 'Gauge calculator'),
    render() {
      let s = 18, sc = 8, r = 24, rc = 8; const out = resultBox();
      const calc = () => { const S = s / sc * 10, R = r / rc * 10; out.innerHTML = `<b style="font-family:var(--serif);font-size:24px">${fmt(S, 1)} ${W.st} × ${fmt(R, 1)} ${W.rows}</b><div class="muted small">${T('in 10 × 10 cm', 'in 10 × 10 cm')}</div>`; return [S, R]; };
      const page = h('div', { class: 'page' }, h('p', { class: 'muted' }, T('Appoggia il campione lavato e asciutto su un piano. Conta le maglie lungo una riga e i ferri in verticale, e misura quanti centimetri occupano.', 'Lay the washed and dried swatch flat. Count the stitches across and the rows up, and measure how many centimetres they cover.')),
        h('div', { class: 'grid2' }, field(T('Maglie contate', 'Stitches counted'), stepper(s, { min: 1, max: 200 }, v => { s = v; calc(); })), field(T('su quanti cm', 'over how many cm'), stepper(sc, { min: 1, max: 30, step: 0.5, dec: 1 }, v => { sc = v; calc(); })),
          field(T('Ferri contati', 'Rows counted'), stepper(r, { min: 1, max: 300 }, v => { r = v; calc(); })), field(T('su quanti cm', 'over how many cm'), stepper(rc, { min: 1, max: 30, step: 0.5, dec: 1 }, v => { rc = v; calc(); }))), out,
        h('div', { class: 'btns' }, h('button', { class: 'btn', onclick: () => { const [S, R] = calc(); if (proj) { proj.gauge.sts = +S.toFixed(1); proj.gauge.rows = +R.toFixed(1); DB.upsert(proj); toast(T('Campione del progetto aggiornato', 'Project gauge updated')); Nav.pop(); } else { const st = DB.settings(); st.gauge.sts = +S.toFixed(1); st.gauge.rows = +R.toFixed(1); DB.saveSettings(st); toast(T('Salvato come campione predefinito', 'Saved as default gauge')); } } }, proj ? T('Usa in questo progetto', 'Use in this project') : T('Usa come predefinito', 'Use as default'))));
      calc(); return page;
    }
  };
}
function CmTool() {
  return {
    title: T('Da cm a maglie', 'Centimetres to stitches'), render() {
      const g = deep(DB.settings().gauge); let c = 50; const out = resultBox();
      const calc = () => out.innerHTML = T(`${fmt(c)} cm in larghezza = <b>${K.sts(c, g)} maglie</b><br>${fmt(c)} cm in altezza = <b>${K.rows(c, g)} ferri</b><div class="small muted" style="margin-top:6px">Per coste 2/2 usa ${K.roundTo(c * g.sts / 10, 4)} m (multiplo di 4)</div>`, `${fmt(c)} cm wide = <b>${K.sts(c, g)} stitches</b><br>${fmt(c)} cm tall = <b>${K.rows(c, g)} rows</b><div class="small muted" style="margin-top:6px">For 2x2 rib use ${K.roundTo(c * g.sts / 10, 4)} sts (multiple of 4)</div>`);
      const page = h('div', { class: 'page' }, h('div', { class: 'grid2' }, field(T('Maglie in 10 cm', 'Stitches in 10 cm'), stepper(g.sts, { min: 4, max: 60, step: 0.5, dec: 1 }, v => { g.sts = v; calc(); })), field(T('Ferri in 10 cm', 'Rows in 10 cm'), stepper(g.rows, { min: 4, max: 80, step: 0.5, dec: 1 }, v => { g.rows = v; calc(); }))),
        field(T('Centimetri', 'Centimetres'), stepper(c, { min: 1, max: 400, step: 0.5, dec: 1, unit: 'cm' }, v => { c = v; calc(); })), out);
      calc(); return page;
    }
  };
}
function EvenTool() {
  return {
    title: T('Aumenti e diminuzioni', 'Increases and decreases'), render() {
      let a = 96, b = 108; const out = resultBox();
      const calc = () => out.innerHTML = (b === a ? T('Nessun cambiamento.', 'No change.') : `<b>${b > a ? T('Aumenta', 'Increase') : T('Diminuisci', 'Decrease')} ${Math.abs(b - a)} ${W.st}</b> ${T('in modo uniforme', 'evenly')}:<br>${K.evenText(a, b)}`) + `<div class="small muted" style="margin-top:8px">${T('aum = aumento intercalato · 2 ins = due maglie insieme. Alla fine avrai', 'M1 = make one · k2tog = knit two together. At the end you will have')} ${b} ${W.st}.</div>`;
      const page = h('div', { class: 'page' }, h('div', { class: 'grid2' }, field(T('Maglie che hai', 'Stitches you have'), stepper(a, { min: 2, max: 2000 }, v => { a = v; calc(); })), field(T('Maglie che vuoi', 'Stitches you want'), stepper(b, { min: 1, max: 4000 }, v => { b = v; calc(); }))), out);
      calc(); return page;
    }
  };
}
function SpreadTool() {
  return {
    title: T('Distribuisci sui ferri', 'Spread over rows'), render() {
      let c = 12, r = 60, rs = true; const out = resultBox();
      const calc = () => { const s = K.schedule(c, r, rs ? 2 : 1); out.innerHTML = s.ok ? T(`Fai il cambiamento <b>${s.text}</b>.`, `Work the shaping <b>${s.text}</b>.`) + `<div class="small muted" style="margin-top:6px">${T('Usi', 'You use')} ${s.used} ${T('ferri su', 'rows of')} ${r}${s.used < r ? T('; gli altri ', '; work the other ') + (r - s.used) + T(' li lavori senza cambiamenti alla fine', ' even at the end') : ''}.</div>` : T(`<b>Non ci stanno:</b> servono almeno ${c * (rs ? 2 : 1)} ferri. Prova a cambiare anche sui ferri di rovescio.`, `<b>They don't fit:</b> you need at least ${c * (rs ? 2 : 1)} rows. Try shaping on wrong-side rows too.`); };
      const page = h('div', { class: 'page' }, h('div', { class: 'grid2' }, field(T('Aumenti o diminuzioni', 'Increases or decreases'), stepper(c, { min: 1, max: 300 }, v => { c = v; calc(); })), field(T('In quanti ferri', 'Over how many rows'), stepper(r, { min: 1, max: 1000 }, v => { r = v; calc(); }))),
        switchEl(T('Solo sui ferri di diritto', 'Right-side rows only'), rs, v => { rs = v; calc(); }, T('Di solito si aumenta e diminuisce sul diritto del lavoro', 'Shaping is usually worked on the right side')), out);
      calc(); return page;
    }
  };
}
function CounterTool() {
  return {
    title: T('Contaferri', 'Row counter'), cleanup() { A.keepAwake(false); },
    render() {
      A.keepAwake(true);
      const st = DB.settings(); st.counters = st.counters || [{ n: T('Ferri', 'Rows'), v: 0 }, { n: T('Ripetizioni', 'Repeats'), v: 0 }];
      const page = h('div', { class: 'page' });
      const draw = () => {
        page.innerHTML = '';
        st.counters.forEach((c, i) => {
          const num = h('div', { style: { fontFamily: 'var(--serif)', fontSize: '54px', fontWeight: '600', textAlign: 'center', flex: '1' } }, c.v);
          const bump = d => { c.v = Math.max(0, c.v + d); num.textContent = c.v; A.vibrate(d > 0 ? 12 : 6); DB.saveSettings(st); };
          page.append(h('div', { class: 'card', style: { marginTop: '12px' } },
            h('div', { style: { display: 'flex', alignItems: 'center' } }, h('input', { class: 'inp', value: c.n, style: { border: 0, background: 'none', fontWeight: '700', padding: 0, height: '32px' }, onchange: e => { c.n = e.target.value; DB.saveSettings(st); } }),
              iconBtn('reset', () => { c.v = 0; num.textContent = 0; DB.saveSettings(st); }, T('Azzera', 'Reset')), iconBtn('trash', () => { st.counters.splice(i, 1); DB.saveSettings(st); draw(); }, T('Elimina', 'Delete'))),
            h('div', { style: { display: 'flex', alignItems: 'center', gap: '10px' } }, h('button', { class: 'btn sec', style: { width: '72px', height: '72px', fontSize: '30px' }, onclick: () => bump(-1) }, '−'), num, h('button', { class: 'btn', style: { width: '96px', height: '96px', fontSize: '40px', borderRadius: '28px' }, onclick: () => bump(1) }, '+'))));
        });
        page.append(h('div', { class: 'btns' }, h('button', { class: 'btn sec block', onclick: () => { st.counters.push({ n: T('Contatore ', 'Counter ') + (st.counters.length + 1), v: 0 }); DB.saveSettings(st); draw(); } }, ico('plus'), T('Aggiungi contatore', 'Add counter'))));
      };
      draw(); return page;
    }
  };
}
function NeedleTool() { return { title: T('Misure dei ferri', 'Needle sizes'), render: () => h('div', { class: 'page' }, h('table', { class: 't' }, h('tr', null, h('th', null, 'mm'), h('th', null, 'US'), h('th', null, 'UK')), NEEDLES.map(n => h('tr', null, h('td', null, h('b', null, fmt(n[0], 2))), h('td', null, n[1]), h('td', null, n[2]))))) }; }
function YarnTool() { return { title: T('Spessori della lana', 'Yarn weights'), render: () => h('div', { class: 'page' }, h('table', { class: 't' }, h('tr', null, h('th', null, T('Lana', 'Yarn')), h('th', null, T('Campione', 'Gauge')), h('th', null, T('Ferri', 'Needles'))), YARNS.map(y => h('tr', null, h('td', null, h('b', null, y.name)), h('td', null, y.sts + '×' + y.rows), h('td', null, fmt(y.needle, 2) + ' mm')))), h('p', { class: 'small muted' }, T('Valori tipici a maglia rasata. Guarda sempre l\'etichetta del gomitolo e, soprattutto, fai il campione.', 'Typical stockinette values. Always check the ball band and, above all, knit a swatch.'))) }; }
function GlossTool() { return { title: T('Glossario', 'Glossary'), render: () => h('div', { class: 'page' }, h('dl', { class: 'gloss' }, GLOSS.map(([a, b]) => [h('dt', null, a), h('dd', null, b)]))) }; }
function SettingsScreen() {
  return {
    title: T('Impostazioni', 'Settings'), render() {
      const st = DB.settings(), fake = { gauge: st.gauge };
      return h('div', { class: 'page' },
        h('h2', null, T('Lingua', 'Language')),
        seg([['it', 'Italiano'], ['en', 'English']], LANG, v => { if (v === LANG) return; const s = DB.settings(); s.lang = v; DB.saveSettings(s); location.reload(); }),
        h('p', { class: 'small muted' }, T('Cambia la lingua dell\'app e degli schemi generati.', 'Changes the language of the app and of the generated patterns.')),
        h('h2', null, T('Campione predefinito', 'Default gauge')), h('p', { class: 'small muted' }, T('Usato per ogni nuovo capo o schema. Ogni progetto ha poi il suo.', 'Used for every new garment or chart. Each project then keeps its own.')),
        gaugeCard(fake, null),
        h('h2', null, T('Dati', 'Data')),
        h('button', { class: 'btn sec block', onclick: () => A.save('gomitolo_backup.json', 'application/json', JSON.stringify({ app: 'Gomitolo', backup: true, projects: DB.projects(), models: DB.models(), settings: DB.settings() })) }, ico('download'), T('Esporta un backup completo', 'Export a full backup')),
        h('button', { class: 'btn sec block', style: { marginTop: '10px' }, onclick: () => fileInput('*/*', txt => { try { const o = JSON.parse(txt); if (!o.backup) throw 0; const ids = new Set(DB.projects().map(p => p.id)); DB.saveProjects(DB.projects().concat(o.projects.filter(p => !ids.has(p.id)))); (o.models || []).forEach(m => DB.saveModel(m)); toast(T('Backup ripristinato', 'Backup restored')); } catch (e) { toast(T('File di backup non valido', 'Invalid backup file')); } }, true) }, ico('upload'), T('Ripristina un backup', 'Restore a backup')),
        h('button', { class: 'btn ghost block', style: { marginTop: '10px' }, onclick: () => { st.onboarded = false; DB.saveSettings(st); onboarding(); } }, T('Rivedi la guida iniziale', 'Show the intro again')));
    }
  };
}
function InfoScreen() {
  return {
    title: T('Informazioni', 'About'), render: () => h('div', { class: 'page', style: { textAlign: 'center' } },
      h('img', { src: 'img/icon.png', style: { width: '110px', height: '110px', borderRadius: '26px', margin: '20px auto 10px', display: 'block' } }),
      h('h1', null, 'Gomitolo'), h('p', { class: 'muted' }, T('Versione ', 'Version ') + VERSION),
      h('p', null, T('Schemi di maglia su misura, pupazzi in 3D e schemi a colori. Tutto funziona senza internet e i tuoi progetti restano sul telefono.', 'Made-to-measure knitting patterns, 3D toys and colour charts. Everything works offline and your projects stay on your phone.')),
      h('div', { class: 'card', style: { marginTop: '20px' } }, h('p', { style: { fontFamily: 'var(--serif)', fontSize: '20px', margin: 0 } }, MADE_BY)),
      h('p', { class: 'small muted', style: { marginTop: '20px' } }, T('I calcoli sono stime basate sul tuo campione: misura sempre il lavoro mentre procedi.', 'Calculations are estimates based on your gauge: always measure your work as you go.')))
  };
}

/* ============ ONBOARDING ============ */
function onboarding() {
  const slides = [
    { art: ART.garment, t: T('Ciao, sono Gomitolo', 'Hi, I\'m Gomitolo'), p: T('Ti dico quante maglie avviare, quando aumentare e quanta lana comprare. Per maglioni, berretti, calzini e molto altro.', 'I tell you how many stitches to cast on, when to increase and how much yarn to buy. For sweaters, hats, socks and much more.') },
    { art: ART.toy, t: T('Pupazzi in 3D', '3D toys'), p: T('Costruisci un personaggio con delle forme, come con la plastilina. Gomitolo lo divide in giri, proprio come lo slicer di una stampante 3D.', 'Build a character from shapes, like modelling clay. Gomitolo slices it into rounds, just like a 3D printer slicer.') },
    { art: ART.chart, t: T('Schemi a colori', 'Colour charts'), p: T('Disegna a quadretti o carica una pixel art: diventa uno schema jacquard con le proporzioni giuste della maglia.', 'Draw on a grid or load pixel art: it becomes a colourwork chart with the right stitch proportions.') },
    { art: ART.gauge, t: T('Il segreto: il campione', 'The secret: your gauge'), p: T('Prima di iniziare lavora un quadratino di prova e conta maglie e ferri in 10 cm. Con il tuo campione ogni calcolo sarà preciso.', 'Before you start, knit a small test square and count stitches and rows in 10 cm. With your gauge every calculation will be accurate.') }
  ];
  let i = 0; const el = h('div', { class: 'onb' }); document.body.appendChild(el);
  const finish = () => { const st = DB.settings(); st.onboarded = true; DB.saveSettings(st); el.remove(); };
  const draw = () => {
    const s = slides[i]; el.innerHTML = '';
    el.append(h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
      seg([['it', 'IT'], ['en', 'EN']], LANG, v => { if (v === LANG) return; const st = DB.settings(); st.lang = v; DB.saveSettings(st); location.reload(); }),
      h('button', { class: 'btn ghost', onclick: finish }, T('Salta', 'Skip'))),
      h('div', { class: 'art', html: s.art }), h('h1', null, s.t), h('p', null, s.p),
      h('div', { class: 'dots' }, slides.map((_, k) => h('i', { class: k === i ? 'on' : '' }))),
      h('button', { class: 'btn block', onclick: () => { if (i < slides.length - 1) { i++; draw(); } else finish(); } }, i < slides.length - 1 ? T('Avanti', 'Next') : T('Iniziamo', 'Let\'s start')));
    el.querySelector('.seg').style.width = '120px';
  };
  draw();
}

/* ============ boot ============ */
function rootFor(t) { return t === 'projects' ? ProjectsScreen() : t === 'library' ? LibraryScreen() : t === 'tools' ? ToolsScreen() : HomeScreen(); }
$$('#tabs button').forEach(b => b.onclick = () => Nav.setTab(b.dataset.tab, rootFor(b.dataset.tab)));
Nav.setTab('home', HomeScreen());
if (!DB.settings().onboarded) onboarding();
window.onAway = () => {};
