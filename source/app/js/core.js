'use strict';
/* 土台: DOM ヘルパー、データ読み込み、保存と同期、音声、マイク、AI、文字列比較 */

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const LEVEL_INFO = {
  A1: { name: '入門', desc: 'あいさつや自己紹介ができる' },
  A2: { name: '初級', desc: '身近な話題でやりとりできる' },
  B1: { name: '中級', desc: '旅行や仕事の場面に対応できる' },
  B2: { name: '中上級', desc: '抽象的な話題を議論できる' },
  C1: { name: '上級', desc: '複雑な内容を流暢に表現できる' },
  C2: { name: 'ネイティブ級', short: '母語級', desc: 'ニュアンスまで使いこなす' }
};
const POS = { n: '名詞', v: '動詞', adj: '形容詞', adv: '副詞', prep: '前置詞', conj: '接続詞', pron: '代名詞', det: '限定詞', num: '数詞', int: '間投詞', phr: '句動詞', idiom: 'イディオム', exp: '会話表現', col: 'コロケーション' };

/* ---------- DOM ---------- */
/* append / replaceChildren に null や配列を渡しても安全にする */
for (const m of ['append', 'replaceChildren']) {
  const orig = Element.prototype[m];
  Element.prototype[m] = function (...kids) { return orig.apply(this, kids.flat(Infinity).filter(k => k != null && k !== false && k !== true)); };
}
function add(el, kids) {
  for (const k of kids.flat(Infinity)) {
    if (k == null || k === false || k === true) continue;
    el.append(k.nodeType ? k : document.createTextNode(String(k)));
  }
  return el;
}
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  if (attrs) for (const k in attrs) {
    const v = attrs[k];
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'style') Object.assign(el.style, v);
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, v);
  }
  return add(el, kids);
}
const ICONS = {
  home: 'M3 11l9-7 9 7M5 10v10h5v-6h4v6h5V10',
  cards: 'M4 7h13v12H4zM7 7V4h13v12h-3',
  pencil: 'M4 20l1-4L16 5l3 3L8 19l-4 1zM14 7l3 3',
  ear: 'M7 10a5 5 0 0 1 10 0c0 3-3 4-3 6.5a3 3 0 0 1-5.5 1.5M10 10a2 2 0 0 1 4 0',
  book: 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14',
  wave: 'M3 12h2M7 8v8M11 5v14M15 8v8M19 10v4M21 12h0',
  chat: 'M4 5h16v11H10l-5 4v-4H4z',
  chart: 'M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  speaker: 'M4 10v4h3l5 4V6L7 10zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11',
  mic: 'M12 4a2.5 2.5 0 0 1 2.5 2.5v5a2.5 2.5 0 0 1-5 0v-5A2.5 2.5 0 0 1 12 4zM6 11a6 6 0 0 0 12 0M12 17v3',
  play: 'M7 5l12 7-12 7z',
  stop: 'M7 7h10v10H7z',
  check: 'M5 12.5l4.5 4.5L19 7',
  x: 'M6 6l12 12M18 6L6 18',
  right: 'M9 5l7 7-7 7',
  left: 'M15 5l-7 7 7 7',
  flame: 'M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z',
  send: 'M4 12l16-8-6 16-3-7z',
  bulb: 'M9 17h6M10 20h4M8 14a6 6 0 1 1 8 0c-.7.7-1 1.5-1 3H9c0-1.5-.3-2.3-1-3z',
  search: 'M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM16 16l4 4'
};
function icon(name, cls) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor');
  s.setAttribute('stroke-width', '1.8'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round');
  s.setAttribute('aria-hidden', 'true'); if (cls) s.setAttribute('class', cls);
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', ICONS[name]); s.append(p);
  return s;
}
/* 花丸: うずまきの丸と、まわりの花びら */
/* マスコット: にこにこ顔の花丸 */
function mascot() {
  let d = '';
  for (let i = 0; i <= 160; i++) { const a = i / 160 * Math.PI * 2 + 0.35, r = 33 + 11 * Math.abs(Math.sin(a * 3.5)); d += (i ? 'L' : 'M') + (50 + r * Math.cos(a)).toFixed(1) + ' ' + (50 + r * Math.sin(a)).toFixed(1); }
  const w = h('span', { class: 'mascot', 'aria-hidden': 'true' });
  w.innerHTML = '<svg viewBox="0 0 100 100" width="100%" height="100%"><path d="' + d + 'Z" fill="var(--btn)" stroke="var(--c-home)" stroke-width="4" stroke-linejoin="round"/><circle cx="39" cy="46" r="4" fill="var(--btn-ink)"/><circle cx="61" cy="46" r="4" fill="var(--btn-ink)"/><path d="M38 58q12 12 24 0" fill="none" stroke="var(--btn-ink)" stroke-width="4" stroke-linecap="round"/><circle cx="30" cy="57" r="5" fill="var(--c-home)" opacity=".35"/><circle cx="70" cy="57" r="5" fill="var(--c-home)" opacity=".35"/></svg>';
  return w;
}
function icTile(ic, k, big) { return h('span', { class: 'ic-tile k-' + k + (big ? ' big' : '') }, icon(ic)); }
function hanamaru(animated) {
  const ns = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(ns, 'svg');
  s.setAttribute('viewBox', '0 0 100 100'); s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor');
  s.setAttribute('stroke-width', animated ? '2.6' : '5'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round');
  s.setAttribute('class', animated ? 'hanamaru' : 'hm'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', '花丸');
  let d = '';
  for (let i = 0; i <= 120; i++) { const t = i / 120, a = t * Math.PI * 5.2 - 1.2, r = 3 + t * 21; d += (i ? 'L' : 'M') + (50 + r * Math.cos(a)).toFixed(1) + ' ' + (50 + r * Math.sin(a)).toFixed(1); }
  const p1 = document.createElementNS(ns, 'path'); p1.setAttribute('d', d); p1.setAttribute('pathLength', '1'); s.append(p1);
  let d2 = '';
  for (let i = 0; i <= 160; i++) { const t = i / 160, a = t * Math.PI * 2 + 0.35, r = 30 + 12 * Math.abs(Math.sin(a * 3.5)); d2 += (i ? 'L' : 'M') + (50 + r * Math.cos(a)).toFixed(1) + ' ' + (50 + r * Math.sin(a)).toFixed(1); }
  const p2 = document.createElementNS(ns, 'path'); p2.setAttribute('d', d2); p2.setAttribute('pathLength', '1'); p2.setAttribute('class', 'p2'); s.append(p2);
  return s;
}

/* ---------- small utils ---------- */
const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 864e5);
const dayLabel = d => { const x = new Date(d * 864e5); return (x.getUTCMonth() + 1) + '/' + x.getUTCDate(); };
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function hash(s) { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; }
const isJa = s => /[぀-ヿ一-鿿]/.test(s || '');
const sleep = ms => new Promise(r => setTimeout(r, ms));
function timeout(p, ms) { return new Promise((res, rej) => { const t = setTimeout(() => rej(new Error('timeout')), ms); p.then(v => { clearTimeout(t); res(v); }, e => { clearTimeout(t); rej(e); }); }); }
/* Claude の機能 (保存・音声・AI) は、ページより少し遅れて用意されることがあるので数秒待つ */
const claudeReady = new Promise(res => { let n = 0; (function poll() { if (window.claude && typeof window.claude.use === 'function') res(window.claude); else if (++n > 40) res(null); else setTimeout(poll, 150); })(); });
const use = name => claudeReady.then(c => c ? c.use(name) : null).catch(() => null);

let toastTimer;
function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600); }
const Sheet = {
  open(...kids) {
    const s = document.getElementById('sheet'); s.replaceChildren();
    const panel = h('div', { class: 'panel', role: 'dialog', 'aria-modal': 'true' },
      h('div', { class: 'row between' }, h('span'), h('button', { class: 'icon-btn s', 'aria-label': '閉じる', onclick: () => Sheet.close() }, icon('x'))), kids);
    s.append(panel); s.hidden = false; s.onclick = e => { if (e.target === s) Sheet.close(); };
    return panel;
  },
  close() { const s = document.getElementById('sheet'); s.hidden = true; s.replaceChildren(); Sound.stop(); },
  get isOpen() { return !document.getElementById('sheet').hidden; }
};

