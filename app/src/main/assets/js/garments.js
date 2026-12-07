/* Gomitolo — modelli parametrici dei capi / parametric garment models */
'use strict';

const INK = '#3B2A20', FILL = '#F4DED3', FILL2 = '#E3EBDF';
const EN = LANG === 'en';

/* ---------- schematic helpers ---------- */
function dim(x1, y1, x2, y2, label, side = 'top') {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, v = x1 === x2;
  const tx = v ? (side === 'left' ? mx - 8 : mx + 8) : mx, ty = v ? my : (side === 'top' ? my - 7 : my + 15);
  const anchor = v ? (side === 'left' ? 'end' : 'start') : 'middle';
  return `<g stroke="${INK}" stroke-width="1" opacity=".75"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-start="url(#ar)" marker-end="url(#ar)"/></g>` +
    `<text x="${tx}" y="${ty + (v ? 4 : 0)}" font-size="12" font-family="system-ui,Roboto,sans-serif" font-weight="600" fill="${INK}" text-anchor="${anchor}">${label}</text>`;
}
function svgWrap(w, hh, body) {
  return `<svg viewBox="0 0 ${w} ${hh}" xmlns="http://www.w3.org/2000/svg"><defs><marker id="ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${INK}"/></marker></defs>${body}</svg>`;
}
const cm = v => fmt(v, 1) + ' cm';
const B = n => `<b class="cnt">${n}</b>`;
const nSt = n => B(n + ' ' + W.st);
const RIB = r => EN ? `${r}x${r} ribbing` : `coste ${r}/${r}`;
const YARN = g => T('Filato: ', 'Yarn: ') + `${g.yarn || T('come da campione', 'as per gauge')} — `;
const ABOUT = m => T('circa ', 'about ') + Math.ceil(m / 10) * 10 + ' m';

/* ---------- size tables ---------- */
const SWEATER_SIZES = {
  b2: [T('Bambino 2 anni', 'Child 2 yrs'), 53, 17, 13, 32, 12, 18, 21], b4: [T('Bambino 4 anni', 'Child 4 yrs'), 57, 18, 14, 33, 13, 22, 25], b6: [T('Bambino 6 anni', 'Child 6 yrs'), 62, 19, 14.5, 34, 14, 25, 29],
  b8: [T('Bambino 8 anni', 'Child 8 yrs'), 66, 20, 15, 35, 15, 28, 33], b10: [T('Bambino 10 anni', 'Child 10 yrs'), 70, 21, 15.5, 36, 16, 31, 37], b12: [T('Ragazzo 12 anni', 'Teen 12 yrs'), 75, 22, 16, 37, 17, 34, 40],
  XS: ['XS', 80, 25, 15, 38, 18, 36, 43], S: ['S', 88, 27, 16, 40, 19, 37, 44], M: ['M', 96, 29, 17, 42, 20, 38, 45], L: ['L', 104, 32, 18, 44, 21.5, 39, 46],
  XL: ['XL', 112, 35, 19, 46, 23, 40, 46], XXL: ['XXL', 122, 38, 20, 48, 24, 41, 47], '3XL': ['3XL', 132, 41, 21, 50, 25, 42, 47]
};
const CUSTOM = T('Su misura', 'Custom');
const sizeName = (tab, k) => tab[k] ? tab[k][0] : CUSTOM;

const GARMENTS = {};

