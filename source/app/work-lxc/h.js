exports.rec=(id,lv,title,titleEn,scene,roles,lines,phrases,qs)=>({id,lv,title,titleEn,scene,
 lines:lines.map(([sp,en,ja])=>({sp,role:roles[sp],en,ja})),
 phrases:phrases.map(([en,ja,nt])=>nt?{en,ja,nt}:{en,ja}),
 qs:qs.map(([q,c,a,why])=>({q,c,a,why}))});
