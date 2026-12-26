// ---------- daily return: opening card, petal of the day, daily challenge, harvest, garden, milestones ----------
// opening moment, welcome back, day harvest, garden, petal of the day, milestones, daily challenge, a flower that grows with the level, weekly harvest
const CH_PTS=5;
const L=(a,e)=>LANG==='en'?e:a;
const dkeys=()=>Object.keys(S.days).filter(k=>k<=TODAY).sort();
const touched=k=>{const d=S.days[k];return !!d&&((d.v&&Object.keys(d.v).length>0)||(Array.isArray(d.t)&&d.t.length>0))};
// full days with nothing logged between the last logged day and today
function awayDays(){const a=dkeys().filter(k=>k<TODAY&&touched(k));if(!a.length)return 0;return Math.max(0,diff(a[a.length-1],TODAY)-1)}
const backDay=()=>awayDays()>=2;
const dayN=k=>diff('2026-01-01',k)+1000;
const trW=n=>L(n===1?'مسار واحد':n===2?'مسارين':n+' مسارات',n===1?'one track':n+' tracks');
function greet(){const h=nowH();return h<12?L('صباح الخير','Good morning'):h<17?L('طاب يومك','Good day'):L('مساء الخير','Good evening')}

// the petal of the day: one track is highlighted each day (a glow and a phrase, no extra points)
const POTD_TX=[['صلاة في أول وقتها تكفي لتتوهج','زد وردك صفحة واحدة اليوم'],['كوب ماء الآن بداية طيبة','عشر دقائق مشي تصنع فرقًا'],['ربع ساعة بلا هاتف مع من تحب','اسأل أحد أهلك عن يومه'],['ابدأ بأهم مهمة قبل البريد','نصف ساعة تركيز بلا مقاطعة'],['اسأل قبل الشراء: هل أحتاجه؟','راجع مصروف أمس في دقيقة'],['خمس صفحات تكفي اليوم','تعلّم شيئًا واحدًا جديدًا'],['الكلمة الطيبة صدقة','ساعد أحدًا دون أن يطلب'],['عشرون دقيقة بعيدًا عن الشاشة','استرح بلا شعور بالذنب']];
const POTD_M3=['ابدأ بأصعب مادة أولًا','نصف ساعة مذاكرة بلا جوال'];
function potd(k){const ids=TRACKS.map((t,i)=>i).filter(i=>trOnK(i,k));if(!ids.length)return -1;return ids[(dayN(k)*3)%ids.length]}
function potdTx(ti,k){const a=(variant==='m'&&ti===3)?POTD_M3:POTD_TX[ti];return a[Math.floor(dayN(k)/8)%a.length]}

// the daily challenge: one small optional act that changes every day; it adds points and never lowers anything
const CHAL=[[2,'اتصل بقريب لم تكلمه منذ مدة'],[1,'امشِ عشر دقائق بعد إحدى الوجبات'],[0,'اكتب ثلاث نعم تشكر الله عليها'],[7,'رتّب زاوية صغيرة من بيتك أو مكتبك'],[6,'سلّم على من لا تعرفه بابتسامة'],[5,'احفظ معلومة جديدة وأخبر بها أحدًا'],[1,'نم نصف ساعة أبكر من عادتك'],
 [2,'أرسل رسالة شكر لمن أحسن إليك'],[4,'أجّل شراء شيء تريده إلى الغد'],[0,'ادعُ لشخص بظهر الغيب'],[7,'اقضِ عشر دقائق في الهواء الطلق'],[3,'أنهِ مهمة صغيرة تؤجلها منذ أيام'],[1,'استبدل مشروبًا محلًّى بالماء'],[6,'تصدّق بشيء لا تستعمله'],
 [5,'اقرأ صفحتين في موضوع جديد عليك'],[2,'تناول وجبة مع أهلك بلا شاشات'],[0,'صلِّ ركعتين نافلة'],[7,'أغلق الإشعارات ساعة كاملة'],[3,'اكتب أهم ثلاث مهام لغدك'],[1,'اصعد الدرج بدل المصعد'],[6,'أمط أذى عن الطريق']];
