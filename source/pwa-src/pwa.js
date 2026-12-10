/* オフライン版:保存の登録と、記録の書き出し・読み込み */
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
(function () {
  const PRE = 'hanamaru:';
  const dump = () => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.indexOf(PRE) === 0) o[k] = localStorage.getItem(k); } return o; };
  const save = () => {
    const d = new Date(), name = 'hanamaru-' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + '.json';
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'hanamaru', v: 1, data: dump() })], { type: 'application/json' })); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast('記録を書き出しました');
  };
  const load = (file, box) => {
    const r = new FileReader();
    r.onload = () => {
      let j = null; try { j = JSON.parse(r.result); } catch (e) {}
      if (!j || j.app !== 'hanamaru' || !j.data || typeof j.data !== 'object') { toast('このファイルは読み込めません'); return; }
      box.replaceChildren(h('div', { class: 'fb ng' }, h('div', { class: 'fb-h' }, '今の記録を、このファイルの内容で置きかえますか?'), h('div', { class: 'small' }, 'このスマホに今ある記録は消えます。'), h('div', { class: 'row' },
        h('button', { class: 'btn small', onclick: () => { Object.keys(dump()).forEach(k => localStorage.removeItem(k)); Object.keys(j.data).forEach(k => { if (k.indexOf(PRE) === 0 && typeof j.data[k] === 'string') localStorage.setItem(k, j.data[k]); }); location.reload(); } }, '置きかえる'),
        h('button', { class: 'btn small ghost', onclick: () => box.replaceChildren() }, 'やめる'))));
    };
    r.readAsText(file);
  };
  const orig = Views.stats;
  Views.stats = function (root, id) {
    orig.call(this, root, id);
    const wrap = root.querySelector('.wrap') || root, box = h('div');
    const inp = h('input', { type: 'file', accept: 'application/json,.json', hidden: true }); inp.onchange = () => { if (inp.files[0]) load(inp.files[0], box); inp.value = ''; };
    wrap.appendChild(h('div', { class: 'card' },
      h('h2', {}, '記録のバックアップ'),
      h('p', { class: 'small' }, '記録はこのスマホの中だけに保存されています。機種変更や故障に備えて、ときどきファイルに書き出しておくと安心です。'),
      h('div', { class: 'row' }, h('button', { class: 'btn small', onclick: save }, 'ファイルに書き出す'), h('button', { class: 'btn small ghost', onclick: () => inp.click() }, 'ファイルから読み込む')),
      inp, box));
  };
})();

/* マイク:ブラウザの音声認識を使う(対応している機種だけボタンが出る) */
(function () {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR || window.claude) return;
  const cbs = {}; let rec = null;
  const shim = {
    onPartial(f) { cbs.p = f; }, onFinal(f) { cbs.f = f; }, onState(f) { cbs.s = f; },
    start() {
      return new Promise((res, rej) => {
        let started = false;
        try { rec = new SR(); } catch (e) { rej({ code: 'not_granted' }); return; }
        rec.lang = Sound.lang; rec.interimResults = true; rec.continuous = false;
        rec.onstart = () => { started = true; cbs.s({ state: 'listening' }); res(); };
        rec.onresult = e => { let fin = '', mid = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript; if (e.results[i].isFinal) fin += t; else mid += t; } if (fin) cbs.f({ text: fin.trim() }); else if (mid) cbs.p({ text: mid.trim() }); };
        rec.onerror = e => {
          const c = e && e.error;
          if (c === 'network') toast('この機種の音声認識は通信が必要です。文字入力で続けられます');
          if (!started) rej({ code: c === 'not-allowed' || c === 'service-not-allowed' ? 'not_granted' : c });
        };
        rec.onend = () => { if (started) cbs.s({ state: 'idle' }); };
        try { rec.start(); } catch (e) { rej(e); }
      });
    },
    stop() { try { if (rec) rec.stop(); } catch (e) {} return Promise.resolve(); }
  };
  const init = Mic.init; Mic.init = function () { init.call(this); this.attach(shim); };
})();

/* フォントを端末に保存する(初回からオフラインでも同じ書体で表示するため) */
(function () {
  if (!('serviceWorker' in navigator) || !window.caches) return;
  const keep = async () => {
    try {
      const c = await caches.open('hanamaru-fonts');
      const css = Array.from(document.querySelectorAll('link[rel=stylesheet]')).map(l => l.href).filter(u => /fonts\.googleapis\.com/.test(u));
      const used = performance.getEntriesByType('resource').map(e => e.name).filter(u => /fonts\.gstatic\.com/.test(u));
      for (const u of css.concat(used)) { if (await c.match(u)) continue; try { const r = await fetch(u, { mode: 'cors' }); if (r.ok) await c.put(u, r); } catch (e) {} }
    } catch (e) {}
  };
  navigator.serviceWorker.ready.then(() => { setTimeout(keep, 4000); setTimeout(keep, 40000); });
  let had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) toast('新しい版を保存しました。開き直すと反映されます'); had = true; });
})();

/* ホーム画面への追加の案内 */
(function () {
  const KEY = 'hanamaru-pwa:hint';
  const standalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  let ask = null; window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; if (App.route === 'home') App.render(); });
  const home = Views.home;
  Views.home = function (root, id) {
    const r = home.call(this, root, id);
    const add = () => {
      if (standalone() || localStorage.getItem(KEY) || root.querySelector('.pwa-hint')) return;
      const wrap = root.querySelector('.wrap'); if (!wrap) return;
      const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
      const card = h('div', { class: 'card stack pwa-hint' },
        h('h2', { class: 'h-sec' }, 'ホーム画面に追加すると、電波がなくても使えます'),
        h('p', { class: 'small' }, ask ? '下のボタンで、アプリとして入れられます。' : ios ? 'Safari の共有ボタン(四角から矢印が出ている印)を押し、「ホーム画面に追加」を選んでください。' : 'ブラウザのメニューから「アプリをインストール」または「ホーム画面に追加」を選んでください。'),
        h('div', { class: 'row' },
          ask ? h('button', { class: 'btn small', onclick: () => { const a = ask; ask = null; a.prompt(); card.remove(); } }, 'アプリとして入れる') : null,
          h('button', { class: 'btn small ghost', onclick: () => { localStorage.setItem(KEY, '1'); card.remove(); } }, '今後は表示しない')));
      wrap.appendChild(card);
    };
    if (r && r.then) r.then(add); else add();
    setTimeout(add, 600);
    return r;
  };
})();