/* ---------- Raglan sweater ---------- */
GARMENTS.sweater = {
  name: T('Maglione raglan', 'Raglan sweater'), cat: T('Maglioni', 'Sweaters'), cls: 'c-acc',
  desc: T('Dall\'alto in basso, senza cuciture. Il modello più amato da chi inizia.', 'Top-down and seamless. The favourite first sweater.'),
  params: [
    { k: 'style', type: 'seg', label: T('Tipo', 'Type'), options: [['pullover', 'Pullover'], ['cardigan', 'Cardigan']] },
    { k: 'size', type: 'size', label: T('Taglia', 'Size'), table: SWEATER_SIZES, keys: ['chest', 'arm', 'wrist', 'neck', 'yoke', 'body', 'sleeve'] },
    { k: 'fit', type: 'seg', label: T('Vestibilità', 'Fit'), options: [['2', T('Aderente', 'Close')], ['8', T('Regolare', 'Classic')], ['14', T('Comoda', 'Relaxed')], ['24', 'Oversize']] },
    { k: 'sleeves', type: 'seg', label: T('Maniche', 'Sleeves'), options: [['long', T('Lunghe', 'Long')], ['34', '3/4'], ['short', T('Corte', 'Short')]] },
    { k: 'rib', type: 'seg', label: T('Bordi', 'Edges'), options: [['2', T('Coste 2/2', 'Rib 2x2')], ['1', T('Coste 1/1', 'Rib 1x1')]] },
    { k: 'chest', type: 'num', label: T('Torace (corpo)', 'Chest (body)'), unit: 'cm', min: 40, max: 180, group: 'm' },
    { k: 'arm', type: 'num', label: T('Giro braccio', 'Upper arm'), unit: 'cm', min: 12, max: 60, group: 'm' },
    { k: 'wrist', type: 'num', label: T('Polso', 'Wrist'), unit: 'cm', min: 10, max: 30, group: 'm' },
    { k: 'neck', type: 'num', label: T('Scollo finito', 'Finished neck'), unit: 'cm', min: 28, max: 70, group: 'm' },
    { k: 'yoke', type: 'num', label: T('Profondità sprone', 'Yoke depth'), unit: 'cm', min: 8, max: 35, step: 0.5, group: 'm', hint: T('Dal collo all\'ascella', 'Neck to underarm') },
    { k: 'body', type: 'num', label: T('Corpo: ascella-orlo', 'Body: underarm-hem'), unit: 'cm', min: 10, max: 70, group: 'm' },
    { k: 'sleeve', type: 'num', label: T('Manica: ascella-polso', 'Sleeve: underarm-cuff'), unit: 'cm', min: 8, max: 65, group: 'm' }
  ],
  defaults: { style: 'pullover', size: 'M', fit: '8', sleeves: 'long', rib: '2' },
  generate(p, g) {
    const G = K.g(g), child = p.chest < 78, ease = +p.fit * (child ? 0.6 : 1);
    const rm = p.rib === '2' ? 4 : 2, cardi = p.style === 'cardigan', rib = RIB(p.rib);
    const chestF = p.chest + ease, armF = p.arm + Math.max(2, ease * 0.45), wristF = p.wrist + 2.5, yokeF = p.yoke + ease * 0.08;
    const ribCm = child ? 4 : 5, neckRib = child ? 2 : 2.5, warn = [];
    const bodyHalf0 = Math.round(chestF / 2 * G.sPC);
    const u = Math.max(2, K.even(chestF * 0.04 * G.sPC));
    let CO = K.roundTo(p.neck * G.sPC, rm);
    let S0 = Math.max(2, Math.round(CO * 0.15)); if ((CO - 2 * S0) % 2) S0++;
    const F0 = (CO - 2 * S0) / 2;
    let Fy = bodyHalf0 - u; if ((Fy - F0) % 2) Fy++;
    const bodyHalf = Fy + u;
    let armSts = Math.round(armF * G.sPC), Sy = armSts - u; if ((Sy - S0) % 2) { Sy++; armSts++; }
    if (Sy < S0) { Sy = S0; armSts = Sy + u; }
    const nB = (Fy - F0) / 2, nS = (Sy - S0) / 2;
    const ribRows = K.rows(neckRib, g), R = Math.max(4, K.rows(yokeF, g) - ribRows);
    const Kx = Math.max(nB, nS);
    let every1 = 0, every2 = Kx, plain = 0;
    if (2 * Kx <= R) plain = R - 2 * Kx;
    else { every1 = Math.min(Kx, 2 * Kx - R); every2 = Math.max(0, Kx - every1); if (every1 === Kx && Kx > R) warn.push(T('Lo sprone risulterà un po\' più profondo del previsto: con questo campione servono più giri di aumenti. Prova un campione con più ferri in 10 cm o una vestibilità più aderente.', 'The yoke will be a little deeper than planned: this gauge needs more increase rounds. Try a gauge with more rows per 10 cm or a closer fit.')); }
    const diff = nB - nS, unit = cardi ? W.rows : W.rnds, un1 = cardi ? W.row : W.rnd;
    const S = [], s1 = [];
    let Fs = 0, Pf = 0;
    if (!cardi) {
      s1.push({ t: T(`Avvia ${nSt(CO)} sui ferri circolari (40 cm) e chiudi in tondo senza attorcigliare. Posiziona un marcapunti di inizio giro (centro dietro, spalla sinistra).`, `Cast on ${nSt(CO)} on a 40 cm circular needle and join in the round without twisting. Place a beginning-of-round marker (back left shoulder).`) });
      s1.push({ t: T(`Lavora a ${rib} per ${fmt(neckRib)} cm (${ribRows} giri).`, `Work ${rib} for ${fmt(neckRib)} cm (${ribRows} rounds).`), n: ribRows, u: W.rnds });
      s1.push({ t: T(`Giro di divisione: lavora ${S0} m (manica), PM, ${F0} m (davanti), PM, ${S0} m (manica), PM, ${F0} m (dietro). Il marcapunti di inizio giro conta come quarto segno.`, `Setup round: k${S0} (sleeve), pm, k${F0} (front), pm, k${S0} (sleeve), pm, k${F0} (back). The beginning-of-round marker is the fourth marker.`) });
    } else {
      Pf = Math.round((Fy - K.sts(3, g)) / 2); Fs = Math.max(2, Pf - nB);
      CO = Fs * 2 + S0 * 2 + F0;
      s1.push({ t: T(`Avvia ${nSt(CO)} e lavora in piano, avanti e indietro.`, `Cast on ${nSt(CO)} and work flat, back and forth.`) });
      s1.push({ t: T(`Ferro di divisione (RL): ${Fs} rov (davanti sin.), PM, ${S0} rov (manica), PM, ${F0} rov (dietro), PM, ${S0} rov (manica), PM, ${Fs} rov (davanti des.).`, `Setup row (WS): p${Fs} (left front), pm, p${S0} (sleeve), pm, p${F0} (back), pm, p${S0} (sleeve), pm, p${Fs} (right front).`) });
    }
    s1.push({ t: cardi ? T('Ferro di aumento (DL): *lavora fino a 1 m prima del marcapunti, 1 aum, 1 dir, SM, 1 dir, 1 aum*, ripeti a ogni marcapunti, lavora fino alla fine (8 aumenti).', 'Increase row (RS): *knit to 1 st before marker, M1, k1, sm, k1, M1*, repeat at each marker, knit to end (8 sts increased).')
      : T('Giro di aumento: *lavora fino a 1 m prima del marcapunti, 1 aum, 1 dir, SM, 1 dir, 1 aum*, ripeti per i 4 marcapunti (8 aumenti).', 'Increase round: *knit to 1 st before marker, M1, k1, sm, k1, M1*, repeat at all 4 markers (8 sts increased).') });
    if (every1 === 0) s1.push({ t: T(`Ripeti il ${un1} di aumento ogni 2 ${unit} (1 ${un1} di aumento, 1 ${un1} normale) per ${B(Kx + ' volte')} in tutto.`, `Repeat the increase ${un1} every other ${un1} (1 increase ${un1}, 1 plain ${un1}) ${B(Kx + ' times')} in total.`), n: every2 * 2, u: unit });
    else s1.push({ t: T(`Ripeti il ${un1} di aumento ${B(every1 + ' volte')} in ${unit} consecutivi, poi ogni 2 ${unit} per ${B(every2 + ' volte')} (${Kx} aumenti in tutto).`, `Repeat the increase ${un1} ${B(every1 + ' times')} on consecutive ${unit}, then every other ${un1} ${B(every2 + ' times')} (${Kx} increase ${unit} in total).`), n: every1 + every2 * 2, u: unit });
    const extra = Math.abs(diff);
    if (extra > 0) s1.push({ t: diff > 0 ? T(`Negli ultimi ${B(extra)} ${unit} di aumento aumenta <b>solo sul corpo</b> (davanti e dietro): salta gli aumenti sulle maniche. Così il torace cresce più delle braccia.`, `On the last ${B(extra)} increase ${unit}, increase <b>on the body only</b> (front and back): skip the sleeve increases. This way the chest grows more than the arms.`)
      : T(`Negli ultimi ${B(extra)} ${unit} di aumento aumenta <b>solo sulle maniche</b>.`, `On the last ${B(extra)} increase ${unit}, increase <b>on the sleeves only</b>.`) });
    if (cardi) s1.push({ t: T('Lavora i ferri del rovescio (RL) a rovescio, senza aumenti', 'Purl the wrong-side rows without increasing') + (every1 ? T(', tranne quando gli aumenti sono in ferri consecutivi: allora aumenta anche sul RL lavorando gli aumenti a rovescio.', ', except when increases fall on consecutive rows: then increase on the WS too, working the increases purlwise.') : '.') });
    if (plain > 0) s1.push({ t: T(`Lavora ${plain} ${unit} senza aumenti, fino a ${fmt(yokeF)} cm dall'avvio.`, `Work ${plain} ${unit} without increasing, until the yoke measures ${fmt(yokeF)} cm from the cast on.`), n: plain, u: unit });
    const totYoke = cardi ? (Pf * 2 + Sy * 2 + Fy) : (Fy * 2 + Sy * 2);
    s1.push({ t: T(`Controllo: ora hai ${nSt(totYoke)} — ${cardi ? Pf + ' per ogni davanti, ' + Fy + ' dietro' : Fy + ' davanti, ' + Fy + ' dietro'}, ${Sy} per manica.`, `Check: you now have ${nSt(totYoke)} — ${cardi ? Pf + ' for each front, ' + Fy + ' back' : Fy + ' front, ' + Fy + ' back'}, ${Sy} per sleeve.`) });
    if (!cardi) s1.push({ t: T('Facoltativo, ma consigliato: dopo il bordo, alza il dietro del collo con 4-6 ferri accorciati sul dietro, così il collo non tira davanti.', 'Optional but recommended: after the neckband, raise the back neck with 4-6 short rows across the back, so the neckline doesn\'t pull at the front.') });
    S.push({ title: T('Collo e sprone', 'Neck and yoke'), steps: s1 });
    const bodySts = cardi ? Pf * 2 + Fy + u * 2 : bodyHalf * 2;
    const bodyRows = K.rows(p.body - ribCm, g), hemSts = K.roundTo(bodySts, rm, cardi ? 2 : 0);
    const s2 = [
      { t: T(`Separazione: ${cardi ? 'lavora il davanti sinistro, ' : ''}metti le ${Sy} m della prima manica su un filo di scarto, avvia ${nSt(u)} per il sottomanica, lavora ${cardi ? 'il dietro' : 'il davanti'}, metti la seconda manica in attesa, avvia ${u} m, ${cardi ? 'lavora il davanti destro' : 'lavora il dietro'}.`,
        `Divide: ${cardi ? 'work the left front, ' : ''}place the ${Sy} sleeve sts on waste yarn, cast on ${nSt(u)} for the underarm, work the ${cardi ? 'back' : 'front'}, place the second sleeve on hold, cast on ${u} sts, ${cardi ? 'work the right front' : 'work the back'}.`) },
      { t: T(`Corpo: ora hai ${nSt(bodySts)}. Lavora a maglia rasata per ${fmt(p.body - ribCm)} cm (${bodyRows} ${unit}).`, `Body: you now have ${nSt(bodySts)}. Work stockinette for ${fmt(p.body - ribCm)} cm (${bodyRows} ${unit}).`), n: bodyRows, u: unit }
    ];
    if (hemSts !== bodySts) s2.push({ t: T(`${cardi ? 'Ferro' : 'Giro'} di preparazione: `, `Setup ${un1}: `) + `${K.evenText(bodySts, hemSts)} → ${nSt(hemSts)}.` });
    s2.push({ t: T(`Bordo: ${rib} per ${ribCm} cm (${K.rows(ribCm, g)} ${unit}), poi chiudi morbidamente seguendo le coste.`, `Hem: ${rib} for ${ribCm} cm (${K.rows(ribCm, g)} ${unit}), then bind off loosely in pattern.`), n: K.rows(ribCm, g), u: unit });
    S.push({ title: T('Corpo', 'Body'), steps: s2 });
    const sl = p.sleeves === 'long' ? p.sleeve : p.sleeves === '34' ? p.sleeve * 0.6 : Math.min(10, p.sleeve * 0.25);
    const cuffCm = p.sleeves === 'short' ? 2.5 : (child ? 4 : 5);
    const endCirc = p.sleeves === 'long' ? wristF : p.sleeves === '34' ? (armF * 0.4 + wristF * 0.6 + 2) : armF;
    let cuffSts = K.roundTo(endCirc * G.sPC, rm); if (cuffSts > armSts) cuffSts = K.roundTo(armSts, rm);
    const pairs = Math.max(0, Math.floor((armSts - cuffSts) / 2));
    const tapRows = Math.max(0, K.rows(sl - cuffCm - 3, g)), sc = K.schedule(pairs, tapRows, 1, true), afterTaper = armSts - pairs * 2;
    const s3 = [{ t: T(`Riprendi le ${Sy} m in attesa sui ferri a doppia punta (o circolare lungo con magic loop) e riprendi ${u} m dal sottomanica: ${nSt(armSts)}. Il giro inizia al centro del sottomanica.`, `Place the ${Sy} held sts on double-pointed needles (or a long circular for magic loop) and pick up ${u} sts from the underarm: ${nSt(armSts)}. The round starts at the centre of the underarm.`) },
      { t: T(`Lavora 3 cm a maglia rasata (${K.rows(3, g)} giri).`, `Work 3 cm in stockinette (${K.rows(3, g)} rounds).`), n: K.rows(3, g), u: W.rnds }];
    if (pairs > 0) {
      s3.push({ t: T('Giro di diminuzione: 1 dir, 2 ins, lavora fino a 3 m dalla fine, acc, 1 dir (−2 m).', 'Decrease round: k1, k2tog, knit to last 3 sts, ssk, k1 (2 sts decreased).') });
      s3.push({ t: T(`Ripeti il giro di diminuzione ${sc.text}. Restano ${nSt(afterTaper)}.`, `Repeat the decrease round ${sc.text}. ${nSt(afterTaper)} remain.`), n: sc.used, u: W.rnds });
      if (!sc.ok) warn.push(T('La manica è corta per tutte le diminuzioni: diminuisci a ogni giro dove serve.', 'The sleeve is short for all the decreases: decrease every round where needed.'));
    }
    const rest = Math.max(0, K.rows(sl - cuffCm, g) - K.rows(3, g) - (pairs ? sc.used : 0));
    if (rest > 0) s3.push({ t: T(`Lavora dritto fino a ${fmt(sl - cuffCm)} cm dall'ascella (circa ${rest} giri).`, `Work even until the sleeve measures ${fmt(sl - cuffCm)} cm from the underarm (about ${rest} rounds).`), n: rest, u: W.rnds });
    if (cuffSts !== afterTaper) s3.push({ t: T('Giro di preparazione: ', 'Setup round: ') + `${K.evenText(afterTaper, cuffSts)} → ${nSt(cuffSts)}.` });
    s3.push({ t: T(`Polsino: ${rib} per ${fmt(cuffCm)} cm (${K.rows(cuffCm, g)} giri), chiudi morbidamente. Ripeti tutto per la seconda manica.`, `Cuff: ${rib} for ${fmt(cuffCm)} cm (${K.rows(cuffCm, g)} rounds), bind off loosely. Repeat for the second sleeve.`), n: K.rows(cuffCm, g), u: W.rnds });
    S.push({ title: T('Maniche (fanne 2)', 'Sleeves (make 2)'), steps: s3 });
    if (cardi) {
      const frontRows = K.rows(yokeF + p.body, g), pick = K.roundTo(frontRows * 0.75, rm, 2), btn = Math.max(5, Math.round((yokeF + p.body) / 8.5)), nk = K.roundTo(CO * 0.9, rm, 2);
      S.push({ title: T('Bordi e finiture', 'Bands and finishing'), steps: [
        { t: T(`Collo: con il DL davanti, riprendi circa ${nSt(nk)} lungo lo scollo e lavora 2,5 cm a coste, chiudi.`, `Neckband: with RS facing, pick up about ${nSt(nk)} around the neck, work 2.5 cm in ribbing, bind off.`) },
        { t: T(`Bordo bottoni (davanti sinistro): riprendi ${nSt(pick)} (circa 3 m ogni 4 ferri) e lavora 3 cm a ${rib}, chiudi.`, `Button band (left front): pick up ${nSt(pick)} (about 3 sts every 4 rows) and work 3 cm in ${rib}, bind off.`) },
        { t: T(`Bordo asole (davanti destro): riprendi ${pick} m, lavora 1,5 cm a coste e nel ferro successivo fai ${B(btn + ' asole')} distribuite in modo uniforme (asola: chiudi 2 m, al ferro dopo riavviane 2). Completa i 3 cm e chiudi.`, `Buttonhole band (right front): pick up ${pick} sts, work 1.5 cm in ribbing, then on the next row make ${B(btn + ' buttonholes')} evenly spaced (buttonhole: bind off 2 sts, cast them on again on the next row). Complete the 3 cm and bind off.`) },
        { t: T(`Cuci ${btn} bottoni da circa 18 mm.`, `Sew on ${btn} buttons of about 18 mm.`) }] });
    }
    S.push({ title: T('Rifinitura', 'Finishing'), steps: [{ t: T('Chiudi i buchini del sottomanica con la coda del filo, nascondi le code, lava il capo e mettilo in forma in piano ad asciugare.', 'Close any gaps at the underarms with the yarn tail, weave in the ends, wash the garment and dry it flat to shape.') }] });
    const m = K.yarnM((chestF * (yokeF + p.body) + 2 * ((armF + endCirc) / 2) * sl) * G.sPC * G.rPC, g);
    return {
      title: (cardi ? 'Cardigan raglan' : T('Maglione raglan', 'Raglan sweater')) + ' · ' + sizeName(SWEATER_SIZES, p.size),
      summary: [[cm(chestF), T('Torace finito', 'Finished chest')], [cm(yokeF + p.body), T('Lunghezza', 'Length')], [CO + ' ' + W.st, T('Da avviare', 'To cast on')], [K.ballsLabel(K.balls(m, g)), ABOUT(m)]],
      materials: [YARN(g) + K.yarnLine(m, g), T(`Ferri circolari ${g.needle} mm (40 e 80 cm) e ferri a doppia punta ${g.needle} mm per le maniche`, `${g.needle} mm circular needles (40 and 80 cm) and ${g.needle} mm double-pointed needles for the sleeves`), T(`Ferri ${fmt(g.needle - 0.5)} mm per i bordi a coste`, `${fmt(g.needle - 0.5)} mm needles for the ribbing`), T('5 marcapunti, filo di scarto, ago da lana', '5 stitch markers, waste yarn, tapestry needle'), cardi ? T('Bottoni da 18 mm', '18 mm buttons') : null].filter(Boolean),
      svg: sweaterSVG(chestF, yokeF, p.body, sl, p.neck, armF, endCirc, cardi), sections: S, warn,
      notes: [T(`Campione: ${g.sts} m × ${g.rows} ferri = 10 × 10 cm a maglia rasata, dopo il lavaggio.`, `Gauge: ${g.sts} sts × ${g.rows} rows = 10 × 10 cm in stockinette, after washing.`), T(`Agio: +${fmt(ease)} cm sul torace.`, `Ease: +${fmt(ease)} cm at the chest.`)]
    };
  }
};

