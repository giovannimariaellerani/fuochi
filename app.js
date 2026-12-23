// ---------- stato ----------
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const KEY = 'fuochi.v1';
const BASE = {v:1, start:null, shift:0, light:null, days:{}, L:[], A:[], ex:{}, pref:{}, pauses:[], pause:null, tests:{}, goals:['',''], sound:true, run:null, gapAck:null, last:null};
let S = {...BASE};
try { const s = localStorage.getItem(KEY); if (s) S = {...BASE, ...JSON.parse(s)}; } catch {}
let saved = true;
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); saved = true; } catch { saved = false; } }

// ---------- date ----------
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const D = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const dn = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
const plus = (s, n) => { const d = D(s); d.setDate(d.getDate() + n); return iso(d); };
const wd = s => (D(s).getDay() + 6) % 7; // 0 = lunedì
const today = () => iso(new Date());
const fmt = (s, o) => new Intl.DateTimeFormat('it-IT', o).format(D(s));
const cap = s => s[0].toUpperCase() + s.slice(1);
const GG = ['L','M','M','G','V','S','D'];

// ---------- programma ----------
const week1 = () => wd(S.start) ? plus(S.start, 7 - wd(S.start)) : S.start;
const raw = d => Math.max(1, Math.floor((dn(d) - dn(week1())) / 7) + 1);
const week = d => Math.max(1, raw(d) - S.shift);
const phOf = w => w <= 3 ? 1 : w <= 8 ? 2 : w <= 12 ? 3 : 4;
const phase = d => S.light && d <= S.light.until && d >= S.light.from ? S.light.ph : phOf(week(d));
function plan(d) {
  const g = wd(d), w = week(d), ph = phase(d), sun = g === 6, w2 = Math.min(w, 8);
  let t = null;
  if (ph === 1) {
    if (g === 0 || g === 3) t = {k:'M', n:'Tronco', m:'5 min', c:MINI[g === 0 ? 1 : 4]};
    if (g === 1 || g === 4) t = {k:'W1', n:'Camminata', m:'15–20 min', q:20};
    if (g === 5) t = {k:'W3', n:'Bici o camminata', m:'20–30 min, facoltativa', q:25, opt:1};
  } else {
    const p2 = ph === 2, early = p2 && w2 <= 5;
    if (g === 0) t = {k:'A', n:'Sessione A', m:early ? '15 min' : '25–30 min'};
    if (g === 3) t = {k:'B', n:'Sessione B', m:early ? '15 min' : '25–30 min'};
    if (g === 1) t = {k:'W1', n:'Camminata', m:early ? '25 min' : p2 ? '30 min' : '35–40 min', q:early ? 25 : p2 ? 30 : 35};
    if (g === 4) t = early ? {k:'W1', n:'Camminata', m:'25 min', q:25} : {k:'W2', n:'Camminata a intervalli', m:p2 ? '4 cicli, 26 min' : '6 cicli, 34 min', q:p2 ? 26 : 34, cy:p2 ? 4 : 6};
    if (g === 5) t = {k:'W3', n:'Bici o camminata', m:early ? '30 min' : p2 ? '35–40 min' : '45 min', q:early ? 30 : p2 ? 35 : 45};
  }
  const r = S.days[d], strong = (t && (t.k === 'A' || t.k === 'B')) || r?.tr?.some(x => x.k === 'A' || x.k === 'B');
  const h = sun ? ['matt', 'mano'] : ['matt', 'pranzo', 'cena', 'mano', 'denti'].filter(x => !(strong && (x === 'pranzo' || x === 'cena') && !r?.done?.[x]));
  return {w, ph, t, h, sun};
}
const moment = (id, d) => { const m = MOMENTI[id]; return id === 'mano' && dn(d) % 2 ? {...m, s:m.s.map(c => c === 'H4' ? 'H5' : c)} : m; };
function bonus(d) {
  const r = S.days[d]; if (r?.bo) return r.bo;
  const g = wd(d), n = dn(d), pool = BONUS.filter(b => !b.w || g < 5).map(b => b.id);
  const a = pool[(n * 2) % pool.length], b = pool[(n * 2 + 1) % pool.length];
  return g === 2 ? ['eq:' + BONUS_EQ[Math.floor(n / 7) % BONUS_EQ.length], b] : [a, b];
}
const bInfo = id => { if (id.startsWith('eq:')) { const c = id.slice(3); return {id, t:'Quando vuoi, vicino a un appoggio', n:EX[c].n, c}; } return BONUS.find(b => b.id === id); };

// ---------- serie ----------
const rec = d => S.days[d] ??= {done:{}, tr:[]};
const count = d => Object.keys(S.days[d]?.done || {}).length;
const need = d => wd(d) === 6 ? 2 : 3;
const fire = d => { const r = S.days[d]; return !!r && (!!r.min || r.tr.length > 0 || count(d) >= need(d)); };
const paused = d => S.pauses.some(([a, b]) => d >= a && d <= b) || (!!S.pause && d >= S.pause);
function streak() {
  const o = {cur:0, best:0, tot:0, shield:true, st:{}, back:0}, t = today();
  for (let d = S.start; d <= t; d = plus(d, 1)) {
    if (fire(d)) { o.cur++; o.tot++; o.st[d] = 'f'; if (!o.shield && ++o.back >= 7) { o.shield = true; o.back = 0; } }
    else if (paused(d)) o.st[d] = 'p';
    else if (d === t) o.st[d] = '';
    else if (o.shield && o.cur) { o.shield = false; o.back = 0; o.st[d] = 's'; }
    else { o.cur = 0; o.shield = true; o.back = 0; o.st[d] = 'x'; }
    o.best = Math.max(o.best, o.cur);
  }
  return o;
}
const giorni = n => n === 1 ? '1 giorno' : n + ' giorni';

// ---------- icone ----------
const IC = {
  flame: (on = 1) => `<svg viewBox="0 0 48 60" aria-hidden="true" class="flame ${on ? 'on' : 'off'}"><path class="f1" d="M25 2c2 10 17 17 17 34 0 12-8 21-18 21S6 48 6 37c0-8 4-13 8-18 1 5 3 7 5 8 0-10 1-18 6-25z"/><path class="f2" d="M25 30c1 5 8 8 8 16 0 6-4 10-9 10s-9-4-9-9c0-4 2-7 4-9 1 2 2 3 3 3 0-4 1-8 3-11z"/></svg>`,
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7.5 3v5.5c0 4.6-3 8-7.5 9.5-4.500-1.500-7.500-4.900-7.500-9.500V6z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg>',
  gear: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.200"/><circle cx="9" cy="17" r="2.200"/></svg>',
  x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  day: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/></svg>',
  lib: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="2.200"/><path d="M12 8v7M5 11h14M12 15l-4 6M12 15l4 6"/></svg>',
  prog: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v15H4zM4 10h16M8 3v4M16 3v4"/></svg>'
};
const gear = e => e.g === 'L' ? 'Elastico lungo' : e.g === 'A' ? 'Elastico ad anello' : e.g || 'Corpo libero';
const lato = e => e.d === 'man' ? 'per mano' : e.d === 'mob' ? 'per gamba' : 'per lato';
const qty = (e, q = e.q) => e.u === 'r' ? (e.c === 'H3' || e.c === 'E5' ? `${q} giri` : e.c === 'E3' ? '2 volte per 5 metri' : `${q} ripetizioni`) + (e.l ? ' ' + lato(e) : '')
  : e.u === 's' ? (q >= 120 ? q / 60 + ' minuti' : q + ' secondi') + (e.l ? ' ' + lato(e) : '') : e.u === 'p' ? `${q} piani` : `${q} minuti`;
