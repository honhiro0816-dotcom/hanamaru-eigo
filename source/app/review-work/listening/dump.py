import json,sys
d=json.load(open(sys.argv[1]))
for i,r in enumerate(d):
    print('=====',i,r['id'],r['lv'],r['title'],'|',r.get('titleEn'));print('SCENE',r.get('scene'))
    print('keys',[k for k in r if k not in('id','lv','title','titleEn','scene','lines','phrases','qs')])
    for j,l in enumerate(r['lines']): print(f"L{j} {l['sp']}({l.get('role')}): {l['en']}\n    {l['ja']}")
    for j,p in enumerate(r['phrases']): print(f"P{j} {p['en']} = {p['ja']} // {p.get('nt','')}")
    for j,q in enumerate(r['qs']): print(f"Q{j} {q['q']}\n   {q['c']} a={q['a']}\n   why: {q.get('why')}")