function sweaterSVG(chest, yoke, body, sleeve, neck, arm, cuff, cardi) {
  const Wd = 380, s = 130 / Math.max(chest / 2, 30), bw = chest / 2 * s, ox = (Wd - bw) / 2, top = 40;
  const yh = yoke * s, bh = body * s, nw = Math.min(bw * 0.62, neck / 3.1 * s), cx = Wd / 2;
  const L = Math.min(sleeve * s, 150), cw = Math.max(14, cuff / 2 * s * 1.3), ang = 42 * Math.PI / 180;
  const sleevePath = sg => {
    const U = [sg < 0 ? ox : ox + bw, top + yh], N = [cx + sg * nw / 2, top];
    const dir = [sg * Math.cos(ang), Math.sin(ang)], perp = [sg * Math.sin(ang), -Math.cos(ang)];
    const Ci = [U[0] + dir[0] * L, U[1] + dir[1] * L], Co = [Ci[0] + perp[0] * cw, Ci[1] + perp[1] * cw];
    return `<path d="M${U[0]} ${U[1]} L${N[0]} ${N[1]} L${Co[0]} ${Co[1]} L${Ci[0]} ${Ci[1]} Z" fill="${FILL2}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`;
  };
  let b = sleevePath(-1) + sleevePath(1);
  b += `<path d="M${cx - nw / 2} ${top} Q${cx} ${top + 14} ${cx + nw / 2} ${top} L${ox + bw} ${top + yh} L${ox + bw} ${top + yh + bh} L${ox} ${top + yh + bh} L${ox} ${top + yh} Z" fill="${FILL}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`;
  b += `<rect x="${ox}" y="${top + yh + bh - 10}" width="${bw}" height="10" fill="none" stroke="${INK}" stroke-dasharray="3 3" opacity=".5"/>`;
  if (cardi) b += `<line x1="${cx}" y1="${top + 7}" x2="${cx}" y2="${top + yh + bh}" stroke="${INK}" stroke-width="1.2" stroke-dasharray="5 4"/>`;
  b += dim(ox, top + yh + bh + 18, ox + bw, top + yh + bh + 18, T('torace ', 'chest ') + cm(chest), 'bottom');
  b += dim(ox + bw - 14, top + yh + 4, ox + bw - 14, top + yh + bh - 4, cm(body), 'left');
  b += dim(cx - 6, top + 12, cx - 6, top + yh, cm(yoke), 'left');
  b += dim(cx - nw / 2, top - 12, cx + nw / 2, top - 12, T('collo ', 'neck ') + cm(neck), 'top');
  return svgWrap(Wd, Math.max(top + yh + bh + 44, top + yh + Math.sin(ang) * L + 20), b);
}