/* ---------- text comparison ---------- */
function norm(s) {
  return String(s || '').replace(/[‘’ʼ`´′＇]/g, "'").normalize('NFKC').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\b([a-z])\.([a-z])\./g, '$1$2').replace(/[^a-z0-9'\s-]/g, ' ').replace(/-/g, ' ').replace(/\s+/g, ' ').trim();
}
const CONTR = [[/\bcan't\b/g, 'cannot'], [/\bcan not\b/g, 'cannot'], [/\bwon't\b/g, 'will not'], [/\bshan't\b/g, 'shall not'], [/\blet's\b/g, 'let us'], [/\bi'm\b/g, 'i am'],
  [/n't\b/g, ' not'], [/'re\b/g, ' are'], [/'ve\b/g, ' have'], [/'ll\b/g, ' will'], [/'d\b/g, ' would'], [/\b(he|she|it|that|there|what|who|where|how|here|when)'s\b/g, '$1 is'],
  [/\b(\w+) is (been|got)\b/g, '$1 has $2'], [/\be mail/g, 'email'], [/\bgonna\b/g, 'going to'], [/\bwanna\b/g, 'want to'], [/\bokay\b/g, 'ok']];
function canon(s) { let t = norm(s); for (const [re, to] of CONTR) t = t.replace(re, to); // I'd は would とも had とも読めるので、代名詞の後の had は would と同じ扱いにする
  t = t.replace(/\b(i|you|he|she|it|we|they|who|that|there) had\b/g, '$1 would');
  return t.replace(/'/g, '').replace(/\s+/g, ' ').trim(); }
const sameText = (a, b) => canon(a) === canon(b);
/* 目標の文と入力を単語単位で比べる。parts は目標側の単語ごとの一致 */
function wordDiff(target, said) {
  const disp = String(target).split(/\s+/).filter(Boolean);
  if (canon(target) === canon(said)) return { parts: disp.map(t => ({ t, ok: true })), score: 1 };
  // 短縮形は展開すると 2 語になるので、展開後の語の並びで比べ、表示の 1 語は中身が全部合えば正解にする
  const A = [], own = [], need = disp.map(() => 0);
  /* 両側とも 1 語ずつ同じ規則で開く (前後の語で形が変わる規則は使わない)。1 語のミスがとなりの語を巻き添えにしないため */
  const open = w => canon(w).replace(/\bcannot\b/g, 'can not').split(' ').filter(Boolean);
  disp.forEach((w, k) => open(w).forEach(x => { A.push(x); own.push(k); need[k]++; }));
  const B = []; String(said).split(/\s+/).forEach(w => open(w).forEach(x => B.push(x)));
  const n = A.length, m = B.length, L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const got = disp.map(() => 0); let i = 0, j = 0;
  while (i < n && j < m) { if (A[i] === B[j]) { got[own[i]]++; i++; j++; } else if (L[i][j + 1] >= L[i + 1][j]) j++; else i++; }
  let hit = 0, real = 0;
  const parts = disp.map((t, k) => { if (!need[k]) return { t, ok: true }; real++; const ok = got[k] === need[k]; if (ok) hit++; return { t, ok }; });
  // 余分な語をたくさん足しても満点にはならない
  const extra = Math.max(0, m - n);
  return { parts, score: real ? hit / (real + extra) : 0 };
}
function diffView(target, said) {
  const d = wordDiff(target, said);
  const el = h('div', { class: 'diff' }, d.parts.map((p, i) => [i ? ' ' : '', h('span', { class: p.ok ? 'hit' : 'miss' }, p.t)]));
  return { el, score: d.score };
}

/* ---------- data ---------- */
const Data = {
  cache: {}, idx: null, wmap: {},
  json(path) {
    if (!this.cache[path]) this.cache[path] = fetch(path).then(r => { if (!r.ok) throw new Error(path); return r.json(); }).catch(e => { delete this.cache[path]; throw e; });
    return this.cache[path];
  },
  async index() { if (!this.idx) this.idx = await this.json('data/index.json'); return this.idx; },
  async words(lv) {
    const list = await this.json('data/words-' + lv + '.json');
    if (!this.wmap[lv]) { const m = new Map(); for (const w of list) m.set(w.w, w); this.wmap[lv] = m; for (const w of Mine.list(lv)) if (!m.has(w.w)) { m.set(w.w, w); list.push(w); } }
    return list;
  },
  async allWords() { return (await Promise.all(LEVELS.map(l => this.words(l)))).flat(); },
  grammar(lv) { return this.json('data/grammar-' + lv + '.json'); },
  listening() { return this.json('data/listening.json'); },
  reading() { return this.json('data/reading.json'); },
  pron() { return this.json('data/pronunciation.json'); },
  async lookup(raw) {
    await this.allWords();
    if (!this.lex) { this.lex = new Map(); for (const lv of LEVELS) for (const w of this.wmap[lv].values()) { const k = w.w.toLowerCase(); if (!this.lex.has(k)) this.lex.set(k, w); } }
    const w = raw.toLowerCase().replace(/[‘’]/g, "'").replace(/^[^a-z]+|[^a-z]+$/g, '').replace(/'s$/, '');
    const c = [w, w.replace(/s$/, ''), w.replace(/es$/, ''), w.replace(/ies$/, 'y'), w.replace(/ed$/, ''), w.replace(/ed$/, 'e'), w.replace(/ied$/, 'y'), w.replace(/ing$/, ''), w.replace(/ing$/, 'e'),
      w.replace(/(.)\1ing$/, '$1'), w.replace(/(.)\1ed$/, '$1'), w.replace(/ly$/, ''), w.replace(/er$/, ''), w.replace(/est$/, ''), w.replace(/ier$/, 'y'), w.replace(/iest$/, 'y')];
    for (const k of c) if (k && this.lex.has(k)) return this.lex.get(k);
    return null;
  }
};

/* ---------- store ---------- */
const LS = 'hanamaru:';
function readLS(k) { try { const v = localStorage.getItem(LS + k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
function writeLS(k, v) { try { localStorage.setItem(LS + k, JSON.stringify(v)); } catch (e) { /* 保存できない環境でも学習は続けられる */ } }
const defProfile = () => ({ v: 1, t: 0, level: 'A1', onboarded: false, newPerDay: 10, rate: 1, accent: 'us', autoplay: true, font: 'm', guide: false, goal: 5, wk: 0, miss: {}, fix: [], exam: {}, rv: {}, xp: 0, days: {}, g: {}, l: {}, rd: {}, pr: {}, wr: {}, today: { d: 0 } });
const SETKEYS = ['level', 'onboarded', 'newPerDay', 'rate', 'accent', 'autoplay', 'font', 'guide', 'goal'];
const DOCS = ['profile', 'gen', 'my'].concat(LEVELS.map(l => 'srs-' + l));
const Store = {
  p: defProfile(), srs: {},
  load() {
    this.p = Object.assign(defProfile(), readLS('profile') || {});
    for (const l of LEVELS) this.srs[l] = readLS('srs-' + l) || {};
    const D = defProfile(); if (!LEVELS.includes(this.p.level)) this.p.level = D.level;
    for (const k of ['days', 'g', 'l', 'rd', 'pr', 'wr', 'rv']) if (!this.p[k] || typeof this.p[k] !== 'object' || Array.isArray(this.p[k])) this.p[k] = {};
    if (!Array.isArray(this.p.fix)) this.p.fix = []; if (!this.p.exam) this.p.exam = {}; if (!this.p.miss) this.p.miss = {};
    this.rollDay(); this.applyFont(); this.snap();
  },
  applyFont() { document.documentElement.style.fontSize = ({ m: '16px', l: '18px', xl: '20px' })[this.p.font] || '16px'; },
  rollDay() { const t = today(); if (!this.p.today || this.p.today.d !== t) this.p.today = { d: t, n: 0, r: 0, g: [], l: [], rd: [], pr: [], sp: 0 }; },
  get(name) { return name === 'profile' ? this.p : name === 'gen' ? Gen.load() : name === 'my' ? Mine.load() : this.srs[name.slice(4)]; },
  save(name) { if (name === 'profile') { this.stamp(); this.p.t = Date.now(); } writeLS(name, this.get(name)); Cloud.push(name); },
  saveP() { this.save('profile'); },
  addXp(n) { this.rollDay(); const k = String(today()); const d = this.p.days[k] || (this.p.days[k] = { x: 0 }); d.x += n; this.p.xp += n; this.touch(); },
  /* 途中でやめても消えないように、点や苦手が変わったらすぐ端末に書く (クラウドへはまとめて送る) */
  touch() { this.p.t = Date.now(); clearTimeout(this._tt); this._tt = setTimeout(() => this.saveP(), 400); },
  mark(kind, id, score) {
    this.rollDay();
    const m = this.p[kind], prev = m[id];
    m[id] = { s: Math.max(score, prev ? prev.s : 0), t: Date.now() };
    const tl = this.p.today[kind]; if (tl && !tl.includes(id)) tl.push(id);
  },
  streak() { let t = today(), n = 0; if (!(this.p.days[t] && this.p.days[t].x)) t--; while (this.p.days[t] && this.p.days[t].x) { n++; t--; } return n; },
  /* 2 つの記録を、項目ごとに「新しい方」「進んだ方」で合わせる。どちらを先に渡しても同じ結果になるようにしてある */
  merge(name, remote) {
    if (!remote) return false;
    if (name === 'profile') {
      const local = this.p, lz = local.rz || 0, rz = remote.rz || 0;
      if (rz < lz) return false;              // 「記録を消す」より前の記録は取り込まない
      if (rz > lz) this.wipe(rz);             // 別の端末で消された。こちらも消してから受け取る
      const before = JSON.stringify(local);
      const newer = (remote.t || 0) > (local.t || 0), base = newer ? remote : local, other = newer ? local : remote;
      const m = Object.assign(defProfile(), other, base);
      const ls = local.st || {}, rs = remote.st || {}; m.st = {};
      for (const k of SETKEYS) { const useR = (rs[k] || 0) > (ls[k] || 0) || ((rs[k] || 0) === (ls[k] || 0) && newer); const src = useR ? remote : local; if (src[k] !== undefined) m[k] = src[k]; const t = Math.max(rs[k] || 0, ls[k] || 0); if (t) m.st[k] = t; }
      m.rv = Object.assign({}, other.rv, base.rv); for (const k in other.rv || {}) if (m.rv[k] && other.rv[k] && (other.rv[k][1] || 0) > (m.rv[k][1] || 0)) m.rv[k] = other.rv[k];
      for (const k of ['g', 'l', 'rd', 'pr', 'wr']) { m[k] = Object.assign({}, other[k], base[k]); for (const id in other[k] || {}) if (m[k][id].s < other[k][id].s) m[k][id] = other[k][id]; }
      m.days = Object.assign({}, other.days, base.days);
      for (const d in other.days || {}) if ((m.days[d].x || 0) < (other.days[d].x || 0)) m.days[d] = other.days[d];
      m.xp = Math.max(base.xp || 0, other.xp || 0); m.wk = Math.max(base.wk || 0, other.wk || 0);
      m.exam = Object.assign({}, other.exam, base.exam); for (const k in other.exam || {}) if ((m.exam[k].s || 0) < (other.exam[k].s || 0)) m.exam[k] = other.exam[k];
      /* 苦手: 両方の分を合わせる。卒業させた印 (mz, fz) があれば、それより前に入った分は戻さない */
      const mz = m.mz = Object.assign({}, other.mz, base.mz); for (const k in other.mz || {}) if (other.mz[k] > mz[k]) mz[k] = other.mz[k];
      m.miss = Object.assign({}, other.miss, base.miss);
      for (const k in other.miss || {}) { const a = m.miss[k], b = other.miss[k]; if ((b.u || 0) > (a.u || 0)) m.miss[k] = b; }
      for (const k in m.miss) if (mz[k] && (m.miss[k].c || 0) <= mz[k]) delete m.miss[k];
      const fz = m.fz = Object.assign({}, other.fz, base.fz);
      const fx = new Map(); for (const x of (Array.isArray(other.fix) ? other.fix : []).concat(Array.isArray(base.fix) ? base.fix : [])) if (x && x.id && !fz[x.id]) { const o = fx.get(x.id); if (!o || (x.u || 0) >= (o.u || 0)) fx.set(x.id, x); }
      m.fix = Array.from(fx.values()).sort((a, b) => (b.id > a.id ? 1 : -1)).slice(0, 40);
      /* メモ: 両方の分を合わせる。「全部消す」より前の分は戻さない */
      m.repz = Math.max(local.repz || 0, remote.repz || 0);
      const rp = new Map(); for (const x of (Array.isArray(base.rep) ? base.rep : []).concat(Array.isArray(other.rep) ? other.rep : [])) if (x && (x.ts || 0) >= m.repz) { const key = (x.ts || 0) + '|' + x.t; if (!rp.has(key)) rp.set(key, x); }
      m.rep = Array.from(rp.values()).sort((a, b) => (b.ts || 0) - (a.ts || 0)).slice(0, 50);
      /* 今日の数: 同じ日なら進んだ方 */
      const lt = local.today || {}, rt = remote.today || {};
      if (lt.d === rt.d) { m.today = Object.assign({}, lt, rt); for (const k of ['n', 'r', 'sp', 'rv']) m.today[k] = Math.max(lt[k] || 0, rt[k] || 0); for (const k of ['g', 'l', 'rd', 'pr']) m.today[k] = Array.from(new Set((lt[k] || []).concat(rt[k] || []))); }
      else m.today = (lt.d || 0) > (rt.d || 0) ? lt : rt;
      m.rz = lz > rz ? lz : rz; m.t = Math.max(local.t || 0, remote.t || 0);
      for (const k in local) delete local[k]; Object.assign(local, m); // 画面が握っている参照を生かしたまま中身を入れ替える
      this.rollDay(); this.applyFont(); this.snap(); writeLS('profile', local);
      return JSON.stringify(local) !== before;
    }
    if (name === 'gen') return Gen.merge(remote);
    if (name === 'my') return Mine.merge(remote);
    const local = this.get(name); let changed = false;
    for (const w in remote) if (!local[w] || (remote[w][5] || 0) > (local[w][5] || 0)) { local[w] = remote[w]; changed = true; }
    if (changed) writeLS(name, local);
    return changed;
  },
  /* 設定を変えた時刻を項目ごとに残す。保存のたびに、前回から変わった項目だけ時刻を進める */
  snap() { this._set = {}; for (const k of SETKEYS) this._set[k] = this.p[k]; },
  stamp() { if (!this._set) return this.snap(); const st = this.p.st || (this.p.st = {}); for (const k of SETKEYS) if (this.p[k] !== this._set[k]) { st[k] = Date.now(); this._set[k] = this.p[k]; } },
  /* この端末の記録を空にする。rz は消した時刻で、これより前に書かれた記録は取り込まない */
  wipe(rz) {
    const z = defProfile(); for (const k in this.p) delete this.p[k]; Object.assign(this.p, z, { rz, t: rz }); this.rollDay(); this.snap();
    for (const l of LEVELS) this.srs[l] = {}; Gen.clear(); Mine.load().words = {};
    for (const d of DOCS) writeLS(d, this.get(d));
  },
  reset() { this.wipe(Date.now()); for (const d of DOCS) Cloud.push(d, true); }
};

/* クラウド保存: 自分だけが読める場所に置き、別の端末でも続きから学べる */
const Cloud = {
  col: null, ready: {}, timers: {}, busy: {}, again: {}, on: false,
  async init() {
    try {
      const [db, user] = await Promise.all([use('db'), use('user')]);
      if (!db || !user) return;
      const uid = await user.id(); if (!uid) return;
      this.col = db.collection('data/users/' + uid);
      await this.sync();
    } catch (e) { /* 端末内の保存だけで続ける */ }
  },
  /* 起動時と、画面に戻ってきたときに呼ぶ。別の端末で進めた分を先に取り込む */
  async sync() {
    if (!this.col || this.syncing) return; this.syncing = true;
    try {
      const first = await this.pull('profile');
      const changed = await Promise.all(DOCS.filter(d => d !== 'profile').map(d => this.pull(d)));
      this.on = DOCS.some(d => this.ready[d]); this.last = Date.now();
      App.onSync(first || changed.some(Boolean));
    } catch (e) {}
    this.syncing = false;
  },
  /* 保存先の 1 件を読む。「記録を消す」より前に書かれたものは無いものとして扱う */
  open(d) {
    if (!d || !d.json) return null;
    const rz = d.rz || 0, mine = Store.p.rz || 0;
    if (rz < mine) return null;
    if (rz > mine) Store.wipe(rz);
    return JSON.parse(d.json);
  },
  async pull(name) {
    try {
      const snap = await timeout(this.col.doc(name).get(), 10000);
      let remote = null;
      if (snap.exists) remote = this.open(snap.data());
      else if (snap.metadata && snap.metadata.fromCache) return false;
      const changed = Store.merge(name, remote);
      this.ready[name] = true;
      const local = Store.get(name);
      const hasLocal = name === 'profile' ? local.t > 0 : Object.keys(local).length > 0;
      if (hasLocal && JSON.stringify(local) !== JSON.stringify(remote)) this.push(name);
      return changed;
    } catch (e) { return false; }
  },
  push(name, force) {
    if (!this.col || !(this.ready[name] || force)) return;
    clearTimeout(this.timers[name]);
    this.timers[name] = setTimeout(() => this.flush(name), 2500);
  },
  async flush(name, quick) {
    if (this.busy[name]) { this.again[name] = true; return; }
    this.busy[name] = true;
    try {
      // 送る前に読み直す。開いたままの古い画面が、別の端末の新しい記録を上書きしないようにする
      if (!quick) try {
        const snap = await timeout(this.col.doc(name).get(), 6000);
        const remote = snap.exists ? this.open(snap.data()) : null;
        if (remote && Store.merge(name, remote)) App.onSync(true, true);
      } catch (e) {}
      await this.col.doc(name).set({ json: JSON.stringify(Store.get(name)), t: Date.now(), rz: Store.p.rz || 0 });
    } catch (e) { /* 次の保存でやり直す */ }
    this.busy[name] = false;
    if (this.again[name]) { this.again[name] = false; this.flush(name); }
  }
};

/* ---------- sound ---------- */
const VOICE = { A: 'airy', B: 'rounded' };
const Sound = {
  tts: null, off: false, seq: 0, lineCb: null, syn: null, playing: false,
  init() {
    this.syn = ('speechSynthesis' in window) ? window.speechSynthesis : null;
    if (this.syn) {
      document.body.classList.add('has-tts');
      const chk = () => { try { this.noVoice = this.syn.getVoices().length === 0; } catch (e) {} };
      try { this.syn.getVoices(); this.syn.addEventListener('voiceschanged', chk); } catch (e) {}
      setTimeout(chk, 2500); // 声が 1 つも無い端末では、音だけの問題を出さない
    }
    use('tts').then(t => {
      if (!t) return;
      this.tts = t; document.body.classList.add('has-tts');
      try { t.onLine(ev => { if (this.lineCb) this.lineCb(ev && ev.id != null ? +ev.id : ev && ev.line); }); } catch (e) {}
    });
  },
  get ok() { return !!((this.tts && !this.off) || this.syn); },
  /* 音が出ると見てよいか。声が 1 つも無い端末では、音だけで答える問題を出さない */
  get sure() { return !!((this.tts && !this.off) || (this.syn && !this.noVoice)); },
  get ttsLang() { return Store.p.accent === 'uk' ? 'en-GB' : 'en'; },
  rate(r) { return Math.min(1.5, Math.max(0.7, (r || 1) * (Store.p.rate || 1))); },
  stop() { this.seq++; this.lineCb = null; this.playing = false; try { if (this.tts) this.tts.stop(); } catch (e) {} try { if (this.syn) this.syn.cancel(); } catch (e) {} },
  say(text, o = {}) { return this.lines([{ text, voice: o.voice }], o); },
  async lines(lines, o = {}) {
    this.seq++; const my = this.seq; try { if (this.tts && this.playing) this.tts.stop(); } catch (e) {} try { if (this.syn) this.syn.cancel(); } catch (e) {}
    lines = lines.map(l => Object.assign({}, l, { text: String(l.text).replace(/\s*\((?:US|UK)\b[^)]*\)/g, '') })); // 「(US)」「(UK /…/)」の注記は読み上げない
    const rate = this.rate(o.rate); this.lineCb = o.onLine || null; this.playing = true;
    const end = v => { if (my === this.seq) { this.playing = false; this.lineCb = null; } return v; };
    if (this.tts && !this.off) {
      try {
        if (lines.length === 1 && !o.onLine) { const opt = { language: this.ttsLang, rate }; if (lines[0].voice) opt.voice = lines[0].voice; await this.tts.speak(lines[0].text, opt); }
        else await this.tts.speak(lines.map((l, i) => { const x = { text: l.text, id: String(i), language: this.ttsLang, rate }; if (l.voice) x.voice = l.voice; return x; }));
        if (my !== this.seq) return false; // 途中で止められた
        return end(true);
      } catch (e) {
        if (my !== this.seq) return false;
        const c = e && e.code;
        if (c === 'not_granted') this.off = true;
        if (c !== 'not_granted' && c !== 'rate_limited' && !this.syn) return end(false);
      }
    }
    return end(await this.browser(lines, rate, my, o.onLine));
  },
  get lang() { return Store.p.accent === 'uk' ? 'en-GB' : 'en-US'; },
  async browser(lines, rate, my, onLine) {
    if (!this.syn) return false;
    try { if (this.noVoice && !this.syn.getVoices().length) return false; } catch (e) {}
    const want = this.lang === 'en-GB' ? /^en[-_]GB/i : /^en[-_]US/i;
    let vs = []; try { vs = this.syn.getVoices().filter(v => want.test(v.lang)); if (!vs.length) vs = this.syn.getVoices().filter(v => /^en/i.test(v.lang)); } catch (e) {}
    /* 端末の声は質の差が大きい。自然な声を先に、効果音のような声を後ろに並べる */
    const score = v => (/natural|neural|enhanced|premium|siri/i.test(v.name) ? 6 : 0) + (/google/i.test(v.name) ? 3 : 0) + (/samantha|ava|allison|susan|daniel|kate|serena|karen|aaron|nicky|arthur|martha/i.test(v.name) ? 2 : 0)
      - (/compact|eloquence|albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|grandma|grandpa|eddy|flo|reed|rocko|sandy|shelley/i.test(v.name) ? 9 : 0);
    vs = vs.map((v, i) => [v, score(v), i]).sort((x, y) => y[1] - x[1] || x[2] - y[2]).map(x => x[0]);
    for (let i = 0; i <= lines.length; i++) {
      if (my !== this.seq) return false;
      if (i === lines.length) break;
      if (onLine) onLine(i);
      await new Promise(res => {
        const u = new SpeechSynthesisUtterance(lines[i].text); u.lang = this.lang; u.rate = rate;
        if (vs.length) u.voice = vs[lines[i].voice === VOICE.B && vs.length > 1 ? 1 : 0];
        u.onend = res; u.onerror = res; setTimeout(res, 3000 + lines[i].text.length * 140);
        try { this.syn.speak(u); } catch (e) { res(); }
      });
    }
    return true;
  }
};
function spk(text, o = {}) {
  return h('button', { class: 'icon-btn tts-only' + (o.small ? ' s' : ''), type: 'button', 'aria-label': '音声を聞く', title: '音声を聞く', onclick: e => { e.stopPropagation(); Sound.say(text, o); } }, icon('speaker'));
}

/* ---------- microphone (speech to text) ---------- */
const Mic = {
  d: null, on: false, cb: null, buf: '',
  init() {
    use('dictation').then(d => { if (d) this.attach(d); });
  },
  attach(d) {
    if (this.d) return;
    this.d = d; document.body.classList.add('has-mic');
    const fire = txt => { if (this.cb && this.cb.partial) this.cb.partial(txt); };
    d.onPartial(({ text }) => fire((this.buf + ' ' + (text || '')).trim()));
    d.onFinal(({ text }) => { this.buf = (this.buf + ' ' + (text || '')).trim(); fire(this.buf); });
    d.onState(({ state }) => {
      const was = this.on; this.on = state === 'listening'; if (this.on) this.starting = false;
      if (this.on && !this.cb) { d.stop().catch(() => {}); return; } // 画面を離れた後に始まった聞き取りは止める
      if (this.on && this.cb && this.cb.start) this.cb.start();
      // 止めた直後に最後の確定分が届くことがあるので、少し待ってから渡す
      if (was && !this.on) { const cb = this.cb; this.cb = null; if (cb && cb.done) setTimeout(() => cb.done(this.buf), 250); }
    });
  },
  /* 画面を移るときに呼ぶ。聞き取りを止め、前の画面には何も渡さない */
  halt() { if (!this.d) return; this.cb = null; this.starting = false; if (this.on) this.d.stop().catch(() => {}); },
  toggle(cb) {
    if (!this.d) return;
    if (this.on) { this.d.stop().catch(() => {}); return; }
    if (this.starting) return;
    Sound.stop(); this.buf = ''; this.cb = cb; this.starting = true; setTimeout(() => { this.starting = false; }, 4000);
    this.d.start().catch(e => {
      this.starting = false;
      if (this.cb !== cb) return; this.cb = null;
      if (e && e.code === 'not_granted') { document.body.classList.remove('has-mic'); toast('マイクが使えません。文字入力で続けられます'); }
      if (cb.done) cb.done('', e);
    });
  }
};
/* マイクボタン: 押すと聞き取り開始、もう一度押すと終了。onText(確定した文) */
function micBtn(onText, onPartial, cls) {
  const b = h('button', { class: (cls || 'icon-btn') + ' mic-only', type: 'button', 'aria-label': '声で入力する', title: '声で入力する' }, icon('mic'));
  b.onclick = () => Mic.toggle({
    start: () => b.classList.add('on'),
    partial: t => onPartial && onPartial(t),
    done: t => { b.classList.remove('on'); if (t) onText(t); }
  });
  return b;
}

/* ---------- AI ---------- */
const AI = {
  s: null,
  init() { use('sample').then(s => { if (s) { this.s = s; document.body.classList.add('has-ai'); } }); },
  async ask(input, o = {}) {
    if (!this.s) throw { code: 'none' };
    try { const r = await this.s(input, Object.assign({ cache: false }, o)); return (r && r.text) || ''; }
    catch (e) { if (e && e.code === 'not_granted') { this.s = null; document.body.classList.remove('has-ai'); } throw e; }
  },
  err(e) {
    const c = e && e.code;
    return c === 'rate_limited' ? '少し時間をおいてから、もう一度お試しください。' : c === 'not_granted' ? 'AI 機能がオフになっています。' : 'AI から返事を受け取れませんでした。もう一度お試しください。';
  },
  /* 質問と回答を下からのシートで見せる。続けて質問もできる */
  explain(context, firstQuestion) {
    const msgs = [{ role: 'user', content: 'あなたは日本人に英語を教える、親切で正確な先生です。日本語で、簡潔に(長くても 200 字程度)、具体例を 1〜2 個添えて答えてください。Markdown の記号は使わないでください。\n\n' + (context ? '【文脈】\n' + context + '\n\n' : '') + '【質問】\n' + firstQuestion }];
    const log = h('div', { class: 'stack' }), ta = h('textarea', { class: 'field jp', id: 'ai-follow', placeholder: '続けて質問する', rows: '2', 'aria-label': '続けて質問する' });
    const send = h('button', { class: 'btn primary small', type: 'button' }, '質問する');
    const run = async () => {
      const out = h('div', { class: 'prose' }, h('span', { class: 'spinner' })); log.append(out); send.disabled = true;
      try { const text = await this.ask(msgs, { onText: ({ text }) => { if (text) out.textContent = text; } }); out.textContent = text; msgs.push({ role: 'assistant', content: text }); }
      catch (e) { out.textContent = this.err(e); msgs.pop(); }
      send.disabled = false;
    };
    send.onclick = () => { const q = ta.value.trim(); if (!q) return; log.append(h('div', { class: 'note' }, q)); msgs.push({ role: 'user', content: q }); ta.value = ''; run(); };
    Sheet.open(h('div', { class: 'eyebrow' }, 'AI 先生'), log, h('div', { class: 'stack-s' }, ta, h('div', { class: 'row' }, send)));
    run();
  }
};

/* AI が作った教材。端末に置き、アカウントにも保存して別の端末で続きができるようにする (技能ごとに新しい順で 12 本まで) */
const Gen = {
  data: null,
  load() { if (!this.data) { this.data = Object.assign({ l: [], rd: [], del: [] }, readLS('gen') || {}); } return this.data; },
  clear() { const d = this.load(); d.del = d.del.concat(d.l.map(x => x.id), d.rd.map(x => x.id)).slice(-60); d.l = []; d.rd = []; },
  /* 別の端末の分と合わせる。消した教材は del に id を残し、合わせたときに戻らないようにする */
  merge(remote) {
    const d = this.load(); let changed = false;
    const del = new Set(d.del.concat(remote.del || []));
    for (const k of ['l', 'rd']) {
      const have = new Set(d[k].map(x => x.id)), n0 = d[k].length;
      for (const x of remote[k] || []) if (x && x.id && !have.has(x.id)) { d[k].push(x); changed = true; }
      d[k] = d[k].filter(x => !del.has(x.id)).sort((a, b) => a.id < b.id ? 1 : -1).slice(0, 12);
      if (d[k].length !== n0) changed = true;
    }
    d.del = Array.from(del).slice(-60);
    if (changed) writeLS('gen', d);
    return changed;
  },
  list(kind) { return this.load()[kind]; },
  find(kind, id) { return this.list(kind).find(x => x.id === id) || null; },
  add(kind, item) { const a = this.list(kind); a.unshift(item); if (a.length > 12) a.length = 12; Store.save('gen'); },
  remove(kind, id) { const d = this.load(); d[kind] = d[kind].filter(x => x.id !== id); d.del = d.del.concat([id]).slice(-60); Store.save('gen'); },
  parse(text) { const a = text.indexOf('{'), b = text.lastIndexOf('}'); if (a < 0 || b <= a) throw new Error('format'); return JSON.parse(text.slice(a, b + 1)); },
  okQs(qs) { return Array.isArray(qs) && qs.length >= 2 && qs.every(q => q && typeof q.q === 'string' && Array.isArray(q.c) && q.c.length === 4 && Number.isInteger(q.a) && q.a >= 0 && q.a < 4); },
  async make(kind, lv, topic) {
    const qLang = LEVELS.indexOf(lv) >= 3 ? 'English' : 'Japanese';
    const size = { A1: ['60-100', '6-8'], A2: ['120-170', '8-11'], B1: ['200-260', '10-13'], B2: ['300-380', '12-15'], C1: ['400-480', '14-17'], C2: ['450-560', '16-19'] }[lv];
    const common = 'You write study material for a Japanese learner of English at CEFR level ' + lv + '. Use natural American English a native speaker would really write or say, with vocabulary and grammar suited to ' + lv + '. Everything must be original. Do not invent statistics, study names or real people. Topic: ' + (topic || 'choose something interesting and different from textbook cliches') + '.\nReturn ONLY one JSON object, no code fences, no commentary. All Japanese must be natural. Multiple-choice questions have exactly 4 choices, exactly one correct, answerable from the text alone; "a" is the 0-based index of the correct choice and should vary. Questions and choices are in ' + qLang + '; "why" is always in Japanese.\n';
    const prompt = kind === 'rd'
      ? common + 'Write a reading passage of ' + size[0] + ' words in 3-6 paragraphs.\nSchema: {"title": English title, "titleJa": Japanese title, "genre": one Japanese word such as 記事 エッセイ 物語 メール 解説, "paras": [{"en": paragraph, "ja": faithful natural Japanese translation}], "gloss": [{"w": word or phrase from the text the learner may not know, "ja": meaning}] (6-10 items), "qs": [{"q": question, "c": [4 choices], "a": index, "why": explanation}] (4 items)}'
      : common + 'Write a realistic conversation between two people (speakers "A" and "B") of ' + size[1] + ' lines; each line 1-3 sentences; write numbers, prices and times as words.\nSchema: {"title": Japanese title, "titleEn": English title, "scene": one or two Japanese sentences describing the situation, "lines": [{"sp": "A" or "B", "role": English role name, "en": line, "ja": natural Japanese translation}], "phrases": [{"en": useful expression from the conversation, "ja": meaning, "nt": short usage note in Japanese}] (4-6 items), "qs": [{"q": question, "c": [4 choices], "a": index, "why": explanation}] (3-4 items)}';
    const it = this.parse(await AI.ask(prompt, { modelTier: 'default' }));
    const str = v => typeof v === 'string' && v.trim().length > 0;
    if (!this.okQs(it.qs)) throw new Error('format');
    if (kind === 'rd') { if (!str(it.title) || !Array.isArray(it.paras) || !it.paras.length || !it.paras.every(p => p && str(p.en) && str(p.ja))) throw new Error('format'); it.gloss = (Array.isArray(it.gloss) ? it.gloss : []).filter(g => g && str(g.w) && str(g.ja)); it.titleJa = str(it.titleJa) ? it.titleJa : ''; it.genre = str(it.genre) ? it.genre : '読み物'; it.wc = Math.round(it.paras.reduce((a, p) => a + p.en.split(/\s+/).length, 0) / 10) * 10; }
    else { if (!str(it.title) || !Array.isArray(it.lines) || it.lines.length < 4 || !it.lines.every(l => l && str(l.en) && str(l.ja))) throw new Error('format'); it.lines.forEach(l => { l.sp = l.sp === 'B' ? 'B' : 'A'; l.role = str(l.role) ? l.role : l.sp; }); it.phrases = (Array.isArray(it.phrases) ? it.phrases : []).filter(p => p && str(p.en) && str(p.ja)); it.titleEn = str(it.titleEn) ? it.titleEn : ''; it.scene = str(it.scene) ? it.scene : ''; it.n = it.lines.length; }
    it.qs.forEach(q => { q.why = str(q.why) ? q.why : ''; });
    it.id = 'ai-' + Date.now().toString(36); it.lv = lv; it.ai = true;
    this.add(kind, it); return it;
  }
};

/* 自分で足した単語。単語帳にない語を AI に調べてもらい、復習に入れる。アカウントにも保存する */
const Mine = {
  data: null,
  load() { if (!this.data) this.data = Object.assign({ words: {} }, readLS('my') || {}); return this.data; },
  list(lv) { return Object.values(this.load().words).filter(w => w.lv === lv); },
  count() { return Object.keys(this.load().words).length; },
  inject(w) { const m = Data.wmap[w.lv]; if (m && !m.has(w.w)) { m.set(w.w, w); const c = Data.cache['data/words-' + w.lv + '.json']; if (c) c.then(list => list.push(w)).catch(() => {}); Data.lex = null; } },
  merge(remote) { const d = this.load(); let changed = false; for (const k in (remote && remote.words) || {}) if (!d.words[k]) { d.words[k] = remote.words[k]; this.inject(d.words[k]); changed = true; } if (changed) writeLS('my', d); return changed; },
  add(w) { const d = this.load(); d.words[w.w.toLowerCase()] = w; this.inject(w); Store.save('my'); Store.srs[w.lv][w.w] = [today(), 0, 2.5, 0, 0, Date.now()]; Store.save('srs-' + w.lv); },
  /* AI に 1 語を調べてもらう。context はその語が出てきた文 (なくてもよい) */
  async ask(raw, context) {
    const lv = Store.p.level;
    const it = Gen.parse(await AI.ask('You are a lexicographer writing one dictionary card for a Japanese learner of English (CEFR ' + lv + ').\nWord or phrase: "' + raw + '"' + (context ? '\nIt appeared in this sentence: "' + context + '"\nExplain the sense used in that sentence.' : '') + '\nIf it is an inflected form, use the dictionary form as the headword. If it is not a real English word or phrase, return {"error":true}.\nReturn ONLY one JSON object, no code fences: {"w": headword, "pos": one of n v adj adv prep conj pron det int phr idiom, "ipa": American IPA between slashes, "ja": concise Japanese meaning (1-3 senses, the relevant one first), "ex": one natural example sentence of 8-16 words using the headword, "exja": faithful natural Japanese translation of the example, "nt": one short usage note in Japanese (collocation, register or a common mistake), or ""}', { modelTier: 'default' }));
    const str = v => typeof v === 'string' && v.trim().length > 0;
    if (it.error || !str(it.w) || !str(it.ja) || !str(it.ex) || !str(it.exja) || it.w.length > 60) throw new Error('format');
    const w = { w: it.w.trim(), pos: POS[it.pos] ? it.pos : 'phr', ja: it.ja.trim(), ex: it.ex.trim(), exja: it.exja.trim(), lv, f: 3, my: true };
    if (str(it.ipa)) w.ipa = it.ipa.trim(); if (str(it.nt)) w.nt = it.nt.trim();
    return w;
  }
};