const bands = e => { const o = e.g === 'L' ? S.L : S.A; return o.length ? o : Object.keys(COLORI); };
const bandOf = c => S.ex[c]?.b;
const bandCss = c => { const b = bandOf(c); return b ? `--band:${b === 'nero' ? 'var(--nero)' : COLORI[b]}` : ''; };
const sw = b => `<i class="sw" style="background:${b === 'nero' ? 'var(--nero)' : COLORI[b]}"></i>`;

// ---------- viste ----------
let tab = 'oggi', sel = today(), lib = {d:'', g:''}, anim = [];
const app = $('#app');
function animate(root) { root.querySelectorAll('[data-fig]').forEach(el => FIG.play(el, el.dataset.fig)); }
function render() {
  document.body.classList.toggle('intro', !S.start);
  $('nav').hidden = !S.start;
  if (!S.start) { app.innerHTML = vIntro(); return; }
  app.innerHTML = tab === 'oggi' ? vOggi() : tab === 'libreria' ? vLib() : vProg();
  document.querySelectorAll('nav button').forEach(b => b.setAttribute('aria-current', b.dataset.tab === tab ? 'page' : 'false'));
  animate(app);
}
const standalone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const isIos = /iPhone|iPad/.test(navigator.userAgent), hosted = !!window.claude;
let intro = {L:[], A:[]};
const picker = (k, arr) => `<div class="pick" role="group">${Object.keys(COLORI).map(c => { const i = arr.indexOf(c); return `<button data-pick="${k}:${c}" aria-pressed="${i >= 0}">${sw(c)}<span>${cap(c)}</span><b>${i >= 0 ? i + 1 : ''}</b></button>`; }).join('')}</div>`;
function vIntro() {
  return `<header class="field first"><div class="in"><div class="bigflame">${IC.flame()}</div><h1>Fuochi</h1><p>Dodici settimane di allenamento a casa. Un fuoco per ogni giorno fatto.</p></div></header>
  <main class="in">
  ${isIos && !standalone && !hosted ? `<section class="note"><h2>Prima installa l'app</h2><p>In Safari tocca Condividi, poi "Aggiungi alla schermata Home", e continua da lì. I dati inseriti qui in Safari non passano all'app installata.</p></section>` : ''}
  <section><h2>I tuoi elastici lunghi</h2><p>Toccali dal più morbido al più duro. Puoi farlo anche dopo, dalle impostazioni.</p>${picker('L', intro.L)}</section>
  <section><h2>I tuoi elastici ad anello</h2><p>Tocca solo quelli che hai, sempre dal più morbido.</p>${picker('A', intro.A)}</section>
  <section><h2>Come funziona</h2><ul class="plain"><li><b>Il fuoco si accende</b> con 3 voci segnate, un allenamento, oppure la versione da 5 minuti. La domenica ne bastano 2.</li><li><b>Uno scudo</b> copre un giorno saltato. Torna dopo 7 fuochi.</li><li><b>Tutore</b> in tutti gli esercizi in piedi, in camminata e in bici, con un appoggio a portata di mano.</li><li><b>Fastidio sì, dolore no.</b> Se debolezza o dolore durano più di 24–48 ore, la volta dopo un terzo in meno.</li></ul></section>
  ${wd(today()) ? '<p class="dim">La settimana 1 conta da lunedì: i giorni prima sono in più.</p>' : ''}<button class="cta wide" data-do="start">Inizia oggi</button></main>`;
}
function dayMark(d, st) {
  const f = d > today() ? '' : st[d];
  return f === 'f' ? IC.flame() : f === 's' ? `<span class="mk">${IC.shield}</span>` : f === 'p' ? `<span class="mk">${IC.pause}</span>` : IC.flame(0);
}
const LBL = {f:'fuoco acceso', s:'coperto dallo scudo', p:'in pausa', x:'saltato', '':'da fare'};
function vOggi() {
  const t = today(); if (sel > t) sel = t;
  const o = streak(), p = plan(sel), r = S.days[sel], on = fire(sel), left = need(sel) - count(sel), mon = plus(sel, -wd(sel));
  const msg = on ? (sel === t ? 'Il fuoco di oggi è acceso.' : 'Fuoco acceso.') : paused(sel) ? 'In pausa: la serie resta ferma.' : sel !== t && o.st[sel] === 's' ? 'Giorno coperto dallo scudo.'
    : `${left === 1 ? 'Manca 1 voce' : `Mancano ${left} voci`} o un allenamento per accendere il fuoco.`;
  let h = `<header class="field"><div class="in"><div class="top"><p>${p.ph === 4 ? 'Mantenimento' : `Settimana ${p.w} di 12`} · ${FASI[p.ph].n}</p><button class="ib" data-do="settings" aria-label="Impostazioni">${IC.gear}</button></div>
  <div class="hero"><div><h1>${sel === t ? 'Oggi' : cap(fmt(sel, {weekday:'long', day:'numeric'}))}</h1><p class="num"><b>${o.cur}</b> ${o.cur === 1 ? 'giorno' : 'giorni'} di fila</p><p>${msg}</p></div><div class="bigflame ${on ? 'lit' : ''}">${IC.flame(on)}</div></div>
  <div class="week">${GG.map((g, i) => { const d = plus(mon, i), off = d > t || d < S.start; return `<button data-sel="${d}" ${off ? 'disabled' : ''} aria-current="${d === sel ? 'date' : 'false'}" aria-label="${fmt(d, {weekday:'long', day:'numeric', month:'long'})}, ${off ? '' : LBL[o.st[d] ?? '']}"><span>${g}</span>${dayMark(d, o.st)}<span>${D(d).getDate()}</span></button>`; }).join('')}</div>
  <p class="sh">${IC.shield}${o.shield ? 'Scudo pronto: copre un giorno saltato' : `Scudo usato: torna tra ${7 - o.back} ${7 - o.back === 1 ? 'fuoco' : 'fuochi'}`}</p></div></header><main class="in">`;
  if (!saved) h += `<section class="note"><p>Il browser non permette di salvare: i dati andranno persi alla chiusura.</p></section>`;
  if (S.run) h += `<section class="note"><h2>${esc(S.run.t)} in corso</h2><p>Riprendi da dove eri rimasto.</p><div class="btns"><button class="cta" data-do="resume">Riprendi</button><button class="alt" data-do="drop">Annulla</button></div></section>`;
  if (S.pause) h += `<section class="note"><h2>Sei in pausa dal ${fmt(S.pause, {day:'numeric', month:'long'})}</h2><button class="cta" data-do="unpause">Riprendi il programma</button></section>`;
  else { const g = gap(); if (g) h += `<section class="note"><h2>${g.n} giorni di stop</h2>${g.n > 14 ? '<p>Dopo più di due settimane, senti chi ti segue prima di ripartire.</p>' : ''}<p>Eri alla settimana ${g.w}.</p><div class="btns"><button class="cta" data-do="gapback">${phOf(g.w) > 1 ? `Una settimana di ${FASI[phOf(g.w) - 1].n}, poi riprendo` : `Riprendo dalla settimana ${g.w}`}</button><button class="alt" data-do="gapgo">Continuo dalla settimana ${week(t)}</button></div></section>`; }
  // allenamento
  const T = p.t, trs = r?.tr || [], did = T && trs.find(x => x.k === T.k || (T.k === 'W3' && x.k === 'W1'));
  if (T) {
    const c = T.k === 'A' || T.k === 'B' ? pick(T.k, 0) : T.c ? T.c[0] : T.k;
    h += `<section class="train ${did ? 'done' : ''}"><div class="stage" data-fig="${c}"></div><div class="tx"><h2>${T.n}</h2><p>${did ? `Fatto${did.min ? ` in ${did.min} minuti` : ''}` : T.m}</p>${!did && (T.k === 'A' || T.k === 'B') ? `<p class="dim">${SESSIONI[T.k].filter(s => !s[2] || p.ph >= s[2]).length} esercizi, uno per distretto</p>` : ''}
    ${did ? `<span class="ok">${IC.check}Segnato</span>` : `<div class="btns"><button class="cta" data-train="${T.k}">${T.k[0] === 'W' && T.k !== 'W2' ? 'Segna' : 'Inizia'}</button>${T.k === 'W3' ? '<button class="alt" data-train="W1">Camminata</button>' : ''}${T.k === 'W2' ? '<button class="alt" data-log="W2">Già fatta</button>' : ''}</div>`}</div></section>`;
  }
  for (const x of trs) if (x !== did) h += `<p class="extra">${IC.check}${NOMI[x.k]}${x.min ? `, ${x.min} minuti` : ''}</p>`;
  if (r?.min) h += `<p class="extra">${IC.check}Versione da 5 minuti</p>`;
  h += `<section><h2>Nella giornata</h2><ul class="rows">${p.h.map(id => { const m = moment(id, sel); return row(id, m.t, m.n, m.d, r?.done?.[id]); }).join('')}</ul></section>`;
  const tw = S.start && [0, 4, 8, 12].find(x => (x === 0 ? p.w === 1 : p.w === x) && !TEST.some(q => S.tests[q.id]?.[x]));
  if (sel === t && tw !== undefined && tw !== false && !S.run) h += `<section class="note slim"><p><b>${tw ? `Test della settimana ${tw}` : 'Test iniziali'}.</b> Circa 10 minuti, anche in giorni diversi.</p><button class="alt" data-do="tests">Apri i test</button></section>`;
  h += `<section><h2>Due bonus</h2><ul class="rows">${bonus(sel).map((id, i) => { const b = bInfo(id); return row('b:' + id, b.t, b.n, '', r?.done?.['b:' + id], i); }).join('')}</ul></section>`;
  const xs = Object.keys(r?.done || {}).filter(k => k.startsWith('x:'));
  if (xs.length) h += `<section><h2>Dalla libreria</h2><ul class="rows">${xs.map(k => row(k, DISTRETTI[EX[k.slice(2)].d], EX[k.slice(2)].n, '', 1)).join('')}</ul></section>`;
  h += `<div class="btns end">${r?.min ? '' : '<button class="alt" data-do="min">Giornata no: 5 minuti</button>'}<button class="alt" data-do="other">Altro allenamento</button></div>`;
  return h + '</main>';
}
const NOMI = {A:'Sessione A', B:'Sessione B', M:'Tronco', W1:'Camminata', W2:'Camminata a intervalli', W3:'Bici'};
const row = (id, t, n, d, on, i) => `<li class="${on ? 'done' : ''}"><button class="tick" data-tick="${id}" aria-pressed="${!!on}" aria-label="Segna: ${esc(n)}">${IC.check}</button><button class="rb" data-open="${id}"><small>${t}</small><b>${n}</b>${d ? `<span>${d}</span>` : ''}</button>${i !== undefined && !on ? `<button class="sm" data-swapb="${i}">Cambia</button>` : ''}</li>`;
function gap() {
  const t = today(); let l = null;
  for (let d = plus(t, -1); d >= S.start; d = plus(d, -1)) if (fire(d)) { l = d; break; }
  if (fire(t)) return null; const from = l || plus(S.start, -1), n = dn(t) - dn(from) - 1;
  return n >= 7 && S.gapAck !== from ? {n, from, w:l ? week(l) : 1} : null;
}
const setWeek = w => { S.shift = raw(today()) - w; };