const chalOf=k=>CHAL[dayN(k)%CHAL.length];
function chalRow(k){const c=chalOf(k),on=!!V(k,'_ch');return '<div class="list chl" style="--tc:'+tc(c[0])+'"><button class="item'+(on?' on':'')+'" data-fun="chal" aria-pressed="'+on+'"><span class="box">'+CHECK+'</span><span class="t"><span class="lbl">تحدي اليوم: '+esc(c[1])+'</span><span class="sub">اختياري · يزيد نقاطك ولا ينقصها</span></span><span class="val num">+'+CH_PTS+'</span></button></div>'}

// a verse or hadith with the opening moment: off until the list is reviewed (profile.ayah)
const AY=[['﴿وَأَن لَّيْسَ لِلْإِنسَانِ إِلَّا مَا سَعَىٰ﴾','النجم 39'],['﴿فَإِنَّ مَعَ الْعُسْرِ يُسْرًا﴾','الشرح 5'],['﴿وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ﴾','الطلاق 3'],['﴿إِنَّ اللَّهَ مَعَ الصَّابِرِينَ﴾','البقرة 153'],['﴿فَاذْكُرُونِي أَذْكُرْكُمْ﴾','البقرة 152'],['﴿وَقُل رَّبِّ زِدْنِي عِلْمًا﴾','طه 114'],['﴿لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ﴾','إبراهيم 7'],
 ['﴿فَإِذَا عَزَمْتَ فَتَوَكَّلْ عَلَى اللَّهِ﴾','آل عمران 159'],['﴿أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾','الرعد 28'],['﴿لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا﴾','البقرة 286'],['﴿إِنَّ اللَّهَ لَا يُضِيعُ أَجْرَ الْمُحْسِنِينَ﴾','التوبة 120'],['﴿وَالَّذِينَ جَاهَدُوا فِينَا لَنَهْدِيَنَّهُمْ سُبُلَنَا﴾','العنكبوت 69'],
 ['«أحب الأعمال إلى الله أدومها وإن قل»','متفق عليه'],['«إنما الأعمال بالنيات»','متفق عليه'],['«احرص على ما ينفعك، واستعن بالله ولا تعجز»','مسلم'],['«لا تحقرن من المعروف شيئًا»','مسلم'],['«المؤمن القوي خير وأحب إلى الله من المؤمن الضعيف، وفي كل خير»','مسلم'],['«تبسمك في وجه أخيك لك صدقة»','الترمذي']];
const ayahOn=()=>!!P()&&P().ayah!==false;
function ayahSeg(){const on=ayahOn();return '<div class="field"><label>آية أو حديث مع افتتاح اليوم</label><div class="seg two" role="radiogroup" aria-label="آية أو حديث مع افتتاح اليوم"><button role="radio" data-fun="ayahOn" aria-checked="'+on+'">تشغيل</button><button role="radio" data-fun="ayahOff" aria-checked="'+!on+'">إيقاف</button></div><span class="small muted">نص قصير يتغير كل يوم في بطاقة الافتتاح.</span></div>'}

// streak: the best one is kept for good; a broken streak starts again without losing it
function bestRun(){const ks=dkeys();if(!ks.length)return 0;let best=0,run=0;const used=new Set();for(let k=ks[0],i=0;k<=TODAY&&i<4000;k=addDays(k,1),i++){if(S.days[k]&&dayDone(k)){run++;if(run>best)best=run}else if(k!==TODAY){const w=weekStart(k);if(run>0&&!used.has(w))used.add(w);else run=0}}return best}
const bestStreak=()=>Math.max((P()&&P().bestStreak)||0,bestRun(),totalStreak());

// points earned on one day
function dayXp(k){const e=dcDay(k);return e.pts!==undefined?e.pts:(e.pts=dayXp0(k))}
function dayXp0(k){let xp=0;HLK(k).forEach(h=>{if(h.k==='multi')xp+=prayPts(k);else if(isDaily(h)){if((sched(h,k)||V(k,h.id)!=null)&&cdItem(h,k))xp+=Math.round(pts(h.id,k)*prog(h,k))}});if(dayDone(k))xp+=pts('bDone',k);for(let t=0;t<8;t++)if(catDay(t,k))xp+=pts('bDay',k);if(V(k,'_ch'))xp+=CH_PTS;xp+=tdXp(k);return xp}

