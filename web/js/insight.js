// ---------- what your days say: a few observations from the user's own record (1.7.0) ----------
// Only counts and averages of what was logged in the last IN_N days, never a judgement. A line appears only when there are
// enough days behind it: IN_MIN logged days for the card, three of each weekday, five days on each side of a comparison.
const IN_N=30,IN_MIN=14;
const inAvg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
// n days back from yesterday (or today once complete), without days nobody logged anything on
function inDays(from,n){const o=[];for(let i=0;i<n;i++){const k=addDays(from,-i);if(touched(k))o.push(k)}return o}
function inBars(vals,names,max,hi,fmtV,cap){return '<div class="inb" role="img" aria-label="'+esc(cap)+'">'+vals.map((v,i)=>'<span class="'+((Array.isArray(hi)?hi.includes(i):i===hi)?'h':'')+'"><b class="num">'+fmtV(v)+'</b><i style="height:'+Math.max(4,Math.round(v/Math.max(1,max)*52))+'px"></i><small>'+names[i]+'</small></span>').join('')+'</div>'}
function insights(){const end=dayDone(TODAY)?TODAY:addDays(TODAY,-1),ds=inDays(end,IN_N),out=[];if(ds.length<IN_MIN)return null;
  const pc=x=>Math.round(x*100),R=k=>dayRatio(k);
  // weekdays
  const W=[0,1,2,3,4,5,6].map(d=>ds.filter(k=>parse(k).getDay()===d).map(R));
  if(W.every(a=>a.length>=3)){const m=W.map(inAvg),hi=m.indexOf(Math.max(...m)),nm=d=>fmt(addDays(weekStart(TODAY),d),{weekday:'long'});
    if(Math.max(...m)-Math.min(...m)>=.08){const t=L('أكثر أيامك اكتمالًا: '+nm(hi),'Your fullest day: '+nm(hi));out.push({t,c:inBars(m.map(pc),[0,1,2,3,4,5,6].map(d=>L(['أحد','اثنين','ثلاثاء','أربعاء','خميس','جمعة','سبت'][d],['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d])),100,hi,v=>v+'%',t),s:L('متوسط ما أنجزته في كل يوم من الأسبوع، في آخر 30 يومًا.','The average share you completed on each weekday, over the last 30 days.')})}}
  // prayers
  if(ON(HB.f1)){const pd=ds.filter(k=>!excused(k)&&ONK(HB.f1,k));if(pd.length>=IN_MIN){const n=HB.f1.parts.map((p,i)=>pd.filter(k=>(V(k,'f1')||[])[i]).length),mx=Math.max(...n),hi=n.map((v,i)=>v===mx?i:-1).filter(i=>i>=0),lo=n.indexOf(Math.min(...n)),nm=i=>L(HB.f1.parts[i],NT_PRN[i][1]);
    if(mx>n[lo]){const hn=hi.map(nm).join(L(' و',', ')),t=L('أثبت صلواتك: '+hn,'Your steadiest: '+hn),rem=ntCan()&&!(ntOn()&&ntPr());out.push({t,c:inBars(n,[0,1,2,3,4].map(nm),pd.length,hi,v=>v,t),s:L('سجّلت '+nm(lo)+' في '+n[lo]+' من '+un(pd.length,'يوم')+'.'+(rem?' تذكير الهاتف عند دخول وقتها قد يعينك.':''),'You logged '+nm(lo)+' on '+n[lo]+' of '+pd.length+' days.'+(rem?' A phone reminder at its time may help.':''))})}
    else if(n[lo]===pd.length)out.push({t:L('الصلوات الخمس كاملة في كل يوم سجّلته، ما شاء الله','All five prayers on every day you logged, mashaAllah')})}}
  // sleep and the day
  if(ON(HB.s1)){const s=ds.filter(k=>V(k,'s1')!=null),g=s.filter(k=>done(HB.s1,k)).map(R),l=s.filter(k=>!done(HB.s1,k)).map(R),df=pc(inAvg(g))-pc(inAvg(l));
    if(g.length>=5&&l.length>=5&&df>=6)out.push({t:L('النوم يظهر في يومك','Sleep shows in your day'),s:L('حين تنام '+un(tgt(HB.s1),'ساعة')+' أو أكثر، تنجز '+pc(inAvg(g))+'% من يومك في المتوسط، مقابل '+pc(inAvg(l))+'% حين تنام أقل.','When you sleep '+un(tgt(HB.s1),'ساعة')+' or more you complete '+pc(inAvg(g))+'% of your day on average, against '+pc(inAvg(l))+'% when you sleep less.')})}
  // the item that moved most: last 14 days against the 14 before them
  const a=inDays(end,14),b=inDays(addDays(end,-14),14);if(a.length>=7&&b.length>=7){let best=null;HL().filter(h=>isDaily(h)&&h.k!=='multi'&&!h.rm).forEach(h=>{const f=d=>{const x=d.filter(k=>sched(h,k)&&cdItem(h,k));return x.length>=5?x.filter(k=>done(h,k)).length/x.length:null},x=f(a),y=f(b);if(x==null||y==null)return;if(x-y>=.2&&(!best||x-y>best.d))best={h,d:x-y,x,y}});
    if(best)out.push({t:L('أكثر ما تحسّن: ','Most improved: ')+esc(best.h.t),s:L('من '+pc(best.y)+'% إلى '+pc(best.x)+'% من الأيام في أسبوعين.','From '+pc(best.y)+'% to '+pc(best.x)+'% of days in two weeks.')})}
  // tracks
  const T=TRK().map(i=>({i,v:inAvg(ds.map(k=>{const p=catProgress(i,k);return p.n?Math.min(1,p.d/p.n):null}).filter(x=>x!=null))}));if(T.length>2){T.sort((x,y)=>y.v-x.v);const h=T[0],l=T[T.length-1];if(h.v-l.v>=.1)out.push({t:L('أقوى مساراتك: ','Your strongest track: ')+SN(h.i),s:L('و«'+SN(l.i)+'» ينتظر خطوة صغيرة. جرّب أسهل بند فيه غدًا.','“'+SN(l.i)+'” is waiting for a small step. Try its easiest item tomorrow.')})}
  return out}
function insCard(){const r=insights();let h='<div class="card insc"><b>'+L('ماذا تقول أيامك','What your days say')+'</b>';
  if(!r){const n=inDays(TODAY,IN_N).length;return h+'<div class="small muted">'+L('تظهر هنا ملاحظات من سجلك بعد 14 يومًا من التسجيل. سجّلت حتى الآن '+un(n,'يوم')+'.','Observations from your own record appear here after 14 logged days. So far: '+un(n,'يوم')+'.')+'</div></div>'}
  if(!r.length)return h+'<div class="small muted">'+L('أيامك متقاربة، فلا فرق يستحق الذكر هذا الشهر.','Your days are much alike; nothing stands out this month.')+'</div></div>';
  return h+r.slice(0,5).map(x=>'<div class="ins"><b>'+x.t+'</b>'+(x.c||'')+(x.s?'<span class="small muted">'+x.s+'</span>':'')+'</div>').join('')+'</div>'}