// libreria
function vLib() {
  const list = E.filter(e => (!lib.d || e.d === lib.d) && (!lib.g || (lib.g === 'C' ? e.g !== 'L' && e.g !== 'A' : e.g === lib.g)));
  const by = {}; list.forEach(e => (by[e.d] ??= []).push(e));
  return `<header class="field low"><div class="in"><h1>Libreria</h1><p>${E.length} esercizi. Tocca un esercizio per vederlo in movimento.</p></div></header><main class="in">
  <div class="scroll chips" role="group" aria-label="Distretto"><button data-d="" aria-pressed="${!lib.d}">Tutti</button>${Object.entries(DISTRETTI).map(([k, n]) => `<button data-d="${k}" aria-pressed="${lib.d === k}">${n}</button>`).join('')}</div>
  <div class="seg four" role="group" aria-label="Attrezzo">${[['', 'Tutti'], ['C', 'Senza elastico'], ['L', 'Lungo'], ['A', 'Ad anello']].map(([k, n]) => `<button data-g="${k}" aria-pressed="${lib.g === k}">${n}</button>`).join('')}</div>
  ${Object.keys(DISTRETTI).filter(k => by[k]).map(k => `<section><h2>${DISTRETTI[k]}</h2><ul class="lib">${by[k].map(e => `<li><button data-ex="${e.c}"><span class="th" style="${bandCss(e.c)}">${FIG.still(e.c)}</span><span><b>${e.n}</b><small>${gear(e)}</small></span></button></li>`).join('')}</ul></section>`).join('') || '<p class="dim">Nessun esercizio con questi filtri.</p>'}</main>`;
}