/* ---------- Hat ---------- */
const HAT_SIZES = { nb: [T('Neonato', 'Newborn'), 35, 13], m6: [T('6-12 mesi', '6-12 months'), 43, 16], ch: [T('Bambino', 'Child'), 48, 18], tn: [T('Ragazzo', 'Teen'), 52, 20], w: [T('Donna', 'Woman'), 55, 21], m: [T('Uomo', 'Man'), 58, 22] };
GARMENTS.hat = {
  name: T('Berretto', 'Beanie'), cat: T('Accessori', 'Accessories'), cls: 'c-must',
  desc: T('Classico, con risvolto o morbido. Calo della cupola in 8 spicchi.', 'Classic, folded brim or slouchy. Crown decreased in 8 wedges.'),
  params: [
    { k: 'style', type: 'seg', label: T('Stile', 'Style'), options: [['classic', T('Classico', 'Classic')], ['fold', T('Con risvolto', 'Folded brim')], ['slouch', T('Morbido', 'Slouchy')]] },
    { k: 'size', type: 'size', label: T('Taglia', 'Size'), table: HAT_SIZES, keys: ['head', 'height'] },
    { k: 'rib', type: 'seg', label: T('Bordo', 'Brim'), options: [['2', T('Coste 2/2', 'Rib 2x2')], ['1', T('Coste 1/1', 'Rib 1x1')]] },
    { k: 'pom', type: 'bool', label: 'Pompon' },
    { k: 'head', type: 'num', label: T('Circonferenza testa', 'Head circumference'), unit: 'cm', min: 30, max: 66, group: 'm' },
    { k: 'height', type: 'num', label: T('Altezza (fronte-cima)', 'Height (brim to top)'), unit: 'cm', min: 10, max: 32, group: 'm' }
  ],
  defaults: { style: 'classic', size: 'w', rib: '2', pom: true },
  generate(p, g) {
    const G = K.g(g), neg = p.style === 'slouch' ? 0.03 : 0.1, rib = RIB(p.rib);
    const CO = K.roundTo(p.head * (1 - neg) * G.sPC, 8);
    const ribCm = p.style === 'fold' ? 12 : (p.head < 45 ? 3 : 5), totalH = p.height + (p.style === 'fold' ? 6 : p.style === 'slouch' ? 5 : 0);
    let n = CO, r1 = 0, r2 = 0; const stop1 = Math.max(16, K.roundTo(CO * 0.4, 8));
    while (n > stop1) { n -= 8; r1++; } while (n > 8) { n -= 8; r2++; }
    const crownRows = r1 * 2 + r2, crownCm = K.cmR(crownRows, g);
    const plainCm = Math.max(1, totalH - ribCm - crownCm), plainRows = K.rows(plainCm, g);
    const S = [{ title: T('Bordo e corpo', 'Brim and body'), steps: [
      { t: T(`Avvia ${nSt(CO)} sul circolare da 40 cm, chiudi in tondo e posiziona il marcapunti di inizio giro.`, `Cast on ${nSt(CO)} on a 40 cm circular needle, join in the round and place the beginning-of-round marker.`) },
      { t: T(`Lavora a ${rib} per ${ribCm} cm (${K.rows(ribCm, g)} giri)${p.style === 'fold' ? ': è il risvolto, si piega a metà' : ''}.`, `Work ${rib} for ${ribCm} cm (${K.rows(ribCm, g)} rounds)${p.style === 'fold' ? ': this is the brim, it folds in half' : ''}.`), n: K.rows(ribCm, g), u: W.rnds },
      { t: T(`Lavora a maglia rasata (sempre diritto) per ${fmt(plainCm)} cm (${plainRows} giri).`, `Work stockinette (knit every round) for ${fmt(plainCm)} cm (${plainRows} rounds).`), n: plainRows, u: W.rnds }] }];
    const c = [{ t: T(`Giro di preparazione: *lavora ${CO / 8} m, PM* per 8 volte. Ogni spicchio ha ${CO / 8} m.`, `Setup round: *k${CO / 8}, pm* 8 times. Each wedge has ${CO / 8} sts.`) },
      { t: T('Giro di diminuzione: *lavora fino a 2 m prima del marcapunti, 2 ins, SM* per tutto il giro (−8 m).', 'Decrease round: *knit to 2 sts before marker, k2tog, sm* all around (8 sts decreased).') }];
    if (r1) c.push({ t: T(`Alterna 1 giro di diminuzione e 1 giro normale per ${B(r1 + ' volte')}: restano ${CO - r1 * 8} m. Quando le maglie non ci stanno più sul circolare passa ai ferri a doppia punta.`, `Alternate 1 decrease round and 1 plain round ${B(r1 + ' times')}: ${CO - r1 * 8} sts remain. When the stitches no longer fit the circular, switch to double-pointed needles.`), n: r1 * 2, u: W.rnds });
    if (r2) c.push({ t: T(`Ora diminuisci a ogni giro per ${B(r2 + ' volte')}: restano 8 m.`, `Now decrease every round ${B(r2 + ' times')}: 8 sts remain.`), n: r2, u: W.rnds });
    c.push({ t: T('Taglia il filo lasciando 20 cm, passalo con l\'ago nelle 8 maglie rimaste, stringi bene e fissa all\'interno.', 'Cut the yarn leaving 20 cm, thread it through the 8 remaining sts, pull tight and secure inside.') });
    S.push({ title: T('Cupola', 'Crown'), steps: c });
    const fin = [{ t: T('Nascondi le code e lava il berretto.', 'Weave in the ends and wash the hat.') }];
    if (p.pom) fin.push({ t: T('Pompon: avvolgi la lana circa 100 volte su un cartoncino largo 7 cm, lega al centro, taglia i lati, rifila e cucilo in cima.', 'Pompom: wrap the yarn about 100 times around a 7 cm wide card, tie in the middle, cut the loops, trim and sew it on top.') });
    S.push({ title: T('Rifinitura', 'Finishing'), steps: fin });
    const m = K.yarnM((p.head * (1 - neg) * totalH * 0.85 + (p.style === 'fold' ? p.head * 6 : 0)) * G.sPC * G.rPC, g) + (p.pom ? 15 : 0);
    const Wd = 300, s = 200 / (p.head / 2), w = p.head * (1 - neg) / 2 * s, hh = totalH * s * 0.8, ox = (Wd - w) / 2, top = 30;
    let b = `<path d="M${ox} ${top + hh} L${ox} ${top + hh * 0.42} Q${ox} ${top} ${Wd / 2} ${top} Q${ox + w} ${top} ${ox + w} ${top + hh * 0.42} L${ox + w} ${top + hh} Z" fill="${FILL}" stroke="${INK}" stroke-width="1.6"/>`;
    b += `<rect x="${ox}" y="${top + hh - ribCm * s * 0.8}" width="${w}" height="${ribCm * s * 0.8}" fill="${FILL2}" stroke="${INK}" stroke-width="1.6"/>`;
    if (p.pom) b += `<circle cx="${Wd / 2}" cy="${top - 4}" r="18" fill="${FILL2}" stroke="${INK}" stroke-width="1.6"/>`;
    b += dim(ox, top + hh + 16, ox + w, top + hh + 16, 'circ. ' + cm(p.head * (1 - neg)), 'bottom') + dim(ox + w + 14, top, ox + w + 14, top + hh, cm(totalH), 'right');
    const st = { classic: T('classico', 'Classic'), fold: T('con risvolto', 'Folded-brim'), slouch: T('morbido', 'Slouchy') }[p.style];
    return {
      title: (EN ? st + ' beanie' : 'Berretto ' + st) + ' · ' + sizeName(HAT_SIZES, p.size),
      summary: [[CO + ' ' + W.st, T('Da avviare', 'To cast on')], [cm(totalH), T('Altezza', 'Height')], [crownRows + ' ' + W.rnds, T('Cupola', 'Crown')], [K.ballsLabel(K.balls(m, g)), ABOUT(m)]],
      materials: [YARN(g) + K.yarnLine(m, g), T(`Circolare ${g.needle} mm da 40 cm e ferri a doppia punta ${g.needle} mm`, `${g.needle} mm 40 cm circular and ${g.needle} mm double-pointed needles`), T(`Circolare ${fmt(g.needle - 0.5)} mm per il bordo`, `${fmt(g.needle - 0.5)} mm circular for the brim`), T('9 marcapunti (uno di colore diverso), ago da lana', '9 stitch markers (one in a different colour), tapestry needle')],
      svg: svgWrap(Wd, top + hh + 40, b), sections: S, warn: [],
      notes: [T(`Agio negativo del ${Math.round(neg * 100)}%: il berretto è leggermente più stretto della testa così sta su da solo.`, `${Math.round(neg * 100)}% negative ease: the hat is slightly smaller than the head so it stays on.`)]
    };
  }
};

