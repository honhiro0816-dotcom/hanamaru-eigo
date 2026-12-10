'use strict';
/* 起動、メニュー、ページ切り替え */

const NAV = [
  ['home', 'ホーム', 'home'], ['words', '単語', 'cards'], ['grammar', '文法', 'pencil'], ['listen', 'リスニング', 'ear'],
  ['read', 'リーディング', 'book'], ['sound', '発音', 'wave'], ['speak', '話す・書く', 'chat'], ['stats', '記録', 'chart']
];
const TABS = [['home', 'ホーム', 'home'], ['words', '単語', 'cards'], ['grammar', '文法', 'pencil'], ['skills', 'スキル', 'grid'], ['stats', '記録', 'chart']];
const SKILL_ROUTES = ['listen', 'read', 'sound', 'speak', 'skills'];

const App = {
  idx: null, keys: null, route: 'home',
  go(r) { if (location.hash.slice(1) === r) this.render(); else location.hash = r; },
  parse() {
    const raw = location.hash.replace(/^#/, '') || 'home';
    const i = raw.indexOf('-'); const view = i < 0 ? raw : raw.slice(0, i), id = i < 0 ? null : raw.slice(i + 1);
    return Object.prototype.hasOwnProperty.call(Views, view) && typeof Views[view] === 'function' ? { view, id } : { view: 'home', id: null };
  },
  render() {
    Sound.stop(); Mic.halt(); if (typeof Rec !== 'undefined') Rec.stopAll(); this.keys = null; if (Sheet.isOpen) Sheet.close();
    Store.rollDay();
    const { view, id } = this.parse(); this.route = view;
    const outer = document.getElementById('main'); outer.scrollTop = 0;
    /* 画面ごとに新しい入れ物を作る。前の画面の読み込みや AI の返事が遅れて届いても、いまの画面を上書きしない */
    const main = h('div', { class: 'view-host' }); outer.replaceChildren(main);
    this.nav();
    try { Views[view](main, id); } catch (e) { console.error(e); main.replaceChildren(h('div', { class: 'wrap' }, h('div', { class: 'card empty' }, 'この画面を表示できませんでした。ホームに戻ってやり直してください。'), h('button', { class: 'btn', onclick: () => App.go('home') }, 'ホームへ'))); }
  },
  nav() {
    const due = SRS.dueCount(), cur = ['placement', 'exam', 'retry', 'guide', 'review'].includes(this.route) ? 'home' : this.route === 'check' ? 'stats' : this.route;
    const mk = (items, mobile) => items.map(([r, t, ic]) => {
      const on = r === cur || (mobile && r === 'skills' && SKILL_ROUTES.includes(cur));
      return h('button', { class: 'nav-btn k-' + r, 'aria-current': on ? 'page' : null, onclick: () => App.go(r) }, icon(ic), h('span', null, t), r === 'words' && due ? h('span', { class: 'badge', 'aria-label': '復習 ' + due + ' 語' }, due > 99 ? '99+' : due) : null);
    });
    const brand = h('div', { class: 'brand' }, (() => { const s = hanamaru(false); s.style.color = 'var(--red)'; return s; })(), 'はなまる英語');
    document.getElementById('side').replaceChildren(brand, ...mk(NAV, false), h('div', { class: 'side-foot' }, h('span', null, 'いまのレベル ', h('b', { class: 'en' }, Store.p.level), ' ', LEVEL_INFO[Store.p.level].name), h('span', null, Cloud.on ? '記録はアカウントに保存中' : '記録はこの端末に保存中')));
    document.getElementById('tabs').replaceChildren(...mk(TABS, true));
  },
  /* quiet: 保存のついでに取り込んだとき。操作の最中かもしれないので、記録画面は描き直さない */
  onSync(changed, quiet) { this.nav(); if (changed && (quiet ? ['home', 'skills'] : ['home', 'stats', 'skills']).includes(this.route)) this.render(); },
  async start() {
    Store.load(); Sound.init(); Mic.init(); AI.init();
    const main = document.getElementById('main');
    main.replaceChildren(h('div', { class: 'wrap' }, h('div', { class: 'empty' }, h('span', { class: 'spinner' }))));
    try { this.idx = await Data.index(); }
    catch (e) { main.replaceChildren(h('div', { class: 'wrap' }, h('div', { class: 'card empty' }, '教材の一覧を読み込めませんでした。通信を確認して、ページを開き直してください。'))); return; }
    window.addEventListener('hashchange', () => this.render());
    document.addEventListener('keydown', e => {
      if (e.isComposing || e.keyCode === 229) return; // 日本語変換の確定 Enter は送信にしない
      if (e.key === 'Escape' && Sheet.isOpen) { Sheet.close(); return; }
      if (!this.keys || e.metaKey || e.ctrlKey || e.altKey || Sheet.isOpen) return;
      const tag = (e.target && e.target.tagName) || '';
      if ((tag === 'INPUT' || tag === 'TEXTAREA') && e.key !== 'Enter') return;
      if (tag === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) return;
      this.keys(e);
    });
    document.addEventListener('visibilitychange', () => { if (!document.hidden && Cloud.col && Date.now() - (Cloud.last || 0) > 60000) Cloud.sync(); if (document.hidden) for (const d of DOCS) if (Cloud.timers[d]) { clearTimeout(Cloud.timers[d]); Cloud.timers[d] = null; Cloud.flush(d, true); } });
    window.addEventListener('pagehide', () => { if (Store._tt) { clearTimeout(Store._tt); Store._tt = null; writeLS('profile', Store.p); } });
    /* 同じブラウザの別のタブで進めた分を取り込む */
    window.addEventListener('storage', e => { if (!e.key || !e.key.startsWith(LS) || !e.newValue) return; const name = e.key.slice(LS.length); if (!DOCS.includes(name)) return; try { Store.merge(name, JSON.parse(e.newValue)); this.nav(); } catch (x) {} });
    this.render();
    Cloud.init();
  }
};
App.start();