// progressi
function tally(from, to) {
  const n = {}, add = c => { const d = EX[c]?.d || c; n[d] = (n[d] || 0) + 1; };
  for (let d = from; d <= to; d = plus(d, 1)) {
    const r = S.days[d]; if (!r) continue;
    for (const k in r.done) { if (k.startsWith('x:')) add(k.slice(2)); else if (k.startsWith('b:')) { const b = bInfo(k.slice(2)); if (b) add(b.c || b.d); } else moment(k, d).s.forEach(add); }
    r.tr.forEach(x => (x.c || []).forEach(add)); if (r.min) ['Q1', 'M1', 'E1'].forEach(add);
  }
  return n;
}
function vProg() {
  const o = streak(), t = today(), mon = plus(t, -wd(t)), n = tally(mon, t), miss = Object.keys(DISTRETTI).filter(k => !n[k]);
  let cal = ''; for (let i = 0; i < 42; i++) { const d = plus(mon, i - 35), out = d < S.start || d > t; cal += `<div class="${out ? 'out' : ''}" title="${fmt(d, {day:'numeric', month:'long'})}">${out ? '' : dayMark(d, o.st)}<small>${D(d).getDate()}</small></div>`; }
  return `<header class="field low"><div class="in"><h1>Progressi</h1><dl class="nums"><div><dt>Serie attuale</dt><dd>${o.cur}</dd></div><div><dt>Serie più lunga</dt><dd>${o.best}</dd></div><div><dt>Fuochi in tutto</dt><dd>${o.tot}</dd></div></dl></div></header><main class="in">
  <section><h2>Ultime sei settimane</h2><div class="cal">${GG.map(g => `<b>${g}</b>`).join('')}${cal}</div></section>
  <section><h2>Distretti di questa settimana</h2>${Object.keys(n).length ? `<ul class="dis">${Object.keys(DISTRETTI).filter(k => n[k]).sort((a, b) => n[b] - n[a]).map(k => `<li><span>${DISTRETTI[k]}</span><b>${n[k]}</b></li>`).join('')}</ul>${miss.length ? `<p class="dim">Non ancora allenati: ${miss.map(k => DISTRETTI[k].toLowerCase()).join(', ')}.</p>` : ''}` : '<p class="dim">Qui trovi quanti esercizi hai fatto per distretto, dal lunedì.</p>'}</section>
  <section id="test"><h2>Test</h2><p>Sempre nelle stesse condizioni: stessa sedia, stesso percorso, con il tutore.</p>${TEST.map(q => `<div class="test"><h3>${q.n}</h3><p>${q.h}</p><div>${[0, 4, 8, 12].map(w => `<label>${w ? 'Sett. ' + w : 'Inizio'}<input id="t-${q.id}-${w}" data-test="${q.id}:${w}" inputmode="decimal" autocomplete="off" value="${esc(S.tests[q.id]?.[w])}" placeholder="–"></label>`).join('')}</div></div>`).join('')}</section>
  <section><h2>Due obiettivi</h2><p>Cose concrete che vuoi riuscire a fare tra 12 settimane.</p>${[0, 1].map(i => `<label class="goal">Obiettivo ${i + 1}<input id="g-${i}" data-goal="${i}" autocomplete="off" value="${esc(S.goals[i])}"></label>`).join('')}</section>
  <section><h2>Riepilogo da inviare</h2><div class="seg" role="group"><button data-rw="0" aria-pressed="${!rw}">Questa settimana</button><button data-rw="1" aria-pressed="${!!rw}">Settimana scorsa</button></div><pre id="sum">${esc(summary(rw))}</pre><div class="btns"><button class="cta" data-do="share">${navigator.share && !hosted ? 'Invia' : 'Copia'}</button></div></section></main>`;
}
let rw = 0;
function summary(back) {
  const t = today(), mon = plus(plus(t, -wd(t)), -7 * back), end = back ? plus(mon, 6) : t, o = streak(); let f = 0, trs = [], tot = 0;
  for (let d = mon; d <= end; d = plus(d, 1)) { if (d < S.start) continue; tot++; if (fire(d)) f++; (S.days[d]?.tr || []).forEach(x => trs.push([d, x])); }
  const n = tally(mon, end), L = [`Settimana ${week(end < S.start ? S.start : end)}, ${fmt(mon, {day:'numeric', month:'short'})} – ${fmt(plus(mon, 6), {day:'numeric', month:'short'})}`, `Giorni fatti: ${f} su ${tot}`, `Serie attuale: ${giorni(o.cur)}`];
  L.push('', 'Allenamenti:'); if (!trs.length) L.push('nessuno');
  trs.forEach(([d, x]) => L.push(`${fmt(d, {weekday:'short'})}: ${NOMI[x.k]}${x.min ? `, ${x.min} min` : ''}${x.fat ? `, fatica ${x.fat}` : ''}${x.dol ? `, dolore ${x.dol}` : ''}${x.red ? ', ridotto di un terzo' : ''}`));
  const k = Object.keys(DISTRETTI).filter(k => n[k]); L.push('', 'Esercizi per distretto:', k.length ? k.map(x => `${DISTRETTI[x]} ${n[x]}`).join(', ') : 'nessuno');
  const te = TEST.map(q => { const v = [0, 4, 8, 12].filter(w => S.tests[q.id]?.[w]).map(w => `${w ? 'sett. ' + w : 'inizio'} ${S.tests[q.id][w]}`); return v.length ? `${q.n}: ${v.join(', ')}` : ''; }).filter(Boolean);
  if (te.length) L.push('', 'Test:', ...te);
  return L.join('\n');
}