/* ---------- stitch patterns ---------- */
const STITCHES = {
  garter: { name: T('Legaccio', 'Garter stitch'), fw: 1, fr: 1.25, mult: 1, off: 0, flat: T('Tutti i ferri a diritto.', 'Knit every row.'), round: T('Alterna 1 giro a diritto e 1 giro a rovescio.', 'Alternate 1 knit round and 1 purl round.') },
  rib: { name: T('Coste 2/2', '2x2 rib'), fw: 1.35, fr: 1, mult: 4, off: 2, flat: T('Ferro 1: *2 dir, 2 rov*, finisci con 2 dir. Ferro 2: *2 rov, 2 dir*, finisci con 2 rov.', 'Row 1: *k2, p2*, end k2. Row 2: *p2, k2*, end p2.'), round: T('*2 dir, 2 rov* per tutto il giro.', '*k2, p2* all around.'), roundMult: 4 },
  seed: { name: T('Punto riso', 'Seed stitch'), fw: 1, fr: 1.1, mult: 2, off: 1, flat: T('Tutti i ferri: *1 dir, 1 rov*, finisci con 1 dir.', 'Every row: *k1, p1*, end k1.'), round: T('Giro 1: *1 dir, 1 rov*. Giro 2: *1 rov, 1 dir*.', 'Round 1: *k1, p1*. Round 2: *p1, k1*.'), roundMult: 2 },
  stock: { name: T('Maglia rasata con bordi', 'Stockinette with borders'), fw: 1, fr: 1, mult: 1, off: 8, flat: T('Ferri di diritto: tutto a diritto. Ferri di rovescio: 4 dir, rovescio fino a 4 m dalla fine, 4 dir (i bordi a legaccio evitano che si arrotoli).', 'RS rows: knit. WS rows: k4, purl to last 4 sts, k4 (the garter borders stop it from curling).'), round: T('Sempre a diritto.', 'Knit every round.') }
};

/* ---------- Scarf ---------- */
GARMENTS.scarf = {
  name: T('Sciarpa', 'Scarf'), cat: T('Accessori', 'Accessories'), cls: 'c-sage', desc: T('Larghezza, lunghezza e punto a scelta, con le frange se vuoi.', 'Choose width, length and stitch, with fringe if you like.'),
  params: [
    { k: 'pattern', type: 'seg', label: T('Punto', 'Stitch'), options: [['garter', T('Legaccio', 'Garter')], ['rib', T('Coste 2/2', 'Rib 2x2')], ['seed', T('Riso', 'Seed')], ['stock', T('Rasata', 'Stockinette')]] },
    { k: 'width', type: 'num', label: T('Larghezza', 'Width'), unit: 'cm', min: 8, max: 80 },
    { k: 'length', type: 'num', label: T('Lunghezza', 'Length'), unit: 'cm', min: 40, max: 300 },
    { k: 'fringe', type: 'bool', label: T('Frange', 'Fringe') }
  ],
  defaults: { pattern: 'garter', width: 22, length: 170, fringe: false },
  generate(p, g) {
    const G = K.g(g), st = STITCHES[p.pattern], base = p.width * G.sPC * st.fw;
    const CO = p.pattern === 'stock' ? Math.round(base) : K.roundTo(base, st.mult, st.off % st.mult);
    const rowsN = Math.round(p.length * G.rPC * st.fr), m = K.yarnM(CO * rowsN, g) + (p.fringe ? p.width * 3.6 : 0);
    const S = [{ title: T('Lavorazione', 'Instructions'), steps: [
      { t: T(`Avvia ${nSt(CO)} (avvio a coda lunga).`, `Cast on ${nSt(CO)} (long-tail cast on).`) },
      { t: T('Punto: ', 'Stitch: ') + `${st.name}. ${st.flat}` },
      { t: T(`Lavora finché la sciarpa misura ${p.length} cm: circa ${B(rowsN + ' ferri')}. Misura ogni tanto in piano, senza tirare.`, `Work until the scarf measures ${p.length} cm: about ${B(rowsN + ' rows')}. Measure flat now and then, without stretching.`), n: rowsN, u: W.rows },
      { t: T('Chiudi tutte le maglie morbidamente seguendo il punto.', 'Bind off all stitches loosely in pattern.') }] }];
    const fin = [{ t: T('Nascondi le code lungo il bordo e lava la sciarpa, stendendola in piano.', 'Weave in the ends along the edge and wash the scarf, drying it flat.') }];
    if (p.fringe) fin.unshift({ t: T(`Frange: taglia ${Math.round(p.width / 2.5) * 2} gruppi di 3 fili lunghi 30 cm. Con l'uncinetto fai passare ogni gruppo piegato a metà nel bordo, ogni 2,5 cm, su entrambi i lati corti.`, `Fringe: cut ${Math.round(p.width / 2.5) * 2} bundles of 3 strands, 30 cm long. With a crochet hook pull each folded bundle through the edge every 2.5 cm, on both short ends.`) });
    S.push({ title: T('Rifinitura', 'Finishing'), steps: fin });
    const Wd = 320, s = 260 / p.length, ww = Math.max(26, p.width * s * 2.2), hh = 260;
    let b = `<rect x="${(Wd - ww) / 2}" y="20" width="${ww}" height="${hh}" rx="4" fill="${FILL}" stroke="${INK}" stroke-width="1.6"/>`;
    if (p.fringe) for (let i = 0; i < 7; i++) { const x = (Wd - ww) / 2 + 4 + i * (ww - 8) / 6; b += `<line x1="${x}" y1="${20 + hh}" x2="${x}" y2="${36 + hh}" stroke="${INK}"/><line x1="${x}" y1="20" x2="${x}" y2="4" stroke="${INK}"/>`; }
    b += dim((Wd - ww) / 2, hh + 52, (Wd + ww) / 2, hh + 52, cm(p.width), 'bottom') + dim((Wd + ww) / 2 + 16, 20, (Wd + ww) / 2 + 16, 20 + hh, cm(p.length), 'right');
    return {
      title: EN ? st.name + ' scarf' : 'Sciarpa a ' + st.name.toLowerCase(),
      summary: [[CO + ' ' + W.st, T('Da avviare', 'To cast on')], [rowsN + ' ' + W.rows, T('Circa', 'About')], [cm(p.width) + ' × ' + p.length, T('Misure', 'Size')], [K.ballsLabel(K.balls(m, g)), ABOUT(m)]],
      materials: [YARN(g) + K.yarnLine(m, g), T(`Ferri dritti ${g.needle} mm`, `${g.needle} mm straight needles`), T('Ago da lana', 'Tapestry needle') + (p.fringe ? T(', uncinetto per le frange', ', crochet hook for the fringe') : '')],
      svg: svgWrap(Wd, hh + 76, b), sections: S, warn: [], notes: st.fw !== 1 ? [T('Le coste si stringono: l\'app aggiunge già le maglie in più per ottenere la larghezza giusta.', 'Ribbing pulls in: the app already adds the extra stitches to reach the right width.')] : []
    };
  }
};