// milestones: lifetime totals that are collected once and never lost
const sumV=id=>dkeys().reduce((a,k)=>a+(+V(k,id)||0),0);
const cntD=f=>dkeys().filter(f).length;
const flW=n=>LANG==='en'?(n===0?'no flowers yet':n===1?'one flower':fmtN(n)+' flowers'):n===0?'لا زهور بعد':n===1?'زهرة واحدة':n===2?'زهرتان':(n%100>=3&&n%100<=10)?fmtN(n)+' زهرات':fmtN(n)+' زهرة';
const bqW=n=>LANG==='en'?(n===0?'':n===1?'one bouquet':fmtN(n)+' bouquets'):n===0?'':n===1?'باقة واحدة':n===2?'باقتان':(n%100>=3&&n%100<=10)?fmtN(n)+' باقات':fmtN(n)+' باقة';
const bouquetOf=w=>weekDays(w).filter(k=>k<=TODAY&&S.days[k]&&dayDone(k)).length>=6;
function bouquets(){const ws=new Set(dkeys().map(weekStart));let n=0;ws.forEach(w=>{if(bouquetOf(w))n++});return n}
const MS=[
 {id:'full',t:'زهرة كاملة 100%',th:[1,7,30,100],v:()=>cntD(k=>dayDone(k)&&dayRatio(k)>=1)},
 {id:'fajr',t:'أيام صلاة الفجر',th:[7,30,100],v:()=>cntD(k=>{const a=V(k,'f1');return Array.isArray(a)&&!!a[0]})},
 {id:'jm',t:'صلوات الجماعة',th:[10,50,200],v:()=>dkeys().reduce((a,k)=>{const x=V(k,'f1');return a+(Array.isArray(x)?x.filter(y=>prDec(y).j).length:0)},0)},
 {id:'wird',t:'أيام الورد',th:[7,30,100],v:()=>cntD(k=>V(k,'f2')!=null&&done(HB.f2,k))},
 {id:'water',t:'أكواب الماء',th:[100,500,1000],v:()=>sumV('s3')},
 {id:'steps',t:'الخطوات',th:[100000,500000,1000000],v:()=>sumV('s2')},
 {id:'family',t:'دقائق مع الأسرة',th:[300,1500,5000],v:()=>sumV('r1')},
 {id:'pages',t:'صفحات القراءة',th:[100,500,1000],v:()=>sumV('g1')},
 {id:'sadaqa',t:'أيام الصدقة',th:[7,30,100],v:()=>cntD(k=>!!V(k,'x12'))},
 {id:'chal',t:'تحديات اليوم',th:[5,20,50],v:()=>cntD(k=>!!V(k,'_ch'))},
 {id:'td',t:'مهام منجزة',th:[10,50,200],v:()=>dkeys().reduce((a,k)=>a+tdDone(k).length,0)},
 {id:'bq',t:'باقات الأسابيع',th:[1,4,12],v:()=>bouquets()},
 {id:'rev',t:'المراجعات الأسبوعية',th:[1,4,12],v:()=>Object.values(S.weeks).filter(w=>w&&w.rev).length}
];
const msState=()=>MS.map(m=>{let v=0;try{v=m.v()}catch(e){}return{m,v}});
function msEarned(){const out=[];msState().forEach(({m,v})=>m.th.forEach(t=>{if(v>=t)out.push(m.id+':'+t)}));return out}
const msLabel=k=>{const[id,t]=k.split(':'),m=MS.find(x=>x.id===id);return m?m.t+' · '+fmtN(+t):''};
function msScan(){const p=P();if(!p||!p.ms)return;const add=msEarned().filter(k=>!p.ms[k]);if(!add.length)return;const ms=Object.assign({},p.ms);add.forEach(k=>ms[k]=TODAY);setProfile(Object.assign({},P(),{ms}));hintLater('محطة جديدة: '+msLabel(add[add.length-1]),900)}
function msNext(){let b=null;msState().forEach(({m,v})=>{const t=m.th.find(x=>v<x);if(t==null)return;const r=v/t;if(!b||r>b.r)b={m,v,t,r}});return b}
function msCard(){const p=P(),got=Object.keys(p.ms||{}).filter(k=>msLabel(k)),tot=MS.reduce((a,m)=>a+m.th.length,0),nx=msNext();
  let h='<div class="card mst"><div class="row spread"><b>محطاتك</b><span class="small muted num">'+got.length+L(' من ',' of ')+tot+'</span></div>';
  if(nx)h+='<div class="small">'+L('أقرب محطة إليك: ','Your nearest milestone: ')+'<b>'+esc(nx.m.t)+' · '+fmtN(nx.t)+'</b> <span class="muted num">('+fmtN(nx.v)+L(' من ',' of ')+fmtN(nx.t)+')</span></div><div class="meter"><i style="width:'+Math.round(nx.r*100)+'%"></i></div>';
  const mb=k=>'<span class="msb">'+icon('star')+esc(msLabel(k))+'</span>';got.sort((a,b)=>(p.ms[b]||'').localeCompare(p.ms[a]||''));
  h+=got.length?'<div class="msl">'+got.slice(0,6).map(mb).join('')+'</div>'+(got.length>6?'<details class="msd"><summary>'+L('كل ما جمعته ('+got.length+')','Everything you collected ('+got.length+')')+icon('chev','chev')+'</summary><div class="msl">'+got.slice(6).map(mb).join('')+'</div></details>':''):'<div class="small muted">تُجمع المحطات من مجموع ما تسجّله، وما جمعته يبقى لك.</div>';
  return h+'</div>'}

