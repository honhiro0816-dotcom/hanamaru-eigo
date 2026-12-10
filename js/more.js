'use strict';
/* 追加の機能: 録音して聞き比べる、役になって話す、模範解答つき英作文、おさらい、週の目標、進み具合、記録の持ち運び */

/* ---------- 録音して聞き比べる ---------- */
const Rec = { ok: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder), live: new Set(),
  /* 画面を移るとき・次のせりふへ進むときに、録音中のマイクを放す */
  stopAll() { this.live.forEach(f => { try { f(); } catch (e) {} }); this.live.clear(); } };
function recBtn() {
  if (!Rec.ok) return null;
  let url = null, mr = null, busy = false;
  const play = h('button', { class: 'icon-btn s', type: 'button', hidden: true, 'aria-label': '自分の声を聞く', title: '自分の声を聞く', onclick: () => { Sound.stop(); try { new Audio(url).play().catch(() => {}); } catch (e) {} } }, icon('play'));
  const b = h('button', { class: 'icon-btn s rec', type: 'button', 'aria-label': '自分の声を録音する', title: '自分の声を録音する' }, h('span', { class: 'rec-dot' }));
  b.onclick = async () => {
    if (mr && mr.state === 'recording') { mr.stop(); return; }
    if (busy) return; busy = true;
    Sound.stop(); Rec.stopAll(); let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch (e) { busy = false; toast('マイクを使えませんでした。マイクの使用を許可してください'); return; }
    busy = false;
    const off = () => stream.getTracks().forEach(t => t.stop());
    if (!b.isConnected) { off(); return; }
    const chunks = []; let rec, timer;
    try { rec = new MediaRecorder(stream); } catch (e) { off(); toast('この機種では録音できません'); return; }
    const halt = () => { if (rec.state === 'recording') rec.stop(); else off(); };
    rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    rec.onstop = () => {
      clearTimeout(timer); Rec.live.delete(halt); off(); b.classList.remove('on'); b.setAttribute('aria-label', '自分の声を録音する');
      if (!chunks.length) return;
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType || 'audio/webm' })); play.hidden = false;
    };
    try { rec.start(); } catch (e) { off(); toast('この機種では録音できません'); return; }
    mr = rec; Rec.live.add(halt); b.classList.add('on'); b.setAttribute('aria-label', '録音を止める');
    timer = setTimeout(halt, 60000);
  };
  return h('span', { class: 'rec-wrap' }, b, play);
}

/* ---------- 役になって話す ---------- */
async function rolePlay(root) {
  loading(root);
  let all; try { all = (await Data.listening()).filter(x => !x.lines.every(l => l.sp === x.lines[0].sp)); } catch (e) { return root.isConnected && loadFail(root); }
  if (!root.isConnected) return;
  let lv = Views._rlv || P().level;
  const roleName = (it, sp) => { const l = it.lines.find(x => x.sp === sp); return (l && l.role) || sp; };
  const list = () => {
    Views._rlv = lv;
    const xs = all.filter(x => x.lv === lv);
    root.replaceChildren(h('div', { class: 'wrap' }, pageHead('役になって話す', '会話の片方の役になり、相手の声に続けて自分のせりふを言います。', 'speak'),
      levelChips(lv, L => { lv = L; list(); }),
      xs.length ? h('div', { class: 'list' }, xs.map((x, i) => h('button', { class: 'item', onclick: () => pick(x) }, h('span', { class: 'item-n' }, i + 1), h('span', null, h('div', { class: 'item-t' }, x.title), h('div', { class: 'item-d en' }, x.titleEn)), icon('right'))))
        : h('div', { class: 'card empty' }, 'このレベルの会話はまだありません。')));
  };
  const pick = it => {
    root.replaceChildren(h('div', { class: 'wrap' }, h('div', { class: 'stack-s' }, h('button', { class: 'back', onclick: list }, icon('left'), '戻る'), h('h1', { class: 'h-page' }, it.title)),
      h('p', null, it.scene),
      h('div', { class: 'card stack' }, h('h2', { class: 'h-sec' }, 'どちらの役をやりますか?'),
        h('div', { class: 'grid2' }, ['A', 'B'].map(sp => h('button', { class: 'btn', onclick: () => run(it, sp, false) }, roleName(it, sp) + ' の役'))),
        h('p', { class: 'small muted' }, 'はじめは英文を見ながら。慣れたら、終わった後に「英文を隠して」もう一度やってみましょう。'))));
  };
  const run = (it, me, hide) => {
    let i = 0, token = 0;
    const log = h('div', { class: 'lines' }), panel = h('div', { class: 'stack' }), bar = h('i');
    root.replaceChildren(h('div', { class: 'session' },
      h('div', { class: 's-top' }, h('button', { class: 'icon-btn s', 'aria-label': 'やめる', onclick: () => { token++; Sound.stop(); Rec.stopAll(); pick(it); } }, icon('x')), h('div', { class: 'bar red' }, bar), h('span', { class: 'small muted num' }, '')),
      log, panel));
    const say = k => ({ text: it.lines[k].en, voice: VOICE[it.lines[k].sp] });
    const pushLog = k => { const l = it.lines[k]; log.appendChild(h('div', { class: 'line ' + (l.sp === 'B' ? 'b' : 'a') }, h('span', { class: 'who' }, l.sp), h('div', null, h('div', { class: 'en' }, l.en), h('div', { class: 'ja' }, l.ja)), h('span'))); };
    const next = () => { Rec.stopAll(); pushLog(i); i++; step(); };
    function step() {
      const my = ++token; bar.style.width = (i / it.lines.length * 100) + '%';
      if (i >= it.lines.length) {
        P().today.sp = (P().today.sp || 0) + 1; Store.addXp(15); Store.saveP();
        panel.replaceChildren(doneBox('最後まで話せました', [h('p', { class: 'small muted' }, '+15 XP。役を入れ替えたり、英文を隠したりして、もう一度やると力がつきます。')],
          [h('button', { class: 'btn', onclick: () => run(it, me === 'A' ? 'B' : 'A', hide) }, '役を入れ替える'), h('button', { class: 'btn', onclick: () => run(it, me, !hide) }, hide ? '英文を見ながら' : '英文を隠して'), h('button', { class: 'btn primary', onclick: list }, '終わる')]));
        panel.scrollIntoView({ block: 'end' }); return;
      }
      const l = it.lines[i];
      if (l.sp !== me) {
        panel.replaceChildren(h('div', { class: 'card stack-s' }, h('div', { class: 'small muted' }, '相手 (' + (l.role || l.sp) + ') が話しています'), h('div', { class: 'en', style: { fontSize: '1.15rem' } }, l.en), h('div', { class: 'small muted' }, l.ja),
          h('div', { class: 'row' }, h('button', { class: 'btn small ghost tts-only', onclick: () => Sound.lines([say(i)]) }, icon('speaker'), 'もう一度聞く'), h('button', { class: 'btn small', onclick: () => { if (my === token) { Sound.stop(); next(); } } }, '次へ'))));
        if (Sound.ok) Sound.lines([say(i)]).then(ok => { if (ok && my === token && panel.isConnected) setTimeout(() => { if (my === token && panel.isConnected) next(); }, 350); });
      } else {
        const out = h('div'), en = h('div', { class: 'en', style: { fontSize: '1.15rem' } }, l.en);
        const show = h('button', { class: 'btn small ghost', onclick: () => { en.hidden = false; show.hidden = true; } }, '英文を見る');
        if (hide) en.hidden = true; else show.hidden = true;
        panel.replaceChildren(h('div', { class: 'card stack-s your-turn' }, h('b', null, 'あなたの番です (' + (l.role || l.sp) + ')'), h('div', null, l.ja), en, out,
          h('div', { class: 'row' }, show, h('button', { class: 'icon-btn s tts-only', 'aria-label': 'お手本を聞く', title: 'お手本を聞く', onclick: () => Sound.lines([say(i)]) }, icon('speaker')),
            micBtn(t => { const d = diffView(l.en, t); en.hidden = false; show.hidden = true; out.replaceChildren(h('div', { class: 'small muted' }, '伝わった割合 ' + Math.round(d.score * 100) + '%'), d.el); }, null, 'icon-btn s'),
            recBtn(), h('button', { class: 'btn small primary grow', onclick: () => { if (my === token) next(); } }, '言えた。次へ'))));
      }
      panel.scrollIntoView({ block: 'end' });
    }
    step();
  };
  list();
}

