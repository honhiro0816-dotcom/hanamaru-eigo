const fs=require('fs');
const R=[
['p3.js',"Oh, not at all. One certainly couldn't miss it. And the speeches! I don't think I've ever heard quite so many.","Oh, not at all—one certainly couldn't miss it. And the speeches! I don't think I've ever heard quite so many."],
['p1.js',"She had relied on test results and paid too little attention to the patient's own account.","She had trusted the tests over the patient's own account."],
['p1.js',"She should have ordered more blood tests at the start.","She should have ordered a wider range of blood tests at the start."],
['p2.js',"Extravagant marketing claims make him suspicious that he is being sold something.","Grand marketing claims make him suspect he is being oversold."],
['p2.js',"Books by first-time authors tend to be overpriced.","Novels by first-time authors tend to be overpriced these days."],
['p2.js',"She abandoned her quiet approach and added thriller elements to hold readers.","She gave up her quiet approach and added a thriller plot."],
['p2.js',"Walt is more unsettled about his future than his gruff manner suggests.","Walt is less settled about his future than he lets on."],
['p2.js',"Walt has already decided to retire.","Walt has already made up his mind to retire next spring."],
['p2.js',"The casual contact through which neighbors keep up with one another","The casual contact that keeps neighbors in touch"],
['p3.js',"He humored the actor in words while having no faith in his knife skills.","He humored the actor but had no faith in his knife skills."],
['p3.js',"It implies the critic expected him to overact, making the praise backhanded.","It implies the critic expected him to overact."],
['p3.js',"He is proud that he managed to shock the critics.","He is proud that he finally managed to shock the critics."],
['p3.js',"His cooking is likely to end in an accident, and the host's compliments were lavish.","His cooking may well end in an accident."],
['p3.js',"The studio should pay him extra for cooking on the show.","The studio should pay him extra for cooking on live television."],
['p3.js',"To let the organizer know, indirectly, that she felt slighted by the seating","To hint that she felt slighted by the seating"],
['p3.js',"She will not accept in the spring either, so they should find someone else.","She will not accept in the spring either."],
['p4.js',"It echoes the doctor's phrase from earlier and implies his back can't handle a bow.","It echoes the doctor's phrase and implies he can't risk a bow."],
['p4.js',"To set up an ironic contrast: the man who ignores health advice is relaxed and doing well","To set up an irony: the man who ignores all the advice is doing fine"],
['p4.js',"Ruth hated fuss and expense, and many people have come to honor her.","Ruth hated fuss, yet a great many people have come."],
['p4.js',"Ruth had asked for a private funeral, and the family ignored her wishes.","Ruth had asked for a private funeral, but the family ignored her."],
];
for(const [f,a,b] of R){let s=fs.readFileSync(f,'utf8');if(s.split(a).length!==2)console.log('NOMATCH',a);fs.writeFileSync(f,s.split(a).join(b));}