// the garden: every complete day is a flower, a week with six complete days or more is a bouquet
const FLW='<svg viewBox="-12 -12 24 24" aria-hidden="true">'+[0,45,90,135,180,225,270,315].map(a=>'<path d="M0 -11C3 -8 3 -5 0 -3C-3 -5 -3 -8 0 -11Z" transform="rotate('+a+')"/>').join('')+'<circle r="2.6" class="fc"/></svg>';
const dayCell=k=>{const dn=!!S.days[k]&&k<=TODAY&&dayDone(k),r=k<=TODAY?dayRatio(k):0;return '<span class="gc'+(dn?(r>=1?' f g':' f'):r>0?' p':'')+(k===TODAY?' today':'')+(k>TODAY?' future':'')+'" title="'+esc(fmt(k,{day:'numeric',month:'short'}))+'">'+(dn?FLW:'')+'</span>'};
function gardenCard(){const p=P(),st=p.first||p.start||TODAY,f0=dkeys()[0]||st,w1=weekStart(TODAY),w0=weekStart(f0<st?f0:st);
  const ws=[];for(let w=w1;w>=w0&&ws.length<10;w=addDays(w,-7))ws.push(w);ws.reverse();
  const fl=doneDays(),bq=bouquets();
  const c0=cycle().days.filter(k=>k<=TODAY),cd=c0.filter(k=>S.days[k]&&dayDone(k)).length;
  let h='<div class="card garden"><div class="row spread"><b>حديقتك</b><span class="small muted">'+flW(fl)+(bq?' · '+bqW(bq):'')+'</span></div><div class="gweeks">';
  h+=['ح','ن','ث','ر','خ','ج','س'].map(d=>'<span class="gh">'+d+'</span>').join('')+'<span class="gh"></span>';
  ws.forEach(w=>{h+=weekDays(w).map(dayCell).join('')+'<span class="gb">'+(bouquetOf(w)?icon('star'):'')+'</span>'});
  h+='</div><div class="small">'+L('هذا الشهر: '+cd+' من '+un(c0.length,'يوم')+' مكتملة.','This month: '+cd+' of '+c0.length+' days complete.')+'</div><div class="small muted">'+L('كل يوم مكتمل ('+dayTh()+'% مع الصلوات) زهرة، والذهبية يوم كامل 100%. والنجمة باقة: أسبوع فيه ستة أيام مكتملة أو أكثر.','Each complete day ('+dayTh()+'% with the prayers) is a flower; gold is a full 100% day. A star is a bouquet: a week with six complete days or more.');
  const op=p.opens||[];if(op.length){const span=Math.min(14,diff(op[0],TODAY)+1),no=op.filter(k=>diff(k,TODAY)<span).length;if(span>=2)h+=L(' فتحت التطبيق '+un(no,'يوم')+' من آخر '+un(span,'يوم')+'.',' You opened the app on '+no+' of the last '+span+' days.')}
  return h+'</div></div>'}