/* ---------- Cowl ---------- */
GARMENTS.cowl = {
  name: T('Scaldacollo', 'Cowl'), cat: T('Accessori', 'Accessories'), cls: 'c-plum', desc: T('In tondo: corto e aderente oppure lungo da girare due volte.', 'In the round: short and snug, or long to wrap twice.'),
  params: [
    { k: 'type', type: 'seg', label: T('Tipo', 'Type'), options: [['snood', T('Corto', 'Short')], ['inf', T('Lungo (2 giri)', 'Long (2 wraps)')]] },
    { k: 'pattern', type: 'seg', label: T('Punto', 'Stitch'), options: [['rib', T('Coste 2/2', 'Rib 2x2')], ['seed', T('Riso', 'Seed')], ['garter', T('Legaccio', 'Garter')], ['stock', T('Rasata', 'Stockinette')]] },
    { k: 'circ', type: 'num', label: T('Circonferenza', 'Circumference'), unit: 'cm', min: 40, max: 200 },
    { k: 'height', type: 'num', label: T('Altezza', 'Height'), unit: 'cm', min: 10, max: 60 }
  ],
  defaults: { type: 'snood', pattern: 'rib', circ: 60, height: 25 },
  onChange(p, k) { if (k === 'type') { p.circ = p.type === 'inf' ? 140 : 60; p.height = p.type === 'inf' ? 30 : 25; } },
  generate(p, g) {
    const G = K.g(g), st = STITCHES[p.pattern];
    const CO = K.roundTo(p.circ * G.sPC * st.fw, st.roundMult || 2, 0);
    const R = Math.round(p.height * G.rPC * st.fr), m = K.yarnM(CO * R, g), cl = p.circ > 90 ? 80 : 40;
    const steps = [
      { t: T(`Avvia ${nSt(CO)} sul circolare da ${cl} cm, chiudi in tondo senza attorcigliare, PM.`, `Cast on ${nSt(CO)} on a ${cl} cm circular, join in the round without twisting, pm.`) },
      p.pattern === 'stock' ? { t: T('Lavora 3 cm a coste 1/1 per il bordo.', 'Work 3 cm in 1x1 rib for the edge.') } : null,
      { t: T('Punto: ', 'Stitch: ') + `${st.name}. ${st.round}` },
      { t: T(`Lavora fino a ${p.height} cm, circa ${B(R + ' giri')}.`, `Work until it measures ${p.height} cm, about ${B(R + ' rounds')}.`), n: R, u: W.rnds },
      p.pattern === 'stock' ? { t: T('Lavora 3 cm a coste 1/1.', 'Work 3 cm in 1x1 rib.') } : null,
      { t: T('Chiudi tutte le maglie morbidamente (puoi usare un ferro di una misura più grande). Nascondi le code e lava.', 'Bind off loosely (you can use a needle one size larger). Weave in the ends and wash.') }
    ].filter(Boolean);
    const rx = 110, ry = 26;
    let b = `<ellipse cx="150" cy="40" rx="${rx}" ry="${ry}" fill="${FILL2}" stroke="${INK}" stroke-width="1.6"/><path d="M${150 - rx} 40 L${150 - rx} 170 A${rx} ${ry} 0 0 0 ${150 + rx} 170 L${150 + rx} 40 A${rx} ${ry} 0 0 1 ${150 - rx} 40" fill="${FILL}" stroke="${INK}" stroke-width="1.6"/>`;
    b += dim(150 - rx, 222, 150 + rx, 222, 'circ. ' + cm(p.circ), 'bottom') + dim(150 + rx + 14, 40, 150 + rx + 14, 170, cm(p.height), 'right');
    return {
      title: EN ? (p.type === 'inf' ? 'Long cowl' : 'Short cowl') : 'Scaldacollo ' + (p.type === 'inf' ? 'lungo' : 'corto'),
      summary: [[CO + ' ' + W.st, T('Da avviare', 'To cast on')], [R + ' ' + W.rnds, T('Circa', 'About')], [cm(p.circ), T('Circonferenza', 'Circumference')], [K.ballsLabel(K.balls(m, g)), ABOUT(m)]],
      materials: [YARN(g) + K.yarnLine(m, g), T(`Circolare ${g.needle} mm da ${cl} cm`, `${g.needle} mm ${cl} cm circular needle`), T('Marcapunti, ago da lana', 'Stitch marker, tapestry needle')],
      svg: svgWrap(300, 244, b), sections: [{ title: T('Lavorazione', 'Instructions'), steps }], warn: [], notes: []
    };
  }
};

/* ---------- Socks ---------- */
const SOCK_SIZES = { ch: [T('Bambino', 'Child'), 16, 17], tn: [T('Ragazzo', 'Teen'), 19, 21], ws: [T('Donna S (36-38)', 'Women S (EU 36-38)'), 20, 23], wm: [T('Donna M (39-41)', 'Women M (EU 39-41)'), 21.5, 24.5], mm: [T('Uomo M (41-43)', 'Men M (EU 41-43)'), 23, 26.5], ml: [T('Uomo L (44-46)', 'Men L (EU 44-46)'), 24.5, 28.5] };
GARMENTS.socks = {
  name: T('Calzini', 'Socks'), cat: T('Accessori', 'Accessories'), cls: 'c-sky', desc: T('Dal polsino alla punta, tallone a paletta e punta a cuneo.', 'Cuff-down, heel flap and wedge toe.'),
  params: [
    { k: 'size', type: 'size', label: T('Taglia', 'Size'), table: SOCK_SIZES, keys: ['foot', 'flen'] },
    { k: 'foot', type: 'num', label: T('Circonferenza piede', 'Foot circumference'), unit: 'cm', min: 12, max: 32, step: 0.5, group: 'm' },
    { k: 'flen', type: 'num', label: T('Lunghezza piede', 'Foot length'), unit: 'cm', min: 10, max: 34, step: 0.5, group: 'm' },
    { k: 'leg', type: 'num', label: T('Altezza gambale', 'Leg length'), unit: 'cm', min: 3, max: 40, hint: T('Dal bordo all\'inizio del tallone', 'From cast-on edge to the heel') }
  ],
  defaults: { size: 'wm', leg: 15 },
  generate(p, g) {
    const G = K.g(g), warn = [];
    let CO = K.roundTo(p.foot * 0.9 * G.sPC, 4); if (CO < 24) { CO = 24; warn.push(T('Con questo campione servono poche maglie: ho usato il minimo di 24. Per calzini più fini usa un filato più sottile.', 'This gauge needs very few stitches: the minimum of 24 is used. For finer socks use a thinner yarn.')); }
    const Wh = CO / 2, A = Wh / 2 + 1, Sd = Wh / 2 - 5, decRows = 2 + 2 * Math.ceil(Sd / 2), heelLeft = Wh - decRows;
    const pick = Wh / 2 + 1, gus = heelLeft + 2 * pick + Wh, gusDec = (gus - CO) / 2;
    let n = CO, t1 = 0, t2 = 0; const tEnd = Math.max(8, K.roundTo(CO * 0.28, 4));
    while (n > CO / 2) { n -= 4; t1++; } while (n > tEnd) { n -= 4; t2++; }
    const toeRows = t1 * 2 + t2, toeCm = K.cmR(toeRows, g), cuff = 2.5, legRows = K.rows(p.leg - cuff, g);
    const S = [
      { title: T('Polsino e gambale', 'Cuff and leg'), steps: [
        { t: T(`Avvia ${nSt(CO)} in modo elastico, distribuiscile sui ferri a doppia punta (o magic loop) e chiudi in tondo.`, `Cast on ${nSt(CO)} loosely, divide them over double-pointed needles (or magic loop) and join in the round.`) },
        { t: T(`Coste 2/2 per ${fmt(cuff)} cm (${K.rows(cuff, g)} giri).`, `2x2 rib for ${fmt(cuff)} cm (${K.rows(cuff, g)} rounds).`), n: K.rows(cuff, g), u: W.rnds },
        { t: T(`Maglia rasata fino a ${p.leg} cm dall'avvio (${legRows} giri).`, `Stockinette until the leg measures ${p.leg} cm from the cast on (${legRows} rounds).`), n: legRows, u: W.rnds }] },
      { title: T('Tallone', 'Heel'), steps: [
        { t: T(`Paletta: lavora in piano solo su ${nSt(Wh)} (metà delle maglie); le altre ${Wh} restano ferme per il collo del piede.`, `Heel flap: work flat over ${nSt(Wh)} only (half of the stitches); the other ${Wh} wait for the instep.`) },
        { t: T('Ferro 1 (DL): *passa 1 m senza lavorarla, 1 dir* fino alla fine. Ferro 2 (RL): passa 1 m, rovescio fino alla fine.', 'Row 1 (RS): *sl1, k1* to end. Row 2 (WS): sl1, purl to end.') },
        { t: T(`Ripeti questi 2 ferri ${Wh / 2} volte (${Wh} ferri), finendo con un ferro di rovescio.`, `Repeat these 2 rows ${Wh / 2} times (${Wh} rows), ending with a WS row.`), n: Wh, u: W.rows },
        { t: T(`Girata del tallone. Ferro 1: passa 1 m, ${A} dir, acc, 1 dir, gira. Ferro 2: passa 1 m, 5 rov, 2 ins a rov, 1 rov, gira.`, `Turn the heel. Row 1: sl1, k${A}, ssk, k1, turn. Row 2: sl1, p5, p2tog, p1, turn.`) },
        { t: T('Ferro 3: passa 1 m, lavora fino a 1 m prima del buco, acc (unisci la maglia prima e quella dopo il buco), 1 dir, gira. Ferro 4: passa 1 m, rovescio fino a 1 m prima del buco, 2 ins a rov, 1 rov, gira.', 'Row 3: sl1, knit to 1 st before the gap, ssk (joining the sts on each side of the gap), k1, turn. Row 4: sl1, purl to 1 st before the gap, p2tog, p1, turn.') },
        { t: T(`Ripeti i ferri 3 e 4 finché hai lavorato tutte le maglie (se alla fine manca la maglia per l'ultimo "1 dir/1 rov", saltalo). Restano ${nSt(heelLeft)}.`, `Repeat rows 3 and 4 until all stitches are worked (if there is no stitch left for the final k1/p1, skip it). ${nSt(heelLeft)} remain.`) }] },
      { title: T('Tassello e piede', 'Gusset and foot'), steps: [
        { t: T(`Riprendi ${nSt(pick)} lungo il lato sinistro della paletta, lavora le ${Wh} m del collo del piede, riprendi ${pick} m lungo il lato destro. Totale: ${gus} m. Il giro inizia al centro sotto il tallone.`, `Pick up ${nSt(pick)} along the left side of the flap, knit the ${Wh} instep sts, pick up ${pick} sts along the right side. Total: ${gus} sts. The round starts at the centre of the sole.`) },
        { t: T('Giro di diminuzione: lavora fino a 3 m prima del collo del piede, 2 ins, 1 dir; collo del piede; 1 dir, acc, lavora fino alla fine (−2 m). Giro normale: tutto a diritto.', 'Decrease round: knit to 3 sts before the instep, k2tog, k1; knit the instep; k1, ssk, knit to end (2 sts decreased). Plain round: knit.') },
        { t: T(`Alterna i due giri per ${B(gusDec + ' volte')} finché tornano ${CO} m.`, `Alternate these two rounds ${B(gusDec + ' times')} until ${CO} sts remain.`), n: gusDec * 2, u: W.rnds },
        { t: T(`Lavora dritto finché il piede misura ${B(fmt(p.flen - toeCm) + ' cm')} dal retro del tallone (mancano ${fmt(toeCm)} cm alla punta).`, `Work even until the foot measures ${B(fmt(p.flen - toeCm) + ' cm')} from the back of the heel (${fmt(toeCm)} cm short of the full length).`) }] },
      { title: T('Punta', 'Toe'), steps: [
        { t: T('Sistema le maglie: metà sotto il piede, metà sopra. Giro di diminuzione: sopra: 1 dir, acc, lavora fino a 3 m dalla fine, 2 ins, 1 dir; sotto: uguale (−4 m).', 'Arrange the sts: half on the sole, half on the instep. Decrease round: instep: k1, ssk, knit to last 3, k2tog, k1; sole: the same (4 sts decreased).') },
        { t: T(`Alterna diminuzione e giro normale per ${t1} volte (restano ${CO - t1 * 4} m), poi diminuisci a ogni giro per ${t2} volte: restano ${nSt(tEnd)}.`, `Alternate decrease and plain rounds ${t1} times (${CO - t1 * 4} sts remain), then decrease every round ${t2} times: ${nSt(tEnd)} remain.`), n: toeRows, u: W.rnds },
        { t: T(`Chiudi la punta a punto maglia (Kitchener) con ${tEnd / 2} m per parte. Ripeti tutto per il secondo calzino.`, `Graft the toe with Kitchener stitch, ${tEnd / 2} sts on each needle. Repeat for the second sock.`) }] }
    ];
    const m = K.yarnM(p.foot * 0.9 * (p.leg + p.flen + 3) * G.sPC * G.rPC, g) * 2;
    const s = 230 / (p.leg + p.flen), lh = p.leg * s, fl = p.flen * s, w = 50;
    let b = `<path d="M70 20 L${70 + w} 20 L${70 + w} ${20 + lh} L${70 + fl - 12} ${20 + lh} Q${74 + fl} ${20 + lh} ${74 + fl} ${20 + lh + w / 2} Q${74 + fl} ${20 + lh + w} ${70 + fl - 12} ${20 + lh + w} L84 ${20 + lh + w} Q66 ${20 + lh + w} 70 ${20 + lh} Z" fill="${FILL}" stroke="${INK}" stroke-width="1.6"/>`;
    b += `<rect x="70" y="20" width="${w}" height="${cuff * s}" fill="${FILL2}" stroke="${INK}" stroke-width="1.4"/>`;
    b += dim(54, 20, 54, 20 + lh, cm(p.leg), 'left') + dim(70, 40 + lh + w, 74 + fl, 40 + lh + w, cm(p.flen), 'bottom');
    return {
      title: T('Calzini', 'Socks') + ' · ' + sizeName(SOCK_SIZES, p.size),
      summary: [[CO + ' ' + W.st, T('Da avviare', 'To cast on')], [Wh + ' ' + W.st, T('Tallone', 'Heel')], [cm(p.flen), T('Piede', 'Foot')], [K.ballsLabel(K.balls(m, g)), Math.ceil(m / 10) * 10 + T(' m (il paio)', ' m (pair)')]],
      materials: [T('Filato da calze (con nylon) — ', 'Sock yarn (with nylon) — ') + K.yarnLine(m, g), T(`Ferri a doppia punta o circolare lungo ${g.needle} mm`, `${g.needle} mm double-pointed needles or long circular`), T('Marcapunti, ago da lana', 'Stitch markers, tapestry needle')],
      svg: svgWrap(320, 60 + lh + w + 10, b), sections: S, warn, notes: [T('Il calzino è il 10% più stretto del piede, così non fa pieghe.', 'The sock is 10% smaller than the foot, so it doesn\'t wrinkle.')]
    };
  }
};

