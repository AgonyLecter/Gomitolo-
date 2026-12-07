/* Gomitolo — core: DOM helpers, storage, navigation, UI widgets. Creato da AgonyApp */
'use strict';

/* ---------- lingua / language ---------- */
const LANG = (() => { try { const s = JSON.parse(localStorage.getItem('gm.settings') || '{}'); if (s.lang) return s.lang; } catch (e) {} return String(navigator.language || 'it').toLowerCase().startsWith('it') ? 'it' : 'en'; })();
const T = (it, en) => (LANG === 'en' ? en : it);
document.documentElement.lang = LANG;

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  if (attrs) for (const k in attrs) {
    const v = attrs[k];
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(Infinity)) {
    if (c == null || c === false) continue;
    el.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
  }
  return el;
}
function svgEl(markup) { const d = document.createElement('div'); d.innerHTML = markup.trim(); return d.firstChild; }
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmt = (n, d = 1) => { const r = Math.round(n * Math.pow(10, d)) / Math.pow(10, d); return LANG === 'en' ? String(r) : String(r).replace('.', ','); };
const deep = o => JSON.parse(JSON.stringify(o));

/* ---------- Android bridge (with browser fallbacks) ---------- */
const A = {
  has: typeof window.Android !== 'undefined',
  vibrate(ms = 15) { try { if (this.has) Android.vibrate(ms); else navigator.vibrate && navigator.vibrate(ms); } catch (e) {} },
  keepAwake(on) { try { if (this.has) Android.keepAwake(!!on); } catch (e) {} },
  share(title, text) {
    if (this.has) return Android.share(title, text);
    if (navigator.share) return navigator.share({ title, text }).catch(() => {});
    navigator.clipboard && navigator.clipboard.writeText(text); toast(T('Copiato negli appunti', 'Copied to clipboard'));
  },
  save(name, mime, content) {
    if (this.has) return Android.saveFile(name, mime, content);
    const a = h('a', { href: URL.createObjectURL(new Blob([content], { type: mime })), download: name });
    document.body.appendChild(a); a.click(); a.remove(); toast(T('File salvato', 'File saved'));
  },
  print(name) { if (this.has) Android.print(name); else window.print(); },
  exit() { if (this.has) Android.exit(); }
};
window.onSaved = ok => toast(ok ? T('File salvato', 'File saved') : T('Salvataggio annullato', 'Save cancelled'));

/* ---------- storage ---------- */
const Store = {
  get(k, def) { try { const v = localStorage.getItem('gm.' + k); return v == null ? def : JSON.parse(v); } catch (e) { return def; } },
  set(k, v) { try { localStorage.setItem('gm.' + k, JSON.stringify(v)); } catch (e) { toast(T('Memoria piena: elimina qualche progetto', 'Storage full: delete some projects')); } }
};
const DB = {
  projects() { return Store.get('projects', []); },
  saveProjects(l) { Store.set('projects', l); },
  project(id) { return this.projects().find(p => p.id === id); },
  upsert(p) {
    p.updated = Date.now();
    const l = this.projects(); const i = l.findIndex(x => x.id === p.id);
    if (i >= 0) l[i] = p; else l.unshift(p);
    this.saveProjects(l); return p;
  },
  remove(id) { this.saveProjects(this.projects().filter(p => p.id !== id)); },
  models() { return Store.get('models', []); },
  saveModel(m) { const l = this.models().filter(x => x.id !== m.id); l.unshift(m); Store.set('models', l); },
  removeModel(id) { Store.set('models', this.models().filter(m => m.id !== id)); },
  settings() { return Object.assign({ gauge: { sts: 22, rows: 30, needle: 4, yarn: 'DK / Light worsted', mPerBall: 100, gPerBall: 50 }, onboarded: false, abbr: true }, Store.get('settings', {})); },
  saveSettings(s) { Store.set('settings', s); }
};