// the opening moment: one card on the first visit of the day, gone with a touch
let openShown=null;
function openCard(){
  const p=P();if(!p||cur!==TODAY||p.seenOpen===TODAY||$('#intro'))return '';
  if((p.first||p.start)===TODAY&&!dkeys().some(k=>k<TODAY))return '';
  const nk=esc((p.nick||'').trim()),y=addDays(TODAY,-1),ti=potd(TODAY),back=backDay();let l1,l2,l3='';
  if(back){const dd=doneDays(),bs=bestStreak();
    l1=L('أهلًا بعودتك'+(nk?' يا '+nk:''),'Welcome back'+(nk?', '+nk:''));
    l2=dd?L('أيامك المكتملة ('+fmtN(dd)+') ومستواك '+(lvNow()+1)+' محفوظة'+(bs>1?'، وأفضل سلسلة لك '+un(bs,'يوم'):'')+'.','Your complete days ('+fmtN(dd)+') and level '+(lvNow()+1)+' are saved'+(bs>1?', and your best streak is '+bs+' days':'')+'.'):L('كل ما سجّلته محفوظ كما تركته.','Everything you logged is saved as you left it.');
    l3=L('ابدأ بخطوة واحدة: كوب ماء أو صلاة الوقت.','Start with one step: a cup of water or the current prayer.');
  }else{
    const yt=touched(y),yr=yt?dayRatio(y):0,n=yt?TRACKS.map((t,i)=>i).filter(i=>trOnK(i,y)).filter(i=>{const pg=catProgress(i,y);return pg.n&&pg.d>0}).length:0;
    l1=(hjGreet()||greet()+(nk?L(' يا ',', ')+nk:''))+(yt&&dayDone(y)?' <span class="ocy ok">'+(yr>=1?L('أمس يوم كامل','Yesterday: a full day'):L('أمس يوم مكتمل','Yesterday: complete'))+'</span>':n?' <span class="ocy">'+L('أمس خطوت في ','Yesterday: ')+trW(n)+'</span>':'');
    l2=ti>=0?L('بتلة اليوم: ','Petal of the day: ')+'<b>'+SN(ti)+'</b>. '+esc(potdTx(ti,TODAY))+'.':'';
    const mn=msNext();
    if(ayahOn()){const a=AY[dayN(TODAY)%AY.length];l3='<span lang="ar" dir="rtl">'+esc(a[0])+' <span class="num">('+esc(a[1])+')</span></span>'}
    else if(parse(TODAY).getDay()===6&&dkeys().some(k=>k<TODAY))l3=L('حصاد أسبوعك جاهز في «الأسبوع».','Your week\'s harvest is ready in Week.');
    else if(mn&&mn.r>=.6)l3=L('أقرب محطة إليك: ','Your nearest milestone: ')+esc(mn.m.t)+' ('+fmtN(mn.v)+L(' من ',' of ')+fmtN(mn.t)+').';
    else l3=L('تحدي اليوم: ','Today\'s challenge: ')+esc(chalOf(TODAY)[1])+'.';
  }
  openShown=TODAY;const tl=tdOpenLine();
  return '<button class="openc'+(back?' back':'')+'" data-fun="openOk" aria-label="'+L('افتتاح اليوم، المس للإخفاء','Today\'s opening, tap to hide')+'"><span class="oc1">'+l1+'</span>'+(tl?'<span class="oc2 oct">'+tl+'</span>':'')+(l2&&(back||!tl)?'<span class="oc2">'+l2+'</span>':'')+(tl&&!back&&!ayahOn()?'':'<span class="oc3">'+l3+'</span>')+'<span class="ocx" aria-hidden="true">×</span></button>'}