// ---------- finestre ----------
const dlg = $('#dlg');
function sheet(html) { dlg.innerHTML = `<button class="ib close" data-close aria-label="Chiudi">${IC.x}</button>${html}`; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; animate(dlg); }
const exBlock = (e, q) => `<div class="stage" data-fig="${e.c}" style="${bandCss(e.c)}"></div><h2>${e.n}</h2><p class="q">${qty(e, q)}<span>${gear(e)}</span></p><p>${e.h}</p><dl class="care"><dt>Da evitare</dt><dd>${e.x}</dd><dt>Quando vuoi aumentare</dt><dd>${e.p}</dd></dl>`;
function openEx(c) {
  const e = EX[c], on = S.days[sel]?.done?.['x:' + c];
  sheet(`${exBlock(e)}${e.g === 'L' || e.g === 'A' ? bandRow(c) : ''}<div class="btns">${e.u === 's' || e.u === 'r' ? `<button class="cta" data-run="x:${c}">Avvia</button>` : ''}<button class="alt" data-tick="x:${c}" aria-pressed="${!!on}">${on ? 'Togli da oggi' : sel === today() ? 'Segna fatto oggi' : 'Segna fatto'}</button></div>`);
}
const bandRow = c => `<div class="bands"><p>Elastico</p><div>${bands(EX[c]).map(b => `<button data-band="${c}:${b}" aria-pressed="${bandOf(c) === b}">${sw(b)}${cap(b)}</button>`).join('')}</div></div>`;
function openRow(id) {
  if (id.startsWith('x:')) return openEx(id.slice(2));
  const on = S.days[sel]?.done?.[id], mark = `<button class="${on ? 'alt' : 'cta'}" data-tick="${id}">${on ? 'Togli il segno' : 'Segna fatto'}</button>`;
  if (id.startsWith('b:')) {
    const b = bInfo(id.slice(2)), e = b.c && EX[b.c];
    return sheet(`${e ? `<p class="when">${b.t}</p>${exBlock(e, b.q)}` : `<p class="when">${b.t}</p><h2>${b.n}</h2><p>${b.h}</p>`}<div class="btns">${mark}</div>`);
  }
  const m = moment(id, sel);
  sheet(`<p class="when">${m.t}</p><h2>${m.n}</h2><ul class="lib in-sheet">${m.s.map(c => `<li><button data-ex="${c}"><span class="th">${FIG.still(c)}</span><span><b>${EX[c].n}</b><small>${qty(EX[c])}</small></span></button></li>`).join('')}</ul><div class="btns"><button class="cta" data-run="${id}">Avvia guidato</button>${mark.replace('cta', 'alt')}</div>`);
}
function openLog(k, q) {
  const e = EX[k];
  sheet(`${exBlock(e, q).replace(/<p class="q">.*?<\/p>/, '')}<form id="log" data-k="${k}"><div class="step"><button type="button" data-inc="-5" aria-label="Meno 5 minuti">−5</button><output id="mins">${q}</output><span>minuti</span><button type="button" data-inc="5" aria-label="Più 5 minuti">+5</button></div>${rate()}<button class="cta wide">Segna</button></form>`);
}
const rate = () => ['fat:Fatica:poca,giusta,molta', 'dol:Dolore:nessuno,lieve,forte'].map(x => { const [k, n, v] = x.split(':'); return `<fieldset><legend>${n}</legend>${v.split(',').map((o, i) => `<label><input type="radio" name="${k}" value="${o}" ${(k === 'fat' ? i === 1 : i === 0) ? 'checked' : ''}><span>${cap(o)}</span></label>`).join('')}</fieldset>`; }).join('');
function openOther() {
  const y = S.days[plus(sel, -1)]?.tr?.some(x => x.k === 'A' || x.k === 'B');
  sheet(`<h2>Altro allenamento</h2>${y ? '<p>Ieri hai fatto una sessione di forza: oggi meglio cammino, bici o tronco.</p>' : '<p>Tra le sessioni A e B tieni almeno un giorno.</p>'}<ul class="menu">${[['A', '7–8 esercizi, 15 o 30 minuti'], ['B', '7–8 esercizi, 15 o 30 minuti'], ['M', '5 minuti'], ['W1', 'Segna i minuti'], ['W2', 'Con timer'], ['W3', 'Segna i minuti']].map(([k, d]) => `<li><button data-train="${k}"><b>${NOMI[k]}</b><small>${d}</small></button></li>`).join('')}</ul>`);
}
let bk = '';
function openSettings() {
  sheet(`<h2>Impostazioni</h2>
  <section><h3>Elastici lunghi, dal più morbido</h3>${picker('SL', S.L)}</section><section><h3>Elastici ad anello, dal più morbido</h3>${picker('SA', S.A)}</section>
  <section><h3>Settimana del programma</h3><div class="step"><button data-w="-1" aria-label="Settimana prima">−</button><output>${week(today())}</output><span>${FASI[phase(today())].n}</span><button data-w="1" aria-label="Settimana dopo">+</button></div></section>
  <section><h3>Pausa</h3><p>La serie resta ferma e non si perde nulla.</p><button class="alt" data-do="${S.pause ? 'unpause' : 'pause'}">${S.pause ? 'Riprendi' : 'Metti in pausa'}</button></section>
  <section><h3>Suono del timer</h3><button class="alt" data-do="sound" aria-pressed="${S.sound}">${S.sound ? 'Attivo' : 'Spento'}</button></section>
  <section><h3>Copia di sicurezza</h3><p>I dati stanno solo su questo telefono. Copia il testo e conservalo nelle note; per ripristinare, incollalo qui.</p><textarea id="bk" rows="3" aria-label="Testo della copia di sicurezza" placeholder="Incolla qui una copia"></textarea><div class="btns"><button class="alt" data-do="backup">Copia i dati</button><button class="alt" data-do="restore">Ripristina</button></div><p id="bkmsg" class="dim" role="status">${bk}</p></section>
  <section><h3>Ricomincia</h3><button class="alt danger" data-do="reset">Cancella tutto</button></section>`); bk = '';
}