/* ---------- 英作文の気づきチェック: よくある誤りだけを機械的に探す (見逃しも、まれに誤検出もある) ---------- */
const ing = v => (/[^e]e$/.test(v) ? v.slice(0, -1) : v) + 'ing';
const prevW = m => (m.input.slice(0, m.index).trim().split(/\s+/).pop() || '').toLowerCase().replace(/[^a-z']/g, '');
const AUX = /^(if|wish|had|have|has|saw|see|sees|watch|watched|hear|heard|do|does|did|can|could|will|would|should|must|may|might|to|let|lets|make|makes|made|help|helps|helped|don't|doesn't|didn't|won't|can't)$/;
const LINT = [
  [/(^|[a-z]{2}[.!?] +)([a-z])/g, m => /^i[A-Z]/.test(m.input.slice(m.index + m[0].length - 1, m.index + m[0].length + 1)) ? null : '文の最初は大文字にします: 「' + m[0].trim().slice(-12) + '…」', 'cap'],
  [/(^|\s)i(?=\s|'|$)/g, () => '「私」の I は、文の途中でもいつも大文字です。', 'i'],
  [/\ba ([aeio]\w*)/gi, m => /^(one|once|uni|use|usu|eu|ewe)/i.test(m[1]) || (m[0][0] === 'A' && m.index > 0 && !/[.!?]["')]?\s+$/.test(m.input.slice(0, m.index))) ? null : '母音の音で始まる語の前は an です: a ' + m[1] + ' → an ' + m[1]],
  [/\ban ([b-df-gj-np-tv-z]\w*)/gi, m => m[1].length === 1 || /^[A-Z]{2,}/.test(m[1]) || /^(hour|honest|honor|heir)/i.test(m[1]) ? null : '子音の音で始まる語の前は a です: an ' + m[1] + ' → a ' + m[1]],
  [/(?:^|[.!?,]\s+|\b(?:and|but|because|so)\s+)(he|she|it)\s+(go|like|want|have|do|live|work|play|study|need|make|take|come|get|know|think|say|love|eat|drink|watch|use|feel|look|speak|teach|help|enjoy)\b(?!\w)/gi, m => '主語が ' + m[1].toLowerCase() + ' で現在のことなら、動詞に s が付きます: ' + m[1] + ' ' + m[2] + ' → ' + ({ have: 'has', do: 'does', go: 'goes', study: 'studies', watch: 'watches', teach: 'teaches' }[m[2].toLowerCase()] || m[2] + 's')],
  [/\b(am|is|are|was|were)\s+(agree|think|want|go|have|know|study|understand)\b(?![\w-])/gi, m => /^(do|did|does|done)$/.test(prevW(m)) ? null : 'be 動詞と動詞の原形は並べません: ' + m[0] + ' → ' + m[2] + ' (進行形なら ' + m[1] + ' ' + ing(m[2]) + ')'],
  [/\b(informations|advices|furnitures|homeworks|equipments|knowledges|luggages|baggages|feedbacks|sceneries|evidences|softwares)\b/gi, m => m[1] + ': この名詞は数えられないので、s を付けません。'],
  [/\b(didn't|did not|doesn't|does not|don't|do not)\s+(went|saw|came|had|took|made|got|ate|said|bought|did|was|were|gave|found|knew|thought)\b/gi, m => m[1] + ' の後は動詞の原形です: 「' + m[0] + '」'],
  [/\b(doesn't|does not)\s+(\w+[^s\W]s)\b/gi, m => /^(miss|pass|discuss|focus|guess|cross|press|kiss|toss|dress|stress|express|address|access|process|impress|possess|witness|always|sometimes|perhaps|this|his|its|us|yes|as|plus|thus|besides|nowadays|afterwards|towards|upstairs|downstairs|overseas|regardless)$/i.test(m[2]) ? null : m[1] + ' の後は原形です (s は付けません): 「' + m[0] + '」'],
  [/\b(to)\s+(went|came|took|ate|bought|gave|knew|saw)\b/gi, m => /^(went|used|listened|talked|spoke|belonged|wrote|replied|said|got|came)$/.test(prevW(m)) || /[,.]$/.test(m.input.slice(0, m.index).trim()) ? null : 'to の後は動詞の原形です: 「' + m[0] + '」'],
  [/\bmore (older|younger) than\b/gi, m => m[1] + ' はそれだけで比較級です。more は要りません。'],
  [/\b(am|is|are) live (in|at|with|near)\b/gi, m => 'be 動詞と動詞の原形は並べません: ' + m[1] + ' live → live'],
  [/\bmore (better|easier|bigger|smaller|faster|cheaper|harder|happier|worse)\b/gi, m => m[1] + ' はそれだけで比較級です。more は要りません。'],
  [/(?:^|[.!?]\s+)(people|children|they|we)\s+(is|was|has|does)\b/gi, m => m[1] + ' は複数扱いです: 「' + m[1] + ' ' + m[2] + '」'],
  [/\b(everyone|everybody|someone|somebody|each of \w+|every \w+)\s+(are|were|have|do)\b/gi, m => AUX.test(prevW(m)) ? null : m[1] + ' は単数扱いです: 「' + m[0] + '」'],
  [/\bdiscuss(ed|es|ing)? about\b/gi, () => 'discuss は about を付けず、すぐ後に話題を置きます: discuss the plan'],
  [/\b(explain|explained|tell|suggest|suggested|recommend|recommended)\s+(me|him|her|us|them)\s+(to|that|about|the|a|how|why)\b/gi, m => /^tell/i.test(m[1]) || (/^recommend/i.test(m[1]) && /^to$/i.test(m[3])) ? null : m[1] + ' の直後に人は置けません: explain it to me / suggest that he ...'],
  [/\bgo(es|ing)? to (home|there|here|abroad|upstairs)\b(?! (?:of|for|to)\b)/gi, m => m[2] + ' の前に to は要りません: go ' + m[2]],
  [/\b(went|come|came|get|got) to (home|there|here|abroad)\b/gi, m => m[2] + ' の前に to は要りません: ' + m[1] + ' ' + m[2]],
  [/\bin (last|next|this|every) (week|month|year|morning|night|weekend|summer|winter|spring|fall)\b(?!')/gi, m => m[1] + ' ' + m[2] + ' の前に in は要りません。'],
  [/\b(enjoy|enjoyed|finish|finished|avoid|consider|practice|practiced|suggest)\s+to\s+\w+/gi, m => m[1] + ' の後の動詞は to ではなく ing 形です: 「' + m[0] + '」'],
  [/\blook(s|ed|ing)? forward to (see|meet|hear|work|visit|receive|talk|get|join|speak)\b(?!\w)/gi, m => 'look forward to の後は ing 形です: to ' + ing(m[2])],
  [/\balmost (people|students|japanese|companies|children)\b/gi, m => 'almost は名詞を直接修飾できません: most ' + m[1] + ' / almost all ' + m[1]],
  [/\b(depend|depends|depended) of\b/gi, () => 'depend の後は on です: depend on'],
  [/\b(married|marry) with\b(?! (?:(?:a|an|one|two|three|four|five|six|no|\d+) )?(?:young |small |grown |little )?(?:child|children|kid|kids|son|sons|daughter|daughters|baby|babies)\b)/gi, () => '「〜と結婚する」は marry + 人、または be married to + 人 です。'],
  [/\bdifferent with\b/gi, () => '「〜と違う」は different from です。'],
  [/\bcan able to\b/gi, () => 'can と be able to は一緒に使いません。どちらか 1 つにします。'],
  [/\b(?:I|we|they|you) very (like|love|enjoy|want|agree)\b/gi, m => 'very は動詞を直接強められません: really ' + m[1] + ' / ' + m[1] + ' ... very much'],
  [/\b(many|few|several) (information|advice|money|time|water|homework|furniture|luggage|traffic|work|news)\b/gi, m => m[2] + ' は数えられない名詞です: ' + ({ many: 'much / a lot of', few: 'little', several: 'some' })[m[1].toLowerCase()] + ' ' + m[2]],
  [/(?:^|[.!?]\s+)(he|she|it) (were)\b/gi, m => '主語と be 動詞が合っていません: 「' + m[1] + ' ' + m[2] + '」'],
  [/ {2,}/g, () => '語と語の間の空白が 2 つ以上あります。', 'sp'],
  [/[A-Za-z] +[,.!?](?!\.)/g, () => 'コンマやピリオドの前に空白は入れません。', 'punc'],
   [/[,.!?][A-Za-z]/g, m => { const a = m.input.slice(0, m.index + 1).split(/\s/).pop(), b = m.input.slice(m.index + 1).split(/\s/)[0]; if (/@|\.\.|^www\b|^https?:/i.test(a + b) || /^(?:Ph\.D|[A-Za-z]\.[A-Za-z])\.?$/.test((a + b).replace(/[,;:!?)]+$/, '')) || /\.(com|org|net|jp|io|uk|edu)\b/i.test(a + b)) return null; return /\d/.test(m[0]) ? null : 'コンマやピリオドの後には空白を 1 つ入れます: 「' + m[0] + '」'; }, 'punc2'],
  [/\b(\w+) \1\b/gi, m => /^(that|had|her|very|so|no|bye|ha|is|one|two|three|four|five|six|seven|eight|nine|zero|oh|really|long|much|many)$/i.test(m[1]) ? null : '同じ語が続いています: 「' + m[0] + '」']
];
function lint(text) {
  const out = [], seen = new Set();
  /* a.m. / U.S. / Mr. などの略語のピリオドは、文の終わりと取り違えないよう先に隠す */
  const t = text.replace(/[’‘]/g, "'").replace(/\b(?:[A-Za-z]\.){2,}/g, m => m.replace(/\./g, '·')).replace(/\b(Mr|Mrs|Ms|Dr|Prof|St|vs|etc|No)\./g, '$1·');
  for (const [re, msg, once] of LINT) {
    re.lastIndex = 0; let m, n = 0;
    while ((m = re.exec(t)) && n < 3) { if (!m[0]) { re.lastIndex++; continue; } const s = msg(m); if (!s) continue; const key = once || s; if (seen.has(key)) continue; seen.add(key); out.push(s); n++; if (once) break; }
  }
  const last = t.trim().split(/\n/).pop();
  if (last.split(/\s+/).length >= 6 && !/[.!?"')·:]\s*$/.test(last)) out.push('最後の文の終わりに、ピリオドなどの記号がありません。');
  return out.slice(0, 8);
}

/* ---------- 英作文 (模範解答つき) ---------- */
async function essay(root) {
  loading(root);
  let W; try { W = await Data.json('data/writing.json'); } catch (e) { return root.isConnected && loadFail(root); }
  if (!root.isConnected) return;
  let lv = Views._wlv || P().level;
  const list = () => {
    Views._wlv = lv;
    const xs = W.filter(x => x.lv === lv), wr = P().wr || {};
    root.replaceChildren(h('div', { class: 'wrap' }, pageHead('英作文', 'お題を読んで自分で書き、模範解答と見比べて自分で採点します。', 'speak'),
      levelChips(lv, L => { lv = L; list(); }),
      h('div', { class: 'list' }, xs.map((x, i) => h('button', { class: 'item', onclick: () => open(x) }, h('span', { class: 'item-n' }, i + 1), h('span', null, h('div', { class: 'item-t' }, x.title), h('div', { class: 'item-d' }, x.len)), wr[x.id] ? doneMark() : icon('right'))))));
  };
  const open = (x, keep) => {
    const ta = h('textarea', { class: 'field', id: 'essay-in', rows: '7', spellcheck: 'false', placeholder: '英語で書いてください', 'aria-label': '英作文' }); ta.value = keep || '';
    const go = h('button', { class: 'btn primary grow', onclick: () => { const t = ta.value.trim(); if (!t) { toast('まず自分で書いてみましょう'); ta.focus(); return; } compare(x, t); } }, '模範解答と見比べる');
    root.replaceChildren(h('div', { class: 'wrap' }, h('div', { class: 'stack-s' }, h('button', { class: 'back', onclick: list }, icon('left'), '戻る'), h('h1', { class: 'h-page' }, x.title)),
      h('div', { class: 'card stack-s' }, h('div', { class: 'row' }, h('span', { class: 'lv' }, x.lv), h('span', { class: 'small muted' }, '目安: ' + x.len)), h('p', { class: 'body' }, x.task)),
      x.hints && x.hints.length ? h('details', { class: 'card' }, h('summary', null, '使える表現を見る'), h('div', { class: 'stack-s', style: { marginTop: '10px' } }, x.hints.map(t => h('div', { class: 'en' }, t)))) : null,
      ta, h('div', { class: 'row' }, go),
      h('p', { class: 'small muted' }, '辞書を引かずに、知っている言葉で書くのがこつです。完璧でなくて構いません。')));
    document.getElementById('main').scrollTop = 0;
  };
  const compare = (x, text) => {
    const box = (label, items) => items && items.length ? h('div', { class: 'stack-s' }, h('div', { class: 'small muted' }, label), items.map(t => h('label', { class: 'chk' }, h('input', { type: 'checkbox' }), h('span', null, t)))) : null;
    const rate = s => { P().wr = P().wr || {}; const prev = P().wr[x.id]; P().wr[x.id] = { s: Math.max(s, prev ? prev.s : 0), t: Date.now() }; P().today.sp = (P().today.sp || 0) + 1; Store.addXp(15); Store.saveP(); toast('+15 XP'); list(); };
    root.replaceChildren(h('div', { class: 'wrap' }, h('div', { class: 'stack-s' }, h('button', { class: 'back', onclick: () => open(x, text) }, icon('left'), '書き直す'), h('h1', { class: 'h-page' }, x.title)),
      h('div', { class: 'card stack-s' }, h('div', { class: 'row between' }, h('h2', { class: 'h-sec' }, 'あなたの文'), h('span', { class: 'small muted num' }, text.split(/\s+/).filter(Boolean).length + ' 語')), h('div', { class: 'en pre' }, text)),
      (hits => h('div', { class: 'card stack-s' }, h('h2', { class: 'h-sec' }, '気づきチェック'),
        hits.length ? hits.map(t => h('div', { class: 'hint-line' }, icon('bulb'), h('span', null, t))) : h('div', { class: 'small' }, 'よくある形の誤りは見つかりませんでした。'),
        h('p', { class: 'small muted' }, '機械が探せるのは、冠詞や動詞の形など、よくある誤りの一部だけです。見逃しや、まれに見当違いの指摘もあります。')))(lint(text)),
      h('div', { class: 'card stack-s' }, h('div', { class: 'row between' }, h('h2', { class: 'h-sec' }, '模範解答'), spk(x.model)), h('div', { class: 'en pre' }, x.model),
        h('details', null, h('summary', { class: 'small' }, '日本語訳を見る'), h('p', { class: 'small', style: { marginTop: '6px' } }, x.modelJa))),
      h('div', { class: 'card stack' }, h('h2', { class: 'h-sec' }, '自分で採点する'), box('内容', x.check), box('英語', x.points),
        h('p', { class: 'small muted' }, '模範解答は 1 つの例です。違う言い方でも、意味が伝わり、上の点を守れていれば正解です。'),
        h('button', { class: 'btn ghost ai-only', onclick: () => AI.explain('英作文の課題 (' + x.lv + '): ' + x.task + '\n模範解答: ' + x.model, '次の私の英作文を添削してください。直した文と、理由を日本語で短く教えてください。\n\n' + text) }, icon('bulb'), 'AI 先生に添削してもらう')),
      h('div', { class: 'card stack-s' }, h('b', null, 'どのくらい書けましたか?'),
        h('div', { class: 'grid2' }, h('button', { class: 'btn', onclick: () => rate(40) }, 'むずかしかった'), h('button', { class: 'btn', onclick: () => rate(70) }, 'だいたい書けた'), h('button', { class: 'btn primary', onclick: () => rate(100) }, 'よく書けた')))));
    document.getElementById('main').scrollTop = 0;
  };
  list();
}

/* ---------- おさらい: 終えたレッスンを、日をあけて少しだけ出し直す ---------- */
const Review = {
  IV: [3, 7, 16, 35, 75],
  KINDS: [['g', 'grammar'], ['l', 'listening'], ['rd', 'reading']],
  day(ts) { return Math.floor((ts - new Date().getTimezoneOffset() * 60000) / 864e5); },
  due() {
    const p = P(), t = today(), rv = p.rv || {}, out = [];
    for (const [kind, key] of this.KINDS) for (const x of App.idx[key]) {
      if (!isDone(kind, x.id)) continue;
      const v = rv[kind + '|' + x.id], d = v ? v[1] : this.day(p[kind][x.id].t || 0) + this.IV[0];
      if (d <= t) out.push({ kind, id: x.id, d });
    }
    return out.sort((a, b) => a.d - b.d);
  },
  /* 技能が偏らないよう、種類ごとに古い順で 1 つずつ取る */
  pick(n) { const due = this.due(), out = []; for (let r = 0; out.length < n && r < 4; r++) for (const [kind] of this.KINDS) { const x = due.filter(d => d.kind === kind)[r]; if (x && out.length < n) out.push(x); } return out; },
  async keys(it) {
    const some = (len, n) => shuffle(Array.from({ length: len }, (_, i) => i)).slice(0, n);
    if (it.kind === 'g') { const meta = App.idx.grammar.find(x => x.id === it.id), L = (await Data.grammar(meta.lv)).find(x => x.id === it.id); return L ? some(L.drills.length, 3).map(i => it.id + ':' + i) : []; }
    if (it.kind === 'l') {
      const x = (await Data.listening()).find(y => y.id === it.id); if (!x) return [];
      const ks = some(x.qs.length, 1).map(i => 'L|' + it.id + '|' + i);
      const short = x.lines.map((l, i) => [l, i]).filter(([l]) => { const n = l.en.split(/\s+/).length; return n >= 4 && n <= 14; });
      if (Sound.sure && short.length) ks.push('D|' + it.id + '|' + shuffle(short)[0][1]);
      return ks;
    }
    const x = (await Data.reading()).find(y => y.id === it.id); return x ? some(x.qs.length, 2).map(i => 'R|' + it.id + '|' + i) : [];
  },
  async session(root, onExit) {
    root.replaceChildren(h('div', { class: 'empty' }, h('span', { class: 'spinner' })));
    const items = this.pick(3), drills = [], res = {};
    try { for (const it of items) for (const k of await this.keys(it)) { const d = await Miss.build(k); if (d) { d._k = k; d._it = it.kind + '|' + it.id; d.pre = 'おさらい ・ ' + (d.pre || ''); drills.push(d); } } }
    catch (e) { if (root.isConnected) root.replaceChildren(h('div', { class: 'card empty' }, '問題を読み込めませんでした。')); return; }
    if (!root.isConnected) return;
    if (!drills.length) { root.replaceChildren(h('div', { class: 'session' }, doneBox('おさらいする項目はありません', h('p', { class: 'muted' }, 'レッスンを終えると、3 日後からここに出てきます。'), [h('button', { class: 'btn primary', onclick: onExit }, '戻る')]))); return; }
    runDrills(root, drills, {
      onExit,
      onAnswer: (d, ok) => { const r = res[d._it] || (res[d._it] = { ok: 0, n: 0 }); r.n++; if (ok) r.ok++; else if (d._k.indexOf('|') < 0) { const c = d._k.lastIndexOf(':'); Miss.add(d._k.slice(0, c), +d._k.slice(c + 1)); } else Miss.addKey(d._k); },
      onDone: (pct, right, total, stage) => {
        const p = P(), t = today(); p.rv = p.rv || {};
        for (const k in res) { const v = p.rv[k] || [0, 0], all = res[k].ok === res[k].n; const n = all ? Math.min(v[0] + 1, this.IV.length - 1) : Math.max(0, v[0] - 1); p.rv[k] = [n, t + (all ? this.IV[n] : 2)]; }
        p.today.rv = 1; Store.addXp(10); Store.saveP();
        resultBox(stage, pct, right, total, { passMsg: '+10 XP。覚えていた項目は、次はもっと間をあけて出します。', failMsg: '+10 XP。あやふやだった項目は、2 日後にもう一度出します。', buttons: [h('button', { class: 'btn primary', onclick: onExit }, '終わる')] });
      }
    });
  }
};
Views.review = function (root) { Review.session(root, () => App.go('home')); };

/* ---------- 週の目標とふりかえり ---------- */
const Week = {
  mon(d) { return d - ((new Date(d * 864e5).getUTCDay() + 6) % 7); },
  stat(mon) { const ds = P().days; let n = 0, x = 0; for (let d = mon; d < mon + 7; d++) if (ds[d] && ds[d].x) { n++; x += ds[d].x; } return { n, x }; },
  card() {
    const p = P(), t = today(), mon = this.mon(t), goal = p.goal || 5, s = this.stat(mon), left = mon + 6 - t + ((p.days[t] && p.days[t].x) ? 0 : 1);
    const need = goal - s.n, streak = Store.streak(), doneToday = !!(p.days[t] && p.days[t].x);
    const msg = need <= 0 ? '今週の目標を達成しました。はなまる！' : need > left ? '今週はあと ' + left + ' 日。できる日だけで大丈夫です。' : '目標まであと ' + need + ' 日。';
    const risk = streak > 0 && !doneToday ? '今日 1 つやると ' + (streak + 1) + ' 日連続になります。' : '';
    return h('div', { class: 'card stack-s week' },
      h('div', { class: 'row between' }, h('b', null, '今週 ', h('span', { class: 'num' }, s.n + ' / ' + goal), ' 日'), h('span', { class: 'small muted' }, msg)),
      h('div', { class: 'week-row' }, ['月', '火', '水', '木', '金', '土', '日'].map((w, i) => { const d = mon + i, on = !!(p.days[d] && p.days[d].x); return h('div', { class: 'week-d' + (on ? ' on' : '') + (d === t ? ' now' : '') + (d > t ? ' later' : '') }, h('span', { class: 'week-o' }, on ? hanamaru(false) : null), h('span', null, w)); })),
      risk ? h('div', { class: 'small' }, risk) : null);
  },
  /* 週が替わって最初に開いたときだけ、先週の結果を見せる */
  recap() {
    const p = P(), mon = this.mon(today()); if (p.wk === mon) return null;
    const a = this.stat(mon - 7), b = this.stat(mon - 14);
    if (!a.n && !b.n) { p.wk = mon; return null; }
    const goal = p.goal || 5;
    const say = a.n >= goal ? '目標の ' + goal + ' 日を達成しました。この調子です。' : a.n > b.n ? '前の週より ' + (a.n - b.n) + ' 日多く学べました。' : a.n === 0 ? '先週はお休みでした。今週は 1 日 5 分から、また始めましょう。' : '目標まであと ' + (goal - a.n) + ' 日でした。今週は曜日を決めておくと続けやすくなります。';
    const card = h('div', { class: 'card stack-s' }, h('h2', { class: 'h-sec' }, '先週のふりかえり'),
      h('div', null, '学習した日 ', h('b', { class: 'num' }, a.n), ' 日 (その前の週 ' + b.n + ' 日) ・ ', h('b', { class: 'num' }, a.x), ' XP'), h('div', { class: 'small muted' }, say),
      h('div', { class: 'row' }, h('button', { class: 'btn small', onclick: () => { p.wk = mon; Store.saveP(); card.remove(); } }, '閉じる')));
    return card;
  }
};

/* ---------- 進み具合 ---------- */
function progressCards() {
  const p = P(), I = App.idx, lv = p.level, wr = p.wr || {};
  const part = (key, kind) => { const xs = I[key].filter(x => x.lv === lv); return [xs.filter(x => isDone(kind, x.id)).length, xs.length]; };
  const w = [Math.min(SRS.counts(lv).seen, I.words[lv]), I.words[lv]], wx = (I.writing || []).filter(x => x.lv === lv);
  const rows = [['words', '単語', w, '語'], ['grammar', '文法', part('grammar', 'g'), '課'], ['listen', '聞く', part('listening', 'l'), '本'], ['read', '読む', part('reading', 'rd'), '本']];
  if (wx.length) rows.push(['speak', '書く', [wx.filter(x => wr[x.id]).length, wx.length], '題']);
  const pct = r => r[2][1] ? r[2][0] / r[2][1] : 1, weak = rows.slice().sort((a, b) => pct(a) - pct(b))[0];
  const leftW = w[1] - w[0], days = Math.ceil(leftW / (p.newPerDay || 10)), ni = LEVELS.indexOf(lv) + 1;
  const total = Math.round(levelPct(lv) * 100);
  return [h('div', { class: 'card stack' }, h('h2', { class: 'h-sec' }, lv + ' の進み具合 ', h('span', { class: 'num small muted' }, total + '%')),
    rows.map(r => h('div', { class: 'kv k-' + r[0] }, h('span', null, r[1]), h('div', { class: 'bar' }, h('i', { style: { width: pct(r) * 100 + '%', background: 'var(--k)' } })), h('span', { class: 'num small' }, 'あと ' + (r[2][1] - r[2][0]) + ' ' + r[3]))),
    h('p', { class: 'small muted' }, leftW > 0 ? '単語は 1 日 ' + p.newPerDay + ' 語のペースで、あと約 ' + days + ' 日です。' : 'このレベルの単語は全部出会いました。', ni < LEVELS.length ? ' 全体が 60% を超えると、' + lv + ' の修了テストを受けられます。' : ''),
    pct(weak) < 1 ? h('div', { class: 'row between' }, h('span', { class: 'small' }, 'いちばん進んでいないのは「', h('b', null, weak[1]), '」です。'), h('button', { class: 'btn small', onclick: () => App.go(weak[0] === 'speak' ? 'speak-essay' : weak[0]) }, weak[1] + 'を進める')) : null)];
}

/* ---------- 記録の持ち運び (ファイルまたはコード) ---------- */
const Backup = {
  dump() { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.indexOf(LS) === 0) o[k] = localStorage.getItem(k); } return JSON.stringify({ app: 'hanamaru', v: 1, data: o }); },
  parse(text) {
    let j = null; try { j = JSON.parse(text); } catch (e) {}
    if (!(j && j.app === 'hanamaru' && j.data && typeof j.data === 'object')) return null;
    /* 中身が壊れた記録を入れると画面が出なくなるので、読み込む前に形を確かめる */
    try {
      for (const k in j.data) { if (k.indexOf(LS) !== 0 || !DOCS.includes(k.slice(LS.length))) continue; const v = JSON.parse(j.data[k]); if (!v || typeof v !== 'object') return null; }
      const p = JSON.parse(j.data[LS + 'profile'] || 'null');
      if (p) { if (!LEVELS.includes(p.level)) return null; for (const k of ['days', 'g', 'l', 'rd']) if (!p[k] || typeof p[k] !== 'object' || Array.isArray(p[k])) return null; p.t = Date.now(); p.rz = p.t; p.st = {}; for (const k of SETKEYS) p.st[k] = p.t; j.data[LS + 'profile'] = JSON.stringify(p); } // 読み込んだ記録を「いちばん新しい」扱いにし、アカウント側の古い記録に負けないようにする
    } catch (e) { return null; }
    return j.data;
  },
  apply(data) {
    const old = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.indexOf(LS) === 0) old.push(k); }
    old.forEach(k => localStorage.removeItem(k));
    Object.keys(data).forEach(k => { if (k.indexOf(LS) === 0 && typeof data[k] === 'string') localStorage.setItem(k, data[k]); });
    try { localStorage.setItem('hanamaru-import', '1'); } catch (e) {}
    location.reload();
  },
  /* 読み込んだ直後の起動では、読み込んだ記録をアカウント側にも送る */
  afterImport() {
    let f = null; try { f = localStorage.getItem('hanamaru-import'); localStorage.removeItem('hanamaru-import'); } catch (e) {}
    if (f) setTimeout(() => { try { Store.p.t = Date.now(); for (const d of DOCS) { writeLS(d, Store.get(d)); Cloud.push(d, true); } } catch (e) {} }, 6000);
  },
  card() {
    const box = h('div'), self = this;
    const ask = data => box.replaceChildren(h('div', { class: 'fb ng' }, h('div', { class: 'fb-h' }, 'いまの記録を、読み込む内容で置きかえますか?'), h('div', { class: 'small' }, 'この端末にいまある記録は消えます。'), h('div', { class: 'row' },
      h('button', { class: 'btn small', onclick: () => self.apply(data) }, '置きかえる'), h('button', { class: 'btn small ghost', onclick: () => box.replaceChildren() }, 'やめる'))));
    const inp = h('input', { type: 'file', accept: 'application/json,.json', hidden: true, 'aria-label': '記録のファイル' });
    inp.onchange = () => { const f = inp.files[0]; inp.value = ''; if (!f) return; const r = new FileReader(); r.onload = () => { const d = self.parse(String(r.result)); if (d) ask(d); else toast('このファイルは読み込めません'); }; r.readAsText(f); };
    const save = () => {
      const d = new Date(), name = 'hanamaru-' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + '.json';
      try {
        const file = typeof File === 'function' ? new File([self.dump()], name, { type: 'application/json' }) : null;
        const alone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
        /* ホーム画面のアプリではダウンロードが効かない機種があるので、共有の画面から保存する */
        if (alone && file && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: name }).then(() => toast('記録を書き出しました'), () => {}); return; }
        const a = h('a', { href: URL.createObjectURL(new Blob([self.dump()], { type: 'application/json' })), download: name }); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast('記録を書き出しました'); }
      catch (e) { toast('書き出せませんでした。「コードで移す」を使ってください'); }
    };
    const code = () => {
      const ta = h('textarea', { class: 'field', rows: '4', spellcheck: 'false', 'aria-label': '記録のコード', placeholder: '別の端末でコピーしたコードを、ここに貼り付けます' });
      box.replaceChildren(h('div', { class: 'stack-s' },
        h('div', { class: 'row' }, h('button', { class: 'btn small', onclick: async () => { const t = self.dump(); ta.value = t; try { await navigator.clipboard.writeText(t); toast('コードをコピーしました'); } catch (e) { ta.focus(); ta.select(); toast('下の文字を全部コピーしてください'); } } }, 'この端末の記録をコピー'),
          h('button', { class: 'btn small ghost', onclick: () => { const d = self.parse(ta.value.trim()); if (d) ask(d); else toast('コードが正しくありません'); } }, '貼り付けたコードを読み込む')),
        ta));
    };
    return h('div', { class: 'card stack-s' }, h('h2', { class: 'h-sec' }, '記録の持ち運び'),
      h('p', { class: 'small' }, '記録をファイルに書き出して保管したり、別の端末やもう一方の版 (オンライン版・オフライン版) に移したりできます。'),
      h('div', { class: 'row' }, h('button', { class: 'btn small', onclick: save }, 'ファイルに書き出す'), h('button', { class: 'btn small ghost', onclick: () => inp.click() }, 'ファイルから読み込む'), h('button', { class: 'btn small ghost', onclick: code }, 'コードで移す')),
      inp, box);
  }
};

/* ---------- 既存の画面に組み込む ---------- */
(function () {
  const speak = Views.speak;
  Views.speak = function (root, sub) { if (sub === 'role') return rolePlay(root); if (sub === 'essay') return essay(root); return speak.call(this, root, sub); };

  const home = Views.home;
  Views.home = function (root) {
    home.call(this, root);
    const wrap = root.querySelector('.wrap'), menu = root.querySelector('.menu'); if (!wrap || !menu) return;
    const p = P();
    if (p.onboarded) { const card = menu.closest('.card'); const rc = Week.recap(); if (rc) wrap.insertBefore(rc, card); wrap.insertBefore(Week.card(), card.nextSibling); }
  };

  const stats = Views.stats;
  Views.stats = function (root) {
    stats.call(this, root);
    const wrap = root.querySelector('.wrap'); if (!wrap) return;
    const heat = wrap.querySelector('.heat'), first = heat ? heat.closest('.card') : null;
    for (const c of progressCards()) wrap.insertBefore(c, first);
    const p = P(), mon = Week.mon(today()), weeks = []; for (let i = 7; i >= 0; i--) weeks.push(Week.stat(mon - i * 7));
    wrap.insertBefore(h('div', { class: 'card stack' }, h('h2', { class: 'h-sec' }, '週ごとの学習日数'),
      h('div', { class: 'wk-bars' }, weeks.map((s, i) => h('div', { class: 'wk-bar' + (s.n >= (p.goal || 5) ? ' hit' : ''), title: s.n + ' 日 ・ ' + s.x + ' XP' }, h('span', { class: 'num small' }, s.n), h('i', { style: { height: (s.n / 7 * 100) + '%' } }), h('span', { class: 'small muted' }, i === 7 ? '今週' : '')))),
      h('div', { class: 'set-row' }, h('label', { for: 'set-goal' }, '週の目標'), (() => { const s = h('select', { class: 'field', id: 'set-goal' }, [3, 4, 5, 6, 7].map(v => h('option', { value: v, selected: v === (p.goal || 5) }, '週 ' + v + ' 日'))); s.onchange = () => { p.goal = +s.value; Store.saveP(); toast('保存しました'); App.render(); }; return s; })())), first ? first.nextSibling : null);
    wrap.appendChild(Backup.card());
  };
  Backup.afterImport();
  if (Rec.ok) document.body.classList.add('has-rec');
})();

/* ---------- 動作チェック: 音声・マイク・録音・AI・保存が、この端末で使えるかを自分で確かめる ---------- */
Views.check = function (root) {
  const res = {}, standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  const voices = () => { try { return Sound.syn ? Sound.syn.getVoices().filter(v => /^en/i.test(v.lang)).length : 0; } catch (e) { return 0; } };
  const yn = (key, out, noTip) => h('div', { class: 'row' }, h('button', { class: 'btn small', onclick: () => { res[key] = 'できた'; out.replaceChildren(h('span', { class: 'ok-t' }, '確認できました')); } }, 'できた'),
    h('button', { class: 'btn small ghost', onclick: () => { res[key] = 'できない'; out.replaceChildren(h('div', { class: 'small' }, noTip)); } }, 'できない'));
  const row = (title, state, body) => h('div', { class: 'card stack-s' }, h('div', { class: 'row between' }, h('b', null, title), h('span', { class: 'small muted' }, state)), body);
  const o1 = h('div'), o2 = h('div'), o3 = h('div'), o4 = h('div'), heard = h('div', { class: 'en' });
  const info = {
    音声: Sound.tts ? 'Claude の音声' : Sound.syn ? '端末の音声' + (voices() ? ' (英語の声 ' + voices() + ' 個)' : '') : 'なし',
    声の入力: Mic.d ? 'あり' : 'なし', 録音: Rec.ok ? 'あり' : 'なし', AI: AI.s ? 'あり' : 'なし',
    保存: Cloud.on ? 'アカウントに保存' : 'この端末の中だけ',
    オフライン: ('serviceWorker' in navigator && navigator.serviceWorker.controller) ? '使えます' : 'この開き方では使えません',
    開き方: standalone ? 'ホーム画面のアプリ' : 'ブラウザ'
  };
  const copy = async () => {
    const t = ['はなまる英語 動作チェック'].concat(Object.keys(info).map(k => k + ': ' + info[k]), Object.keys(res).map(k => k + 'のテスト: ' + res[k]), ['端末: ' + navigator.userAgent]).join('\n');
    try { await navigator.clipboard.writeText(t); toast('結果をコピーしました'); } catch (e) { Sheet.open(h('h2', { class: 'h-sec' }, '下の文字をコピーしてください'), h('textarea', { class: 'field', rows: '9', readonly: true }, t)); }
  };
  root.replaceChildren(h('div', { class: 'wrap' }, pageHead('動作チェック', 'この端末で、聞く・話すの機能が使えるかを確かめます。うまくいかない項目があれば、結果をコピーして伝えてください。', 'stats'),
    row('1. 音声が出るか', info.音声, Sound.ok ? [h('div', { class: 'row' }, h('button', { class: 'btn small primary', onclick: () => Sound.say('Hello! Can you hear me? This is a sound test.') }, icon('speaker'), 'テスト音声を流す')), h('div', { class: 'small muted' }, '英語の声が聞こえましたか?'),
      yn('音声', o1, 'スマホの消音スイッチと音量を確かめてください。iPhone は本体横の消音スイッチが入っていると音が出ません。それでも出ない場合は、ブラウザを開き直すか、別のブラウザ (iPhone は Safari、Android は Chrome) で試してください。'), o1] : h('div', { class: 'small' }, 'この端末のブラウザには音声を読み上げる機能がありません。別のブラウザで開いてみてください。')),
    row('2. 声で入力できるか', info.声の入力, Mic.d ? [h('div', { class: 'row' }, micBtn(t => { heard.textContent = t; }, t => { heard.textContent = t; }), h('span', { class: 'small muted' }, 'マイクを押して "Good morning" と言ってみてください')), heard,
      yn('声の入力', o2, 'マイクの使用を許可したか確かめてください。この機能は機種やブラウザによって使えないことがあります。使えなくても、文字入力と録音で練習できます。'), o2] : h('div', { class: 'small' }, 'この端末では声の入力は使えません。文字入力で同じ練習ができます。')),
    row('3. 録音して聞けるか', info.録音, Rec.ok ? [h('div', { class: 'row' }, recBtn(), h('span', { class: 'small muted' }, '赤い丸で録音、もう一度押して止め、▶ で聞きます')),
      yn('録音', o3, 'マイクの使用を許可したか確かめてください。ブラウザの設定で、このページのマイクが「許可」になっている必要があります。'), o3] : h('div', { class: 'small' }, 'この端末では録音は使えません。')),
    row('4. AI が使えるか', info.AI, AI.s ? [h('div', { class: 'row' }, h('button', { class: 'btn small primary', onclick: async () => { o4.replaceChildren(h('span', { class: 'spinner' })); try { const t = await timeout(AI.ask('Reply with exactly: OK'), 40000); res.AI = t ? 'できた' : '返事が空'; o4.replaceChildren(h('span', { class: 'ok-t' }, t ? 'AI から返事がありました' : '返事が空でした')); } catch (e) { res.AI = 'できない (' + ((e && (e.code || e.message)) || '不明') + ')'; o4.replaceChildren(h('div', { class: 'small' }, AI.err(e))); } } }, 'AI に話しかけてみる')), o4]
      : h('div', { class: 'small' }, 'この開き方では AI 機能 (英会話、添削、単語調べ) は使えません。ほかの練習はすべて使えます。')),
    row('5. 記録の保存先', info.保存, h('div', { class: 'small' }, Cloud.on ? '記録はアカウントに保存され、別の端末でも続きから学べます。' : '記録はこの端末の中だけにあります。「記録」の「記録の持ち運び」で、ときどきファイルに書き出しておくと安心です。')),
    row('6. 電波がないとき', info.オフライン, h('div', { class: 'small' }, info.オフライン === '使えます' ? '教材はこの端末に保存済みです。機内モードでも開けます。' : 'オフラインで使うには、オフライン版のページを開いてホーム画面に追加してください。')),
    h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: copy }, '結果をコピーする'), h('button', { class: 'btn ghost', onclick: () => App.go('stats') }, '戻る'))));
};

/* ---------- 気づいたことのメモ: 教材の誤りや分かりにくい所を、その場で書き留める ---------- */
const Note = {
  open() {
    const route = location.hash.slice(1), ctx = (document.querySelector('#main .h-page') || {}).textContent || '', q = (document.querySelector('#main .q, #main .prompt, #main .card .en') || {}).textContent || '';
    const ta = h('textarea', { class: 'field jp', rows: '3', placeholder: '例: 答えが 2 つあるように見える / 訳が変 / 音声が出ない', 'aria-label': '気づいたこと' });
    Sheet.open(h('h2', { class: 'h-sec' }, '気づいたことをメモする'), h('p', { class: 'small muted' }, 'いま開いている教材の名前と一緒に、「記録」のページに保存されます。'), ta,
      h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: () => { const t = ta.value.trim(); if (!t) return; const p = P(); p.rep = p.rep || []; p.rep.unshift({ ts: Date.now(), r: route, c: ctx.trim().slice(0, 60), q: q.trim().slice(0, 120), t: t.slice(0, 400), d: today() }); if (p.rep.length > 50) p.rep.length = 50; Store.saveP(); Sheet.close(); toast('メモしました'); } }, '保存する')));
    setTimeout(() => ta.focus(), 50);
  },
  text() { return (P().rep || []).map(x => '[' + x.r + '] ' + x.c + (x.q ? '\n  表示: ' + x.q : '') + '\n  メモ: ' + x.t).join('\n\n'); },
  card() {
    const xs = P().rep || [];
    return h('div', { class: 'card stack-s' }, h('h2', { class: 'h-sec' }, '気づいたことのメモ ', h('span', { class: 'small muted num' }, xs.length + ' 件')),
      xs.length ? [h('div', { class: 'stack-s' }, xs.slice(0, 5).map(x => h('div', { class: 'small' }, h('b', null, x.c || x.r), ' ', x.t))), xs.length > 5 ? h('div', { class: 'small muted' }, 'ほか ' + (xs.length - 5) + ' 件') : null,
        h('div', { class: 'row' }, h('button', { class: 'btn small', onclick: async () => { const t = 'はなまる英語 気づいたことのメモ\n\n' + Note.text(); try { await navigator.clipboard.writeText(t); toast('メモをコピーしました'); } catch (e) { Sheet.open(h('h2', { class: 'h-sec' }, '下の文字をコピーしてください'), h('textarea', { class: 'field', rows: '9', readonly: true }, t)); } } }, 'まとめてコピー'),
          h('button', { class: 'btn small ghost', onclick: () => { P().rep = []; P().repz = Date.now(); Store.saveP(); App.render(); } }, '全部消す'))]
        : h('p', { class: 'small muted' }, '教材を開いているとき、画面右下の旗のボタンから、誤りや分かりにくい所を書き留められます。'));
  }
};

/* ---------- 聞き流し: 教材を続けて再生し、聞く量を増やす ---------- */
async function listenLoop(root) {
  loading(root);
  let all; try { all = await Data.listening(); } catch (e) { return root.isConnected && loadFail(root); }
  if (!root.isConnected) return;
  let lv = Views._llv2 || P().level, onlyDone = false, idx = 0, playing = false, token = 0, showJa = false;
  const title = h('b'), sub = h('div', { class: 'small muted en' }), lineEn = h('div', { class: 'en', style: { fontSize: '1.15rem', minHeight: '3.4em' } }), lineJa = h('div', { class: 'small muted' }), count = h('span', { class: 'small muted num' });
  const btn = h('button', { class: 'btn primary', onclick: () => (playing ? stop() : play()) });
  const list = () => all.filter(x => x.lv === lv && (!onlyDone || isDone('l', x.id)));
  const draw = () => { const xs = list(), it = xs[idx]; btn.replaceChildren(icon(playing ? 'stop' : 'play'), playing ? '止める' : '再生する'); count.textContent = xs.length ? (idx + 1) + ' / ' + xs.length + ' 本' : '0 本'; title.textContent = it ? it.title : '再生できる教材がありません'; sub.textContent = it ? it.titleEn : ''; if (!playing) { lineEn.textContent = ''; lineJa.textContent = ''; } };
  const stop = () => { token++; playing = false; Sound.stop(); draw(); };
  const play = async () => {
    const my = ++token; playing = true; draw(); let heardAny = false;
    while (my === token && root.isConnected) {
      const xs = list(); if (!xs.length) break; if (idx >= xs.length) idx = 0; const it = xs[idx]; draw();
      const ok = await Sound.lines(scriptLines(it), { onLine: i => { if (my !== token) return; lineEn.textContent = it.lines[i].en; lineJa.textContent = showJa ? it.lines[i].ja : ''; } });
      if (my !== token || !root.isConnected) return;
      if (!ok) { if (!heardAny) toast('音声を再生できませんでした'); break; }
      heardAny = true; Store.addXp(2); Store.saveP(); idx++; await sleep(900);
    }
    if (my === token) { playing = false; draw(); }
  };
  const chips = h('div');
  const head = () => chips.replaceChildren(levelChips(lv, L => { stop(); lv = L; Views._llv2 = L; idx = 0; head(); draw(); }));
  const tgl = (label, get, set) => { const b = h('button', { class: 'chip', 'aria-pressed': String(get()), onclick: () => { set(!get()); b.setAttribute('aria-pressed', String(get())); idx = Math.min(idx, Math.max(0, list().length - 1)); draw(); } }, label); return b; };
  root.replaceChildren(h('div', { class: 'wrap' }, pageHead('聞き流し', '教材を続けて再生します。家事や移動の間に、英語を聞く量を増やせます。', 'listen'), chips,
    h('div', { class: 'chips' }, tgl('終えた教材だけ', () => onlyDone, v => { onlyDone = v; if (playing) stop(); }), tgl('日本語訳を出す', () => showJa, v => { showJa = v; })),
    h('div', { class: 'card stack' }, h('div', { class: 'row between' }, h('div', { class: 'grow' }, title, sub), count), lineEn, lineJa,
      h('div', { class: 'row' }, h('button', { class: 'btn', 'aria-label': '前の教材', onclick: () => { const was = playing; stop(); idx = Math.max(0, idx - 1); draw(); if (was) play(); } }, icon('left')), btn, h('button', { class: 'btn', 'aria-label': '次の教材', onclick: () => { const was = playing; stop(); idx = (idx + 1) % Math.max(1, list().length); draw(); if (was) play(); } }, icon('right')))),
    h('p', { class: 'small muted' }, '内容が 7〜8 割わかる教材を選ぶのがこつです。一度学んだ教材を繰り返し聞くと、音と意味が結びつきやすくなります。画面を消すと、機種によっては再生が止まります。')));
  head(); draw();
}

(function () {
  const listen = Views.listen;
  Views.listen = function (root, id) {
    if (id === 'loop') return listenLoop(root);
    const r = listen.call(this, root, id);
    if (!id && Sound.ok) { const wrap = root.querySelector('.wrap'), first = wrap && wrap.querySelector('.chips, .list, .card'); if (wrap && !wrap.querySelector('.loop-card')) wrap.insertBefore(h('button', { class: 'card flat row between loop-card', onclick: () => App.go('listen-loop') }, h('div', { class: 'grow', style: { textAlign: 'left' } }, h('b', null, '聞き流し'), h('div', { class: 'small muted' }, '教材を続けて再生して、聞く量を増やす')), icon('right')), first); }
    return r;
  };
  const stats = Views.stats;
  Views.stats = function (root) {
    stats.call(this, root);
    const wrap = root.querySelector('.wrap'); if (!wrap) return;
    wrap.appendChild(Note.card());
    wrap.appendChild(h('div', { class: 'card row between' }, h('div', { class: 'grow' }, h('b', null, '動作チェック'), h('div', { class: 'small muted' }, '音声・マイク・録音・AI が、この端末で使えるかを確かめます。')), h('button', { class: 'btn small', onclick: () => App.go('check') }, '確かめる')));
  };
  /* 教材を開いている間だけ、右下にメモ用の旗を出す */
  const flag = h('button', { id: 'flag', type: 'button', hidden: true, 'aria-label': '気づいたことをメモする', title: '気づいたことをメモする', onclick: () => Note.open() }, h('span', { 'aria-hidden': 'true' }, '⚑'));
  document.body.appendChild(flag);
  const sync = () => { const { view, id } = App.parse(); flag.hidden = !((['grammar', 'listen', 'read', 'sound'].includes(view) && id && id !== 'loop') || (['words', 'retry', 'review', 'exam'].includes(view) && (id || view !== 'words')) || (view === 'speak' && id)); };
  /* App はこのファイルより後で定義されるので、読み込みが終わってから差し込む */
  document.addEventListener('DOMContentLoaded', () => { const render = App.render; App.render = function () { const r = render.apply(this, arguments); sync(); return r; }; sync(); });
})();