// the day's harvest: shown when the day completes, and from the centre of the flower at any time
function harvestBody(k){const ids=TRACKS.map((t,i)=>i).filter(i=>trOnK(i,k)),full=ids.filter(t=>catDay(t,k)).length,pct=Math.round(dayRatio(k)*100);
  let h='<div class="istats hv"><div><b class="num">'+pct+'%</b><span>من بنود اليوم</span></div><div><b class="num">'+full+' من '+ids.length+'</b><span>بتلات مكتملة</span></div><div><b class="num">+'+fmtN(dayXp(k))+'</b><span>نقاط اليوم</span></div></div>';
  if(k===TODAY){const tm=addDays(TODAY,1),ti=potd(tm),dd=doneDays(),lv=levelOf(dd),nx=LV_D[lv+1],mn=msNext();
    let t=L('غدًا ','Tomorrow is ')+fmt(tm,{weekday:'long'})+(isWork(tm)?'':L('، يوم عطلة',', a day off'))+(ti>=0?L('، وبتلته «','; its petal: ')+SN(ti)+L('»',''):'')+'.';
    if(nx&&nx-dd>0&&nx-dd<=3)t+=L(' باقٍ '+un(nx-dd,'يوم')+' للمستوى '+(lv+2)+'.',' '+(nx-dd)+(nx-dd===1?' day':' days')+' to level '+(lv+2)+'.');else if(mn&&mn.r>=.5)t+=L(' وأقرب محطة إليك: ',' Nearest milestone: ')+esc(mn.m.t)+' ('+fmtN(mn.v)+L(' من ',' of ')+fmtN(mn.t)+').';
    h+='<div class="why hvt">'+t+'</div>'}
  return h}
function harvestSheet(){const dd=dayDone(cur);openSheet('<h3>'+icon('star')+' '+(cur===TODAY?L('حصاد اليوم','Today\'s harvest'):L('حصاد ','Harvest of ')+fmt(cur,{weekday:'long'}))+'</h3>'+harvestBody(cur)+(dd?'':'<div class="small muted">'+L('يكتمل اليوم عند '+dayTh(cur)+'% مع الصلوات الخمس.','A day is complete at '+dayTh(cur)+'% with all five prayers.')+'</div>')+'<div class="row"><button class="btn" style="flex:1" data-s="closeInfo">تم</button></div>',{type:'info'})}

// the flower grows with the level
const LV_GROW={2:'ازدانت زهرتك بقلب ذهبي',4:'ازدانت زهرتك بندى ذهبي',6:'ازدانت زهرتك بمدار ذهبي'};
function lvExtra(dk){const lv=lvNow(),G=dk?'#F6D27A':'#D4A23A';let s='';
  if(lv>=2)for(let i=0;i<16;i++){const a=(i*22.5+11.25)*Math.PI/180;s+='<circle class="lv-st" cx="'+(50*Math.sin(a)).toFixed(1)+'" cy="'+(-50*Math.cos(a)).toFixed(1)+'" r="1.2" fill="'+G+'"/>'}
  if(lv>=4)for(let i=0;i<8;i++){const a=(i*45+22.5)*Math.PI/180,x=103*Math.sin(a),y=-103*Math.cos(a);s+='<path class="lv-dew" d="M'+x.toFixed(1)+' '+(y-3.2).toFixed(1)+'l2.3 3.2l-2.3 3.2l-2.3 -3.2z" fill="'+G+'"/>'}
  if(lv>=6)s+='<circle class="lv-orb" r="103" fill="none" stroke="'+G+'" stroke-width=".9" stroke-opacity=".8"/>';
  return s}

// the week's harvest: a summary of the viewed week, which can be saved as a picture
function weekStats(w){const days=weekDays(w).filter(k=>k<=TODAY),dn=days.filter(k=>S.days[k]&&dayDone(k)).length,xp=days.reduce((a,k)=>a+(S.days[k]?dayXp(k):0),0),pr=days.reduce((a,k)=>a+prayed(k),0);
  let best=-1,bv=0;TRK().forEach(t=>{const v=days.reduce((a,k)=>{const pg=catProgress(t,k);return a+(pg.n?Math.min(1,pg.d/pg.n):0)},0);if(v>bv){bv=v;best=t}});
  return{days,dn,xp,pr,best}}