/* ---------- navigation ---------- */
const Nav = {
  stack: [], tab: 'home',
  cur() { return this.stack[this.stack.length - 1]; },
  render() {
    const s = this.cur(); if (!s) return;
    const view = $('#view');
    if (this._cleanup) { try { this._cleanup(); } catch (e) {} this._cleanup = null; }
    view.innerHTML = ''; view.scrollTop = 0;
    view.classList.toggle('noscroll', !!s.full);
    $('#barTitle').textContent = s.title || 'Gomitolo';
    $('#barBack').style.display = this.stack.length > 1 ? 'grid' : 'none';
    const act = $('#barActions'); act.innerHTML = '';
    (s.actions || []).forEach(a => act.appendChild(iconBtn(a.icon, a.on, a.label)));
    $('#tabs').classList.toggle('hide', this.stack.length > 1);
    $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === this.tab));
    const out = s.render(view, s);
    if (out && out.nodeType) view.appendChild(out);
    this._cleanup = s.cleanup || null;
  },
  push(s) { this.stack.push(s); this.render(); },
  replace(s) { this.stack[this.stack.length - 1] = s; this.render(); },
  pop() { if (this.stack.length > 1) { this.stack.pop(); this.render(); return true; } return false; },
  refresh() { const v = $('#view'); const st = v.scrollTop; this.render(); v.scrollTop = st; },
  setTab(t, screen) { this.tab = t; this.stack = [screen]; this.render(); },
  setTitle(t) { $('#barTitle').textContent = t; }
};
$('#view').addEventListener('scroll', e => $('#bar').classList.toggle('shadow', e.target.scrollTop > 4), { passive: true });

window.onBack = function () {
  if ($('#sheetWrap').classList.contains('on')) { closeSheet(); return true; }
  const s = Nav.cur();
  if (s && s.onBack && s.onBack()) return true;
  return Nav.pop();
};
$('#barBack').onclick = () => window.onBack();

/* ---------- icons ---------- */
const ICONS = {
  plus: '<path d="M12 5v14M5 12h14"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  share: '<path d="M12 3v12M7 8l5-5 5 5M5 13v6h14v-6"/>', print: '<path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z"/>',
  play: '<path d="M7 4l13 8-13 8z"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>',
  save: '<path d="M5 3h11l3 3v15H5zM8 3v6h8V3M8 21v-7h8v7"/>', more: '<circle cx="12" cy="5" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="12" cy="19" r="1.4"/>',
  undo: '<path d="M9 14L4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3"/>', redo: '<path d="M15 14l5-5-5-5M20 9H9a5 5 0 0 0 0 10h3"/>',
  pen: '<path d="M4 20l4-1 11-11-3-3L5 16zM14 6l3 3"/>', fill: '<path d="M5 12l7-7 7 7-7 7zM19 15c1 2 2 3 2 4a2 2 0 0 1-4 0c0-1 1-2 2-4"/>',
  pick: '<path d="M14 4l6 6-3 3-6-6zM12 8l-8 8v4h4l8-8"/>', erase: '<path d="M8 20h12M4 15l9-9 6 6-7 7H8z"/>',
  mirror: '<path d="M12 3v18M8 7l-4 5 4 5M16 7l4 5-4 5"/>', grid: '<path d="M4 4h16v16H4zM4 10h16M4 15h16M10 4v16M15 4v16"/>',
  image: '<path d="M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4"/><circle cx="15" cy="9" r="1.5"/>', check: '<path d="M5 12l5 5 9-11"/>',
  copy: '<path d="M8 8h12v12H8zM4 16V4h12"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5"/>', reset: '<path d="M4 4v6h6M20 12a8 8 0 1 1-3-6.3L20 8"/>',
  rect: '<path d="M5 5h14v14H5z"/>', line: '<path d="M5 19L19 5"/>', resize: '<path d="M4 9V4h5M20 15v5h-5M4 4l7 7M20 20l-7-7"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>', download: '<path d="M12 3v12M7 10l5 5 5-5M5 19h14"/>',
  upload: '<path d="M12 15V3M7 8l5-5 5 5M5 19h14"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>', move: '<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>'
};
function ico(name, extra = '') { return svgEl(`<svg viewBox="0 0 24 24" ${extra}>${ICONS[name] || ''}</svg>`); }
function iconBtn(name, onclick, label) { const b = h('button', { class: 'icon-btn', 'aria-label': label || name, onclick }); b.appendChild(ico(name)); return b; }

