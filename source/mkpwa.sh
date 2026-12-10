#!/bin/bash
# オフライン版の組み立て: eigo → dist → pwa
set -e
cd "$(dirname "$0")"
rm -rf dist/js dist/data dist/css; mkdir -p dist/js dist/data dist/css; cp eigo/thumb.png dist/ 2>/dev/null || true
cp eigo/js/*.js dist/js/; cp eigo/css/app.css dist/css/; cp eigo/index.html dist/; cp eigo/data/*.json dist/data/
rm -rf pwa && cp -r dist pwa && rm -f pwa/thumb.png && cp pwa-src/pwa.js pwa/js/ && cp pwa-src/*.png pwa-src/manifest.webmanifest pwa-src/robots.txt pwa/
cd pwa
python3 - <<'PY'
import re,os,json,hashlib
s=open('index.html').read()
s=s.replace('<link rel="artifact-thumbnail" href="thumb.png">\n','<meta name="robots" content="noindex, nofollow">\n<link rel="manifest" href="manifest.webmanifest">\n<meta name="theme-color" content="#ffd23f">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="はなまる英語">\n<link rel="apple-touch-icon" href="icon-180.png">\n<link rel="icon" href="icon-192.png">\n')
s=re.sub(r'<meta name="claude:search"[^\n]*\n','',s)
assert '<script src="js/app.js"></script>' in s
s=s.replace('<script src="js/app.js"></script>','<script src="js/pwa.js"></script>\n<script src="js/app.js"></script>')
open('index.html','w').write(s)
rep={'AI 英会話・添削・AI 先生は、Claude にサインインしてこのページを開くと使えます。ほかの練習はいつでも使えます。':'この版は電波がなくても使えるかわりに、AI 英会話・添削・AI 先生は入っていません。',
'AI 英会話は、Claude にサインインしてこのページを開くと使えます。':'AI 英会話は、この版には入っていません。',
'英作文の添削は、Claude にサインインしてこのページを開くと使えます。':'英作文の添削は、この版には入っていません。',
'お手本の音声は合成音声です。マイクと AI (英会話、添削、単語調べ、教材づくり) は、Claude にサインインして開いたときに使えます。使えない環境では、そのボタンが出ません。':'お手本の音声は、このスマホに入っている合成音声です。マイクは対応している機種でだけボタンが出ます。AI (英会話、添削、単語調べ、教材づくり) は、この版には入っていません。'}
hit=set()
for f in ['js/talk.js','js/views.js']:
    t=open(f).read()
    for k,v in rep.items():
        if k in t: hit.add(k)
        t=t.replace(k,v)
    t=t.replace("'Claude のアカウントに保存しています。別の端末でも続きから学べます。' : 'いまはこのブラウザの中にだけ保存しています。'","'' : 'このスマホの中だけに保存しています。ときどき下の「記録の持ち運び」でファイルに書き出しておくと安心です。'")
    assert 'サインイン' not in t, f
    open(f,'w').write(t)
assert len(hit)==len(rep), set(rep)-hit
files=sorted(os.path.join(r,f)[2:] for r,_,fs in os.walk('.') for f in fs if f not in('sw.js','robots.txt'))
hh=hashlib.sha1(b''.join(open(f,'rb').read() for f in files)).hexdigest()[:10]
open('sw.js','w').write(open('../pwa-src/sw.tpl.js').read().replace('__V__',hh).replace('__FILES__',json.dumps(files)))
print(len(files),hh)
PY
cd .. && rm -f hanamaru-offline.zip && (cd pwa && zip -qr ../hanamaru-offline.zip .)