// seven days side by side: the share of each day, a flower when it is complete; a tap opens that day
function weekHvBtn(){const s=weekStats(wkCur);if(!s.days.length)return '';const f=(P().first)||cycle().s;
  return '<div class="card wk7"><div class="wk7g">'+weekDays(wkCur).map(k=>{const past=k<=TODAY,dn=past&&!!S.days[k]&&dayDone(k),r=past?dayRatio(k):0,go=past&&editable(k)&&k>=f,p=Math.round(r*100);
    return '<button class="w7'+(k===TODAY?' today':'')+(past?'':' future')+'" data-fun="wkDay" data-k="'+k+'"'+(go?'':' disabled')+' aria-label="'+esc(fmt(k,{weekday:'long',day:'numeric',month:'long'}))+(past?L('، ',', ')+p+'%'+(dn?L('، مكتمل',', complete'):''):'')+'"><small>'+esc(L(['أحد','اثنين','ثلاثاء','أربعاء','خميس','جمعة','سبت'],['Sun','Mon','Tue','Wed','Thu','Fri','Sat'])[parse(k).getDay()])+'</small>'+
      (dn?'<span class="gc f'+(r>=1?' g':'')+'">'+FLW+'</span>':ring(r,'var(--accent)',34,'',4))+'<b class="num">'+parse(k).getDate()+'</b></button>'}).join('')+'</div>'+
    '<div class="row spread"><span class="small num">'+L(s.dn+' من 7 أيام مكتملة · +'+un(s.xp,'نقطة'),s.dn+' of 7 days complete · +'+fmtN(s.xp)+' points')+'</span><button class="chip" data-fun="hvWeek">'+L('حصاد الأسبوع','Harvest')+'</button></div></div>'}
function weekHvSheet(){const w=wkCur,s=weekStats(w),wd=weekDays(w);
  let h='<h3>'+icon('star')+' حصاد الأسبوع</h3><div class="small muted">'+esc(fmt(wd[0],{day:'numeric',month:'long'}))+' – '+esc(fmt(wd[6],{day:'numeric',month:'long'}))+'</div><div class="hvw">'+wd.map(dayCell).join('')+'</div>';
  h+='<div class="istats hv"><div><b class="num">'+s.dn+' من 7</b><span>أيام مكتملة</span></div><div><b class="num">+'+fmtN(s.xp)+'</b><span>نقاط الأسبوع</span></div><div><b class="num">'+(ON(HB.f1)?s.pr+' من 35':(bouquetOf(w)?'نعم':'بعد'))+'</b><span>'+(ON(HB.f1)?'صلوات مسجّلة':'باقة الأسبوع')+'</span></div></div>';
  h+='<div class="why">'+(s.best>=0?L('أقوى مساراتك هذا الأسبوع: ','Your strongest track this week: ')+SN(s.best)+'. ':'')+(bouquetOf(w)?L('وأسبوعك باقة في حديقتك.','Your week is a bouquet in your garden.'):L('كل يوم مكتمل يضيف زهرة إلى حديقتك.','Every complete day adds a flower to your garden.'))+'</div>';
  h+='<div class="row"><button class="btn ghost" data-fun="hvImg">حفظ كصورة</button><button class="btn" style="flex:1" data-s="closeInfo">تم</button></div>';
  openSheet(h,{type:'info'})}