/* ---------- Mittens ---------- */
const MIT_SIZES = { ch: [T('Bambino', 'Child'), 14, 13], tn: [T('Ragazzo', 'Teen'), 17, 16], w: [T('Donna', 'Woman'), 19, 18], m: [T('Uomo', 'Man'), 21.5, 20] };
GARMENTS.mittens = {
  name: T('Muffole', 'Mittens'), cat: T('Accessori', 'Accessories'), cls: 'c-acc', desc: T('Con tassello per il pollice. Calde e facili.', 'With a thumb gusset. Warm and easy.'),
  params: [
    { k: 'size', type: 'size', label: T('Taglia', 'Size'), table: MIT_SIZES, keys: ['hand', 'hlen'] },
    { k: 'hand', type: 'num', label: T('Circonferenza mano', 'Hand circumference'), unit: 'cm', min: 10, max: 30, step: 0.5, group: 'm', hint: T('Sulle nocche, pollice escluso', 'Around the knuckles, thumb excluded') },
    { k: 'hlen', type: 'num', label: T('Lunghezza mano', 'Hand length'), unit: 'cm', min: 8, max: 26, step: 0.5, group: 'm', hint: T('Dal polso alla punta del medio', 'Wrist to tip of middle finger') }
  ],
  defaults: { size: 'w' },
  generate(p, g) {
    const G = K.g(g), CO = K.roundTo(p.hand * G.sPC, 4), cuff = p.hand < 16 ? 4 : 6;
    let Gs = Math.round(CO * 0.33); if (Gs % 2 === 0) Gs++; Gs = Math.max(7, Gs);
    const gusRows = (Gs - 1) / 2 * 3;
    let n = CO, t1 = 0, t2 = 0; while (n > CO / 2) { n -= 4; t1++; } while (n > 8) { n -= 4; t2++; }
    const topRows = t1 * 2 + t2, topCm = K.cmR(topRows, g);
    const handPlainCm = Math.max(1, p.hlen - topCm - K.cmR(gusRows, g) - 1), thumbSts = Gs + 1, thumbLen = p.hlen * 0.3;
    const S = [
      { title: T('Polsino', 'Cuff'), steps: [
        { t: T(`Avvia ${nSt(CO)}, distribuisci sui ferri a doppia punta e chiudi in tondo.`, `Cast on ${nSt(CO)}, divide over double-pointed needles and join in the round.`) },
        { t: T(`Coste 2/2 per ${cuff} cm (${K.rows(cuff, g)} giri), poi 1 cm a maglia rasata.`, `2x2 rib for ${cuff} cm (${K.rows(cuff, g)} rounds), then 1 cm in stockinette.`), n: K.rows(cuff + 1, g), u: W.rnds }] },
      { title: T('Tassello del pollice', 'Thumb gusset'), steps: [
        { t: T('Giro di inizio: PM, 1 aum, 1 dir, 1 aum, PM, lavora fino alla fine. Tra i due marcapunti ci sono 3 m.', 'Start round: pm, M1, k1, M1, pm, knit to end. There are 3 sts between the markers.') },
        { t: T(`Ogni 3 giri: SM, 1 aum, lavora fino al marcapunti, 1 aum, SM. Ripeti finché tra i marcapunti ci sono ${nSt(Gs)} (circa ${gusRows} giri).`, `Every 3rd round: sm, M1, knit to marker, M1, sm. Repeat until there are ${nSt(Gs)} between the markers (about ${gusRows} rounds).`), n: gusRows, u: W.rnds },
        { t: T(`Metti le ${Gs} m del tassello su un filo di scarto, avvia 1 m sopra il buco e continua in tondo: ${CO} m.`, `Place the ${Gs} gusset sts on waste yarn, cast on 1 st over the gap and continue in the round: ${CO} sts.`) }] },
      { title: T('Mano', 'Hand'), steps: [
        { t: T(`Lavora dritto per circa ${fmt(handPlainCm)} cm, finché la muffola arriva alla punta del mignolo (mancano ${fmt(topCm)} cm).`, `Work even for about ${fmt(handPlainCm)} cm, until the mitten reaches the tip of the little finger (${fmt(topCm)} cm to go).`), n: K.rows(handPlainCm, g), u: W.rnds },
        { t: T(`Calo: dividi in due metà da ${CO / 2} m. Giro di diminuzione su ogni metà: 1 dir, acc, lavora fino a 3 m dalla fine della metà, 2 ins, 1 dir (−4 m).`, `Top: divide into two halves of ${CO / 2} sts. Decrease round on each half: k1, ssk, knit to last 3 sts of the half, k2tog, k1 (4 sts decreased).`) },
        { t: T(`Alterna diminuzione e giro normale ${t1} volte, poi diminuisci a ogni giro ${t2} volte: restano 8 m. Passa il filo nelle maglie e stringi.`, `Alternate decrease and plain rounds ${t1} times, then decrease every round ${t2} times: 8 sts remain. Thread the yarn through and pull tight.`), n: topRows, u: W.rnds }] },
      { title: T('Pollice', 'Thumb'), steps: [
        { t: T(`Riprendi le ${Gs} m in attesa e 1 m dal bordo sopra il buco: ${nSt(thumbSts)}.`, `Place the ${Gs} held sts on needles and pick up 1 st over the gap: ${nSt(thumbSts)}.`) },
        { t: T(`Lavora dritto per ${fmt(thumbLen)} cm (${K.rows(thumbLen, g)} giri).`, `Work even for ${fmt(thumbLen)} cm (${K.rows(thumbLen, g)} rounds).`), n: K.rows(thumbLen, g), u: W.rnds },
        { t: T('2 ins per tutto il giro, 1 giro normale, ancora 2 ins per tutto il giro. Passa il filo nelle maglie e stringi. Ripeti tutto per la seconda muffola.', 'k2tog all around, 1 plain round, k2tog all around again. Thread the yarn through and pull tight. Repeat for the second mitten.') }] }
    ];
    const m = K.yarnM(p.hand * (p.hlen + cuff + 2) * 1.25 * G.sPC * G.rPC, g) * 2;
    const s = 200 / (p.hlen + cuff), w = p.hand / 2 * s * 1.1, hh = (p.hlen + cuff) * s, ox = 90, top = 20;
    let b = `<path d="M${ox} ${top + hh} L${ox} ${top + w * 0.6} Q${ox} ${top} ${ox + w / 2} ${top} Q${ox + w} ${top} ${ox + w} ${top + w * 0.6} L${ox + w} ${top + hh} Z" fill="${FILL}" stroke="${INK}" stroke-width="1.6"/>`;
    b += `<path d="M${ox + w} ${top + hh * 0.45} Q${ox + w + 34} ${top + hh * 0.3} ${ox + w + 28} ${top + hh * 0.5} L${ox + w} ${top + hh * 0.66}" fill="${FILL}" stroke="${INK}" stroke-width="1.6"/>`;
    b += `<rect x="${ox}" y="${top + hh - cuff * s}" width="${w}" height="${cuff * s}" fill="${FILL2}" stroke="${INK}" stroke-width="1.4"/>`;
    b += dim(ox - 16, top, ox - 16, top + hh - cuff * s, cm(p.hlen), 'left') + dim(ox, top + hh + 16, ox + w, top + hh + 16, cm(p.hand / 2) + T(' (metà)', ' (half)'), 'bottom');
    return {
      title: T('Muffole', 'Mittens') + ' · ' + sizeName(MIT_SIZES, p.size),
      summary: [[CO + ' ' + W.st, T('Da avviare', 'To cast on')], [Gs + ' ' + W.st, T('Tassello pollice', 'Thumb gusset')], [cm(p.hlen), T('Mano', 'Hand')], [K.ballsLabel(K.balls(m, g)), Math.ceil(m / 10) * 10 + T(' m (il paio)', ' m (pair)')]],
      materials: [YARN(g) + K.yarnLine(m, g), T(`Ferri a doppia punta ${g.needle} mm`, `${g.needle} mm double-pointed needles`), T('Marcapunti, filo di scarto, ago da lana', 'Stitch markers, waste yarn, tapestry needle')],
      svg: svgWrap(280, top + hh + 40, b), sections: S, warn: [], notes: []
    };
  }
};