// ---------- sessione guidata ----------
const pl = $('#player'); let tick = 0, ac = null, lock = null;
const blk = () => Math.max(0, Math.floor((week(today()) - 4) / 4));
function pick(k, i) { const s = SESSIONI[k][i], key = k + i + 'b' + blk(); return S.pref[key] || s[1][blk() % s[1].length]; }
function steps(list, sets, f, rest) {
  const out = [];
  list.forEach(({c, s}, x) => { const e = EX[c]; for (let n = 1; n <= sets; n++) {
    const q = Math.max(1, Math.round((e.u === 's' ? e.q : e.q) * f)), base = {c, s, x, n, of:sets, q, u:e.u}, last = n === sets;
    if (e.u === 's' && e.l) { const [a, b] = e.d === 'man' ? ['Mano destra', 'Mano sinistra'] : ['Gamba destra', 'Gamba sinistra']; const z = e.d === 'tro' ? ['Lato destro', 'Lato sinistro'] : [a, b];
      out.push({...base, side:z[0], r:6}, {...base, side:z[1], r:rest || 8, last}); }
    else out.push({...base, r:rest || (e.u === 's' ? 8 : 0), last});
  } });
  return out;
}
function startRun(k) {
  const r = {k, d:sel, i:0, m:'work', end:null, t0:Date.now(), t:'', st:[], fb:null}; let L;
  if (k === 'A' || k === 'B') { r.t = NOMI[k]; r.m = 'pre'; const w2 = Math.min(week(today()), 8); r.sets = phase(today()) === 2 && w2 <= 5 ? 1 : 2; }
  else if (k === 'M') { r.t = 'Tronco'; L = MINI[wd(sel) < 3 ? 1 : 4]; }
  else if (k === 'W2') { r.t = NOMI.W2; const cy = plan(sel).t?.cy || 4, a = (l, q) => ({c:'W2', lab:l, q, u:'s', r:0, n:1, of:1, x:0, auto:1}); r.st = [a('Passo normale', 300)]; for (let i = 1; i <= cy; i++) r.st.push(a(`Passo svelto, ciclo ${i} di ${cy}`, 120), a(`Passo normale, ciclo ${i} di ${cy}`, 120)); r.st.push(a('Passo normale', 300)); }
  else if (k === 'min') { r.t = 'Versione da 5 minuti'; L = ['Q1', 'M1', 'E1']; }
  else if (k.startsWith('x:')) { r.t = EX[k.slice(2)].n; L = [k.slice(2)]; }
  else { r.t = MOMENTI[k].n; L = moment(k, sel).s; }
  if (L) r.st = steps(L.map(c => ({c})), 1, 1, 0);
  S.run = r; save(); if (dlg.open) dlg.close(); openPlayer();
}
function openPlayer() { if (!pl.open) pl.showModal(); drawPlayer(); clearInterval(tick); tick = setInterval(clock, 250); try { navigator.wakeLock?.request('screen').then(l => lock = l).catch(() => {}); } catch {} }
function closePlayer() { clearInterval(tick); if (pl.open) pl.close(); lock?.release?.().catch(() => {}); lock = null; render(); }
function audio() { if (S.sound && !ac) try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch {} ac?.resume?.(); }
function beep(f = 660, l = .18) { if (!S.sound || !ac) return; try { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.25, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + l); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + l); } catch {} }
const mmss = s => s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : String(s);
function clock() {
  const r = S.run; if (!r || !r.end) return;
  const s = Math.ceil((r.end - Date.now()) / 1000), el = $('#clock');
  if (s <= 0) { beep(r.m === 'rest' ? 880 : 520, .35); r.m === 'rest' ? go(1) : next(); return; }
  if (el && el.textContent !== mmss(s)) { el.textContent = mmss(s); if (s <= 3) beep(660, .09); const b = $('#bar'); if (b) b.style.width = 100 * (1 - s / r.len) + '%'; }
}
function run(sec) { const r = S.run; r.len = sec; r.end = Date.now() + sec * 1000; }
function next() { // fine di un passo
  const r = S.run, s = r.st[r.i]; r.end = null; r.rem = null;
  if (s.last && (r.k === 'A' || r.k === 'B')) r.fb = s.c;
  if (r.i >= r.st.length - 1) { r.m = 'end'; if (!['A', 'B', 'W2'].includes(r.k)) return finish(); }
  else if (s.r) { r.m = 'rest'; run(s.r); } else return go(0);
  save(); drawPlayer();
}
function go(fromRest) { const r = S.run, p = r.st[r.i]; r.i++; r.m = 'work'; r.end = null; r.fb = null; const s = r.st[r.i]; if (s.u === 's' && (s.auto || (fromRest && p.r < 60 && p.u === 's'))) run(s.q); save(); drawPlayer(); }
function finish(fat, dol) {
  const r = S.run, x = rec(r.d), was = fire(r.d), min = Math.max(1, Math.round((Date.now() - r.t0) / 60000));
  if (r.k === 'min') x.min = 1;
  else if (['A', 'B', 'M', 'W2'].includes(r.k)) x.tr.push({k:r.k, c:[...new Set(r.st.map(s => s.c))], min:r.k === 'W2' ? Math.round(r.st.reduce((a, s) => a + s.q, 0) / 60) : r.k === 'M' ? 5 : Math.min(min, 90), fat, dol, red:r.red || undefined});
  else x.done[r.k] = 1;
  S.run = null; save(); const o = streak(), now = fire(r.d);
  pl.innerHTML = `<div class="endscr"><div class="bigflame ${now && !was ? 'lit' : ''}">${IC.flame(now)}</div><h2>${now && !was ? 'Fuoco acceso' : 'Fatto'}</h2><p>${now ? `${giorni(o.cur)} di fila.` : `${need(r.d) - count(r.d) === 1 ? 'Manca 1 voce' : `Mancano ${need(r.d) - count(r.d)} voci`} per accendere il fuoco.`}</p><button class="cta wide" data-p="close">Chiudi</button></div>`;
}
function hint(c) {
  const x = S.ex[c], e = EX[c]; if (!x) return ''; const o = bands(e), i = o.indexOf(x.b), el = (e.g === 'L' || e.g === 'A') && i >= 0;
  if (x.e >= 2) return el && o[i + 1] ? `<div class="hint"><p>Per due volte potevi fare di più.</p><button data-band="${c}:${o[i + 1]}">Passa al ${o[i + 1]}</button></div>` : `<div class="hint"><p>Per due volte potevi fare di più. ${e.p}</p></div>`;
  if (x.e < 0) return el && o[i - 1] ? `<div class="hint"><p>L'ultima volta era troppo.</p><button data-band="${c}:${o[i - 1]}">Torna al ${o[i - 1]}</button></div>` : `<div class="hint"><p>L'ultima volta era troppo: fai qualche ripetizione in meno.</p></div>`;
  return '';
}
const fbRow = c => `<div class="fb"><p>${EX[c].n}: com'è andato?</p><div>${[['2', 'Potevo di più'], ['1', 'Giusto'], ['0', 'Troppo']].map(([v, n]) => `<button data-fb="${c}:${v}" aria-pressed="${S.run?.fv?.[c] === v}">${n}</button>`).join('')}</div></div>`;
function drawPlayer() {
  const r = S.run; if (!r) return;
  const head = `<div class="ph"><button class="ib" data-p="hide" aria-label="Chiudi e riprendi dopo">${IC.x}</button><p>${esc(r.t)}</p><span>${r.st.length && r.m !== 'end' ? `${r.st[r.i].x + 1}/${r.st[r.st.length - 1].x + 1}` : ''}</span></div>`;
  if (r.m === 'pre') {
    pl.innerHTML = `${head}<div class="pre"><section><h2>Dopo l'ultima volta, debolezza o dolore sono durati più di 24–48 ore?</h2><div class="seg" role="group"><button data-red="0" aria-pressed="${r.red === 0}">No</button><button data-red="1" aria-pressed="${r.red === 1}">Sì</button></div>${r.red ? '<p>Oggi facciamo un terzo in meno.</p>' : ''}</section>
    <section><h2>Quanto tempo hai?</h2><ul class="menu">${[['5', '5 minuti', 'Alzate, polpaccio, equilibrio'], ['1', '15 minuti', '1 serie per esercizio'], ['2', '30 minuti', '2 serie per esercizio']].map(([v, n, d]) => `<li><button data-len="${v}" ${r.red === undefined ? 'disabled' : ''}><b>${n}${String(r.sets) === v ? ' <em>previsti oggi</em>' : ''}</b><small>${d}</small></button></li>`).join('')}</ul>${r.red === undefined ? '<p class="dim">Rispondi prima alla domanda sopra.</p>' : ''}</section></div>`; return;
  }
  if (r.m === 'end') { pl.innerHTML = `${head}<div class="pre">${r.fb ? fbRow(r.fb) : ''}<form id="endf">${rate()}<button class="cta wide">Salva</button></form></div>`; return; }
  const s = r.st[r.i];
  if (r.m === 'rest') {
    const n = r.st[r.i + 1], ne = EX[n.c], side = s.r === 6;
    pl.innerHTML = `${head}<div class="rest"><p class="lab">${side ? 'Cambia lato' : 'Recupero'}</p><p class="clock" id="clock">${mmss(Math.max(0, Math.ceil((r.end - Date.now()) / 1000)))}</p><div class="barw"><i id="bar"></i></div>${r.fb ? fbRow(r.fb) : ''}<div class="nextx"><div class="stage" data-fig="${n.c}" style="${bandCss(n.c)}"></div><p>Poi: <b>${ne.n}</b>${n.side ? `, ${n.side.toLowerCase()}` : ''}</p></div></div><div class="foot"><button class="cta wide" data-p="skiprest">Continua</button></div>`;
  } else {
    const e = EX[s.c], timed = s.u === 's', sess = r.k === 'A' || r.k === 'B';
    pl.innerHTML = `${head}<div class="work"><div class="stage" data-fig="${s.c}" style="${bandCss(s.c)}"></div><h2>${s.lab || e.n}</h2>${s.of > 1 ? `<p class="lab">Serie ${s.n} di ${s.of}</p>` : ''}
    ${timed ? `<p class="clock" id="clock">${mmss(r.end ? Math.max(0, Math.ceil((r.end - Date.now()) / 1000)) : r.rem ?? s.q)}</p><p class="lab">${s.side || (s.lab ? '' : 'secondi')}</p><div class="barw"><i id="bar"></i></div>` : `<p class="clock">${s.q}</p><p class="lab">${qty(e, s.q).replace(/^\d+ /, '')}</p>`}
    ${sess ? hint(s.c) : ''}${e.g === 'L' || e.g === 'A' ? bandRow(s.c) : ''}${s.lab ? '' : `<p class="how">${e.h}</p><p class="how"><b>Da evitare:</b> ${e.x}</p>`}
    <div class="btns">${sess ? '<button class="alt" data-p="swap">Cambia esercizio</button>' : ''}<button class="alt" data-p="skip">Salta</button></div></div>
    <div class="foot">${timed ? `<button class="cta wide" data-p="${r.end ? 'hold' : 'go'}">${r.end ? 'Ferma' : r.rem ? 'Riprendi' : 'Avvia'}</button>` : '<button class="cta wide" data-p="done">Fatto</button>'}</div>`;
  }
  animate(pl);
}
function skip() { const r = S.run, s = r.st[r.i]; r.end = null; r.rem = null; let i = r.i; while (i < r.st.length && r.st[i].x === s.x) i++; const kept = r.st.some((q, j) => j < r.i && q.x === s.x);
  if (['A', 'B'].includes(r.k) && !kept) { r.st = r.st.filter(q => q.x !== s.x); i = r.i; } // non contare gli esercizi saltati del tutto
  if (!r.st.length) { S.run = null; save(); return closePlayer(); }
  if (i >= r.st.length) { if (r.k === 'A' || r.k === 'B' || r.k === 'W2') { r.i = r.st.length - 1; r.m = 'end'; save(); return drawPlayer(); } if (!kept && r.st.length === 1) { S.run = null; save(); return closePlayer(); } return finish(); }
  r.i = i; r.m = 'work'; save(); drawPlayer(); }