function weekHvCanvas(w){const s=weekStats(w),wd=weekDays(w),c=document.createElement('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,0,1350);g.addColorStop(0,'#0B1233');g.addColorStop(1,'#1B2A63');x.fillStyle=g;x.fillRect(0,0,1080,1350);
  try{x.direction=LANG==='en'?'ltr':'rtl'}catch(e){}x.textAlign='center';x.textBaseline='middle';
  x.fillStyle='#F2D27A';x.font='700 92px "Aref Ruqaa","Readex Pro",serif';x.fillText(L('حصاد الأسبوع','Week\'s harvest'),540,190);
  x.fillStyle='rgba(255,255,255,.75)';x.font='400 38px "Readex Pro",sans-serif';x.fillText(fmt(wd[0],{day:'numeric',month:'long'})+' – '+fmt(wd[6],{day:'numeric',month:'long'}),540,290);
  wd.forEach((k,i)=>{const cx=LANG==='en'?120+i*140:1080-(120+i*140),cy=500,dn=!!S.days[k]&&k<=TODAY&&dayDone(k),r=k<=TODAY?dayRatio(k):0;x.beginPath();x.arc(cx,cy,50,0,Math.PI*2);
    if(dn){x.fillStyle=r>=1?'#E6B84D':'#5EEAD4';x.fill()}else{x.strokeStyle='rgba(255,255,255,'+(r>0?.7:.25)+')';x.lineWidth=5;x.stroke()}
    x.fillStyle='rgba(255,255,255,.7)';x.font='400 34px "Readex Pro",sans-serif';x.fillText((LANG==='en'?['S','M','T','W','T','F','S']:['ح','ن','ث','ر','خ','ج','س'])[i],cx,cy+100)});
  const st=[[s.dn+' / 7',L('أيام مكتملة','complete days')],['+'+fmtN(s.xp),L('نقاط الأسبوع','points this week')],[ON(HB.f1)?s.pr+' / 35':flW(doneDays()),ON(HB.f1)?L('صلوات مسجّلة','prayers logged'):L('في حديقتك','in your garden')]];
  st.forEach((a,i)=>{const cx=LANG==='en'?200+i*340:1080-(200+i*340);x.fillStyle='#FFFFFF';x.font='700 84px "Readex Pro",sans-serif';x.fillText(a[0],cx,800);x.fillStyle='rgba(255,255,255,.7)';x.font='400 36px "Readex Pro",sans-serif';x.fillText(a[1],cx,890)});
  if(s.best>=0){x.fillStyle='#FFFFFF';x.font='500 44px "Readex Pro",sans-serif';x.fillText(L('أقوى مساراتي: ','My strongest track: ')+SN(s.best),540,1040)}
  x.fillStyle='#F2D27A';x.font='700 76px "Aref Ruqaa","Readex Pro",serif';x.fillText(L('سعي','Saey'),540,1220);
  return c}
function weekHvSave(){let c;try{c=weekHvCanvas(wkCur)}catch(e){toast('تعذر إنشاء الصورة على هذا الجهاز');return}
  const name='saey-week-'+wkCur+'.png';
  c.toBlob(async b=>{if(!b){toast('تعذر إنشاء الصورة على هذا الجهاز');return}
    try{const dl=window.claude&&window.claude.use?await window.claude.use('downloads'):null;if(!dl){toast('الحفظ غير متاح هنا. التقط صورة للشاشة بدلًا منه');return}await dl.save({filename:name,data:b});toast('تم حفظ الصورة')}
    catch(e){toast(e&&e.code==='declined'?'أُلغي الحفظ':'تعذر الحفظ. التقط صورة للشاشة بدلًا منه')}
  },'image/png')}

// kept with the profile: the days the app was opened (to measure return), the best streak, the milestones, the opening card of today
function funSync(){const p=P();if(!p)return;let q=null;const set=(k,v)=>{q=q||Object.assign({},P());q[k]=v};
  const op=p.opens||[];if(op[op.length-1]!==TODAY)set('opens',op.filter(k=>k!==TODAY).concat(TODAY).slice(-400));
  const bs=bestRun();if(bs>(p.bestStreak||0))set('bestStreak',bs);
  if(!p.ms)set('ms',msEarned().reduce((a,k)=>(a[k]=TODAY,a),{}));
  if(p.seenOpen!==TODAY&&openShown===TODAY&&(tab!=='today'||cat>=0))set('seenOpen',TODAY);
  if(p.tasks&&p.tasks.length){const l=tdPurge(p.tasks);if(l.length!==p.tasks.length)set('tasks',l)}
  if(q)setProfile(q);tdBadge();tdFab();uDay();if(typeof uAuto==='function')uAuto();if(typeof nSync==='function')nSync();if(typeof gdAuto==='function')gdAuto()}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-fun]');if(!b||!inApp())return;const f=b.dataset.fun;
  if(f==='openOk'){setProfile(Object.assign({},P(),{seenOpen:TODAY}));render();return}
  if(f==='chal'){if(cur!==TODAY&&!editable(cur))return;const c=chalOf(cur),on=!!V(cur,'_ch');watch(c[0],()=>setDay(cur,'_ch',!on));return}
  if(f==='harvest'){harvestSheet();return}
  if(f==='hvWeek'){weekHvSheet();return}
  if(f==='wkDay'){savePri();cur=b.dataset.k;tab='today';cat=-1;render();window.scrollTo(0,0);return}
  if(f==='hvImg'){weekHvSave();return}
  if(f==='ayahOn'||f==='ayahOff'){setProfile(Object.assign({},P(),{ayah:f==='ayahOn'}));render();toast('تم الحفظ');return}
});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target&&e.target.matches&&e.target.matches('.core[data-fun]')){e.preventDefault();harvestSheet()}});