/* ---------- Blanket ---------- */
const BLANKET_SIZES = { nb: [T('Neonato', 'Baby'), 70, 90], cr: [T('Culla', 'Crib'), 80, 100], sofa: [T('Divano', 'Throw'), 120, 150], bed: [T('Letto singolo', 'Single bed'), 150, 200] };
GARMENTS.blanket = {
  name: T('Coperta', 'Blanket'), cat: T('Casa', 'Home'), cls: 'c-must', desc: T('Dalla copertina per neonato al plaid da divano.', 'From a baby blanket to a sofa throw.'),
  params: [
    { k: 'size', type: 'size', label: T('Formato', 'Size'), table: BLANKET_SIZES, keys: ['width', 'length'] },
    { k: 'pattern', type: 'seg', label: T('Punto', 'Stitch'), options: [['garter', T('Legaccio', 'Garter')], ['seed', T('Riso', 'Seed')], ['stock', T('Rasata con bordo', 'Stockinette + border')]] },
    { k: 'width', type: 'num', label: T('Larghezza', 'Width'), unit: 'cm', min: 30, max: 250, group: 'm' },
    { k: 'length', type: 'num', label: T('Lunghezza', 'Length'), unit: 'cm', min: 30, max: 260, group: 'm' }
  ],
  defaults: { size: 'nb', pattern: 'garter' },
  generate(p, g) {
    const G = K.g(g), st = STITCHES[p.pattern], bord = p.pattern === 'stock' ? K.sts(4, g) : 0;
    const CO = p.pattern === 'stock' ? Math.round(p.width * G.sPC) : K.roundTo(p.width * G.sPC * st.fw, st.mult, st.off % st.mult);
    const R = Math.round(p.length * G.rPC * st.fr), m = K.yarnM(CO * R, g), br = Math.round(K.rows(4, g) * 1.25);
    const steps = [
      { t: T(`Avvia ${nSt(CO)} su un circolare lungo (80-120 cm), lavorando in piano avanti e indietro.`, `Cast on ${nSt(CO)} on a long circular needle (80-120 cm), working flat back and forth.`) },
      bord ? { t: T(`Bordo: lavora a legaccio per 4 cm (${br} ferri).`, `Border: work garter stitch for 4 cm (${br} rows).`), n: br, u: W.rows } : null,
      bord ? { t: T(`Corpo: ferri di diritto tutto a diritto; ferri di rovescio: ${bord} dir, rovescio fino a ${bord} m dalla fine, ${bord} dir.`, `Body: RS rows knit; WS rows: k${bord}, purl to last ${bord} sts, k${bord}.`) } : { t: T('Punto: ', 'Stitch: ') + `${st.name}. ${st.flat}` },
      { t: T(`Lavora fino a ${p.length - (bord ? 4 : 0)} cm, circa ${B(R + ' ferri')}.`, `Work until it measures ${p.length - (bord ? 4 : 0)} cm, about ${B(R + ' rows')}.`), n: R, u: W.rows },
      bord ? { t: T('Lavora 4 cm a legaccio.', 'Work 4 cm in garter stitch.') } : null,
      { t: T('Chiudi morbidamente, nascondi le code e lava la coperta stendendola in piano.', 'Bind off loosely, weave in the ends and wash the blanket, drying it flat.') }
    ].filter(Boolean);
    const Wd = 300, s = 200 / Math.max(p.width, p.length), w = p.width * s, hh = p.length * s, ox = (Wd - w) / 2;
    let b = `<rect x="${ox}" y="20" width="${w}" height="${hh}" rx="6" fill="${FILL}" stroke="${INK}" stroke-width="1.6"/>`;
    if (bord) b += `<rect x="${ox + 8}" y="28" width="${w - 16}" height="${hh - 16}" fill="none" stroke="${INK}" stroke-dasharray="4 3" opacity=".5"/>`;
    b += dim(ox, hh + 38, ox + w, hh + 38, cm(p.width), 'bottom') + dim(ox + w + 14, 20, ox + w + 14, 20 + hh, cm(p.length), 'right');
    const sz = BLANKET_SIZES[p.size];
    return {
      title: EN ? (sz ? sz[0] + ' blanket' : 'Blanket') : 'Coperta ' + (sz ? sz[0].toLowerCase() : ''),
      summary: [[CO + ' ' + W.st, T('Da avviare', 'To cast on')], [R + ' ' + W.rows, T('Circa', 'About')], [p.width + ' × ' + p.length, 'cm'], [K.ballsLabel(K.balls(m, g)), ABOUT(m)]],
      materials: [YARN(g) + K.yarnLine(m, g), T(`Circolare ${g.needle} mm da 80-120 cm`, `${g.needle} mm circular needle, 80-120 cm`), T('Ago da lana', 'Tapestry needle')],
      svg: svgWrap(Wd, hh + 60, b), sections: [{ title: T('Lavorazione', 'Instructions'), steps }], warn: [], notes: []
    };
  }
};

/* ---------- param helpers ---------- */
function garmentParams(id, base) {
  const M = GARMENTS[id], p = Object.assign({}, M.defaults, base || {});
  const sz = M.params.find(x => x.type === 'size');
  if (sz && p[sz.keys[0]] == null) applySize(M, p, p.size);
  M.params.forEach(q => { if (p[q.k] == null && q.type === 'bool') p[q.k] = false; });
  return p;
}
function applySize(M, p, size) {
  const sz = M.params.find(x => x.type === 'size'); if (!sz || !sz.table[size]) return;
  p.size = size; sz.keys.forEach((k, i) => p[k] = sz.table[size][i + 1]);
}