function openSwap() {
  const s = S.run.st[S.run.i], d = EX[s.c].d, used = S.run.st.map(x => x.c);
  sheet(`<h2>Cambia con</h2><ul class="lib in-sheet">${E.filter(e => e.d === d && !used.includes(e.c) && e.u !== 'm' && e.u !== 'p').map(e => `<li><button data-swap="${e.c}"><span class="th" style="${bandCss(e.c)}">${FIG.still(e.c)}</span><span><b>${e.n}</b><small>${gear(e)}</small></span></button></li>`).join('')}</ul>`);
}
function doSwap(c) {
  const r = S.run, s = r.st[r.i], x = s.x, from = r.st.findIndex(q => q.x === x), n = r.st.filter(q => q.x === x).length, ne = steps([{c, s:s.s}], s.of, r.red ? 2 / 3 : 1, 60).map(q => ({...q, x}));
  r.st.splice(from, n, ...ne); r.i = from + Math.max(0, ne.findIndex(q => q.n === s.n)); r.end = null; r.rem = null; r.m = 'work';
  if (s.s !== undefined) S.pref[r.k + s.s + 'b' + blk()] = c; save(); dlg.close(); drawPlayer();
}

// ---------- azioni ----------
async function copy(t) { try { await navigator.clipboard.writeText(t); return true; } catch { return false; } }
function toggle(id) { const x = rec(sel); if (x.done[id]) delete x.done[id]; else x.done[id] = 1; const b = bonus(sel); if (id.startsWith('b:')) x.bo = b; save(); }
let tt = 0;
function lit() { $('.hero .bigflame')?.classList.add('pop'); const o = streak(), e = $('#toast'); e.innerHTML = `${IC.flame()}<p><b>Fuoco acceso.</b> ${giorni(o.cur)} di fila.</p>`; e.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('show'), 3200); }
const DO = {
  start() { S.start = today(); S.L = intro.L; S.A = intro.A; save(); sel = today(); tab = 'oggi'; render(); scrollTo(0, 0); },
  settings: openSettings, other: openOther, min: () => startRun('min'), resume: openPlayer,
  drop() { S.run = null; save(); render(); },
  pause() { S.pause = today(); save(); dlg.close(); render(); },
  unpause() { const y = plus(today(), -1); if (S.pause <= y) S.pauses.push([S.pause, y]); S.pause = null; save(); if (dlg.open) dlg.close(); render(); },
  gapback() { const g = gap(), t = today(), ph = phOf(g.w); S.gapAck = g.from; if (ph > 1) { setWeek(Math.max(1, g.w - 1)); S.light = {from:t, until:plus(t, 6 - wd(t)), ph:ph - 1}; } else setWeek(g.w); save(); render(); },
  gapgo() { S.gapAck = gap().from; save(); render(); },
  tests() { tab = 'progressi'; render(); $('#test').scrollIntoView(); },
  sound() { S.sound = !S.sound; save(); openSettings(); },
  async backup() { const t = JSON.stringify({...S, run:null}); $('#bk').value = t; $('#bkmsg').textContent = await copy(t) ? 'Copiato negli appunti.' : 'Seleziona il testo qui sopra e copialo.'; },
  restore() { try { const o = JSON.parse($('#bk').value); if (o?.v !== 1 || !o.days || !o.start) throw 0; S = {...BASE, ...o, run:null}; save(); dlg.close(); render(); } catch { $('#bkmsg').textContent = 'Il testo non è una copia valida. I dati attuali non sono cambiati.'; } },
  reset() { sheet(`<h2>Cancellare tutto?</h2><p>Serie, test e impostazioni spariscono da questo telefono. Non si può annullare.</p><div class="btns"><button class="alt danger" data-do="wipe">Cancella tutto</button><button class="cta" data-close>Tieni i dati</button></div>`); },
  wipe() { S = structuredClone(BASE); intro = {L:[], A:[]}; save(); dlg.close(); render(); scrollTo(0, 0); },
  async share(b) { const t = $('#sum').textContent; if (navigator.share && !hosted) { try { await navigator.share({text:t}); return; } catch (e) { if (e.name === 'AbortError') return; } } b.textContent = await copy(t) ? 'Copiato' : 'Seleziona il testo e copialo'; }
};
function train(k) {
  if (k === 'W1' || k === 'W3') { const q = plan(sel).t; return openLog(k, q?.q && q.k[0] === 'W' ? q.q : EX[k].q); }
  startRun(k);
}
const PL = {
  close: closePlayer, hide: closePlayer, done: () => next(), skip, swap: openSwap,
  go() { const r = S.run, s = r.st[r.i]; run(r.rem ?? s.q); r.len = s.q; r.rem = null; save(); drawPlayer(); },
  hold() { const r = S.run; r.rem = Math.max(1, Math.ceil((r.end - Date.now()) / 1000)); r.end = null; save(); drawPlayer(); },
  skiprest: () => go(1)
};
const pickList = (arr, c) => { const i = arr.indexOf(c); i >= 0 ? arr.splice(i, 1) : arr.push(c); };
document.addEventListener('click', ev => {
  const b = ev.target.closest('button'); if (!b) { if (ev.target === dlg) dlg.close(); return; }
  audio(); const a = b.dataset;
  if ('close' in a) return dlg.close();
  if (a.tab) { tab = a.tab; if (tab === 'oggi') sel = today(); render(); scrollTo(0, 0); }
  else if (a.do) DO[a.do](b);
  else if (a.p) PL[a.p]();
  else if (a.sel) { sel = a.sel; render(); }
  else if (a.tick) { const was = fire(sel); toggle(a.tick); if (dlg.open) dlg.close(); render(); if (!was && fire(sel)) lit(); else $(`[data-tick="${CSS.escape(a.tick)}"]`)?.focus({preventScroll:true}); }
  else if (a.open) openRow(a.open);
  else if (a.ex) openEx(a.ex);
  else if (a.run) startRun(a.run);
  else if (a.train) train(a.train);
  else if (a.log) openLog(a.log, plan(sel).t?.q || 26);
  else if (a.swapb) { const bo = [...bonus(sel)], i = +a.swapb, pool = BONUS.filter(x => !x.w || wd(sel) < 5).map(x => x.id).filter(x => x !== bo[1 - i]); const j = pool.indexOf(bo[i]); bo[i] = pool[(j + 1) % pool.length]; rec(sel).bo = bo; save(); render(); }
  else if (a.pick) { const [k, c] = a.pick.split(':'); if (k[0] === 'S') { pickList(S[k[1]], c); save(); const y = dlg.scrollTop; openSettings(); dlg.scrollTop = y; } else { pickList(intro[k], c); const y = scrollY; render(); scrollTo(0, y); } }
  else if ('d' in a) { const x = b.parentElement.scrollLeft; lib.d = a.d; render(); $('.chips').scrollLeft = x; }
  else if ('g' in a) { const x = $('.chips').scrollLeft; lib.g = a.g; render(); $('.chips').scrollLeft = x; }
  else if (a.band) { const [c, v] = a.band.split(':'); S.ex[c] = {...S.ex[c], b:v, e:0}; save(); if (dlg.open) openEx(c); else drawPlayer(); }
  else if (a.w) { setWeek(Math.max(1, week(today()) + +a.w)); S.light = null; save(); const y = dlg.scrollTop; openSettings(); dlg.scrollTop = y; }
  else if (a.inc) { const o = $('#mins'); o.textContent = Math.max(5, +o.textContent + +a.inc); }
  else if (a.rw) { rw = +a.rw; const y = scrollY; render(); scrollTo(0, y); }
  else if (a.red) { S.run.red = +a.red; save(); drawPlayer(); }
  else if (a.len) { const r = S.run; r.t0 = Date.now(); if (a.len === '5') { startRun('min'); return; } const ph = phase(today());
    const L = SESSIONI[r.k].map((s, i) => ({c:pick(r.k, i), s:i, min:s[2] || 0})).filter(x => ph >= x.min); r.st = steps(L, +a.len, r.red ? 2 / 3 : 1, 60); r.m = 'work'; save(); drawPlayer(); }
  else if (a.fb) { const [c, v] = a.fb.split(':'), r = S.run, x = S.ex[c] ??= {}; r.fv ??= {}; if (r.fv[c] === undefined) r.fe = {...r.fe, [c]:x.e || 0}; const was = r.fe[c]; x.e = v === '2' ? Math.max(0, was) + 1 : v === '1' ? 0 : -1; r.fv[c] = v; save(); b.parentElement.querySelectorAll('button').forEach(q => q.setAttribute('aria-pressed', q === b)); }
  else if (a.swap) doSwap(a.swap);
});
document.addEventListener('input', ev => {
  const a = ev.target.dataset; if (a.test) { const [q, w] = a.test.split(':'); (S.tests[q] ??= {})[w] = ev.target.value.trim(); save(); $('#sum').textContent = summary(rw); } if (a.goal) { S.goals[+a.goal] = ev.target.value; save(); }
});
document.addEventListener('submit', ev => {
  ev.preventDefault(); const f = new FormData(ev.target), fat = f.get('fat'), dol = f.get('dol');
  if (ev.target.id === 'endf') return finish(fat, dol);
  if (ev.target.id === 'log') { const k = ev.target.dataset.k; const was = fire(sel); rec(sel).tr.push({k, c:[k], min:+$('#mins').textContent, fat, dol}); save(); dlg.close(); render(); scrollTo(0, 0); if (!was) lit(); }
});
pl.addEventListener('cancel', ev => { ev.preventDefault(); closePlayer(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (cur !== today()) { cur = today(); sel = cur; } if (!pl.open && !dlg.open) render(); });
let cur = today();
document.querySelectorAll('nav button').forEach(b => b.innerHTML = IC[{oggi:'day', libreria:'lib', progressi:'prog'}[b.dataset.tab]] + `<span>${b.textContent}</span>`);
render();
if (!hosted && location.protocol === 'https:' && 'serviceWorker' in navigator) { navigator.serviceWorker.register('sw.js').catch(() => {}); navigator.storage?.persist?.().catch(() => {}); }