/* ---------- toast / sheet ---------- */
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2200); }
function sheet(content) {
  const s = $('#sheet'); s.innerHTML = ''; s.appendChild(content);
  $('#sheetWrap').classList.add('on'); s.scrollTop = 0;
}
function closeSheet() { $('#sheetWrap').classList.remove('on'); }
$('#sheetWrap').addEventListener('click', e => { if (e.target.id === 'sheetWrap') closeSheet(); });
function confirmSheet(title, text, okLabel, onOk, danger) {
  sheet(h('div', null, h('h2', { style: { marginTop: '0' } }, title), h('p', { class: 'muted' }, text),
    h('div', { class: 'btns' },
      h('button', { class: 'btn sec', onclick: closeSheet }, T('Annulla', 'Cancel')),
      h('button', { class: 'btn', style: danger ? { background: '#B54A3A' } : null, onclick: () => { closeSheet(); onOk(); } }, okLabel))));
}
function promptSheet(title, value, onOk, label = T('Salva', 'Save')) {
  const inp = h('input', { class: 'inp', value: value || '' });
  sheet(h('div', null, h('h2', { style: { marginTop: '0' } }, title), inp,
    h('div', { class: 'btns' }, h('button', { class: 'btn sec', onclick: closeSheet }, T('Annulla', 'Cancel')),
      h('button', { class: 'btn', onclick: () => { const v = inp.value.trim(); if (!v) return; closeSheet(); onOk(v); } }, label))));
  setTimeout(() => inp.focus(), 250);
}
function menuSheet(title, items) {
  sheet(h('div', null, title ? h('h2', { style: { marginTop: '0' } }, title) : null,
    h('div', { class: 'list' }, items.filter(Boolean).map(it => h('button', { class: 'row-item', onclick: () => { closeSheet(); it.on(); } },
      h('div', { class: 'thumb ' + (it.cls || 'c-acc'), style: { width: '42px', height: '42px' } }, ico(it.icon, 'style="width:22px;height:22px;fill:none;stroke:#3B2A20;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"')),
      h('div', { class: 'txt' }, h('b', null, it.label), it.sub ? h('span', null, it.sub) : null))))));
}

/* ---------- form widgets ---------- */
function field(label, control, hint) { return h('div', { class: 'field' }, label ? h('label', null, label) : null, control, hint ? h('div', { class: 'hint' }, hint) : null); }
function stepper(value, { min = 0, max = 9999, step = 1, unit = '', dec = 0 } = {}, onChange) {
  const inp = h('input', { type: 'text', inputmode: 'decimal', value: fmt(value, dec) });
  const set = v => { v = clamp(Math.round(v / step) * step, min, max); v = +v.toFixed(3); inp.value = fmt(v, dec); onChange && onChange(v); };
  const parse = () => { const v = parseFloat(String(inp.value).replace(',', '.')); return isNaN(v) ? min : v; };
  inp.addEventListener('change', () => set(parse()));
  let rep;
  const hold = d => { set(parse() + d); A.vibrate(6); rep = setTimeout(function r() { set(parse() + d); rep = setTimeout(r, 70); }, 420); };
  const stop = () => clearTimeout(rep);
  const mk = (txt, d) => h('button', { onpointerdown: e => { e.preventDefault(); hold(d); }, onpointerup: stop, onpointerleave: stop, onpointercancel: stop }, txt);
  return h('div', { class: 'stepper' }, mk('−', -step), inp, unit ? h('span', { class: 'u' }, unit) : null, mk('+', step));
}
function seg(options, value, onChange) {
  const el = h('div', { class: 'seg' });
  options.forEach(o => {
    const [v, l] = Array.isArray(o) ? o : [o, o];
    el.appendChild(h('button', { class: v === value ? 'on' : '', onclick: () => { $$('button', el).forEach(b => b.classList.remove('on')); el.children[options.indexOf(o)].classList.add('on'); onChange(v); } }, l));
  });
  return el;
}
function switchEl(label, on, onChange, sub) {
  const el = h('div', { class: 'switch' + (on ? ' on' : '') }, h('div', null, h('div', { style: { fontWeight: '600' } }, label), sub ? h('div', { class: 'small muted' }, sub) : null), h('div', { class: 'tg' }));
  el.onclick = () => { on = !on; el.classList.toggle('on', on); onChange(on); };
  return el;
}
function slider(label, value, min, max, step, onInput, fmtFn) {
  const out = h('output', null, fmtFn ? fmtFn(value) : value);
  const r = h('input', { type: 'range', min, max, step, value });
  r.oninput = () => { const v = +r.value; out.textContent = fmtFn ? fmtFn(v) : v; onInput(v); };
  return h('div', { class: 'slider-row' }, h('label', null, label), r, out);
}
function selectEl(options, value, onChange) {
  const s = h('select', { class: 'inp' }, options.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; return h('option', { value: v, selected: v === value }, l); }));
  s.onchange = () => onChange(s.value); return s;
}
function fileInput(accept, cb, asText) {
  const i = h('input', { type: 'file', accept, style: { display: 'none' } });
  i.onchange = () => {
    const f = i.files[0]; if (!f) return;
    const r = new FileReader(); r.onload = () => cb(r.result, f.name);
    asText ? r.readAsText(f) : r.readAsDataURL(f);
    i.remove();
  };
  document.body.appendChild(i); i.click();
}
