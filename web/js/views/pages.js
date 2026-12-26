// views/pages.js: the week, progress, profile and plan pages, and the plan editor.
// ---------- week ----------
function viewWeek(){return viewWeek0()+viewTasks().replace('<h1 class="page">المهام التأسيسية</h1>','<h2 class="slot">'+icon('list')+'المهام التأسيسية</h2>')}
function viewWeek0(){
  const days=weekDays(wkCur);const w=S.weeks[wkCur]||{pri:['','',''],done:[false,false,false]};
  let html='<div class="row" style="margin-top:14px"><button class="navbtn" id="wkPrev" aria-label="الأسبوع السابق"><svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button><div class="datebox wkdb"><b>'+(wkCur===weekStart(TODAY)?'هذا الأسبوع':'أسبوع')+'</b><span class="small muted">'+esc(fmt(days[0],{day:'numeric',month:'long'}))+' – '+esc(fmt(days[6],{day:'numeric',month:'long'}))+'</span></div><button class="navbtn" id="wkNext" aria-label="الأسبوع التالي"'+(wkCur>=weekStart(TODAY)?' disabled':'')+'><svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button></div>';
  const now=wkCur===weekStart(TODAY);if(now)cur=TODAY;
  html+=weekHvBtn();
  const wg=HL().filter(h=>(h.k==='wk'||h.per&&h.k!=='mo')&&!(h.id==='x5'&&ramK(TODAY)));
  if(wg.length)html+='<h2 class="slot">'+icon('cal')+'الأهداف الأسبوعية</h2>'+(now?'<div class="list">'+wg.map(h=>'<div class="tw" style="--tc:'+tc(h.tr)+'">'+rowFor(h,TODAY,true)+'</div>').join('')+'</div>'
    :'<div class="card">'+wg.map(h=>{const c=cnt(h,days),p=per(h,wkCur);return '<div class="kpi" style="--tc:'+tc(h.tr)+'"><div class="row"><span>'+esc(h.t)+'</span><span class="v">'+c+L(' من ',' of ')+p+'</span></div><div class="meter"><i style="width:'+Math.min(100,Math.round(c/p*100))+'%;background:var(--tc)"></i></div></div>'}).join('')+'</div>');
  html+='<div class="card"><div class="thead"><h3>أهم 3 أولويات في '+WORK()+'</h3></div><div class="small muted">حددها صباح أول يوم '+WORK().replace(/^ال/,'')+' (15 دقيقة)، وعلّم المنجز منها.</div>';
  for(let i=0;i<3;i++)html+='<div class="pri"><button class="task'+(w.done[i]?' on':'')+'" style="width:auto;padding:0" data-pri="'+i+'" aria-label="منجز"><span class="box">'+CHECK+'</span></button><input class="inp" data-prin="'+i+'" type="text" placeholder="الأولوية '+(i+1)+'" value="'+esc(w.pri[i])+'"></div>';
  html+='<div class="small muted num">المنجز: '+w.done.filter(Boolean).length+' من 3</div></div>';
  const fri=[5,6].includes(parse(TODAY).getDay())&&wkCur===weekStart(TODAY);const revd=S.weeks[wkCur]&&S.weeks[wkCur].rev;
  html+='<div class="card"><div class="thead"><h3>المراجعة الأسبوعية</h3>'+(revd?'<span class="pill">مكتملة</span>':fri?'<span class="pill off">موعدها اليوم</span>':'')+'</div><div class="small muted">كل جمعة، 20 دقيقة وأربع خطوات: حصاد الأسبوع، وتسجيل ما فاتك، وأولويات الأسبوع القادم، والأهداف المتعثرة.</div>'+(wkCur===weekStart(TODAY)?'<button class="btn'+(revd?' ghost':'')+'" data-act="review">'+(revd?'افتح المراجعة مرة أخرى':'ابدأ المراجعة')+'</button>':'')+'</div>';
  return html;
}
let rv=null;
function startReview(){rv={step:0,wk:weekStart(TODAY),next:addDays(weekStart(TODAY),7),pri:((S.weeks[addDays(weekStart(TODAY),7)]||{}).pri||['','','']).slice()};showReview()}
function showReview(){
  const days=weekDays(rv.wk),past=days.filter(k=>k<=TODAY&&k>=cycle().s);
  const titles=['حصاد الأسبوع','ما فاتك تسجيله','أولويات الأسبوع القادم','أهداف تحتاج تعديلًا'];
  let b='<div class="steps">'+titles.map((t,i)=>'<i class="'+(i<=rv.step?'on':'')+'"></i>').join('')+'</div><h3>'+titles[rv.step]+'</h3>';
  if(rv.step===0){
    b+='<div class="small muted">ما حققته في كل مسار هذا الأسبوع.</div><div>'+TRK().map(i=>{const n=TRACKS[i];const w=catWeek(i,rv.wk),dd=past.filter(k=>catDay(i,k)).length;return '<div class="rv" style="--tc:'+tc(i)+'">'+badge(i,w?2:dd?1:0)+'<span>'+n+'</span><span>'+(w?'الأسبوع مكتمل':'شارات يومية: '+dd)+'</span></div>'}).join('')+'</div>';
    const wp=S.weeks[rv.wk];b+='<div class="small muted">أولويات '+WORK()+' المنجزة: '+(wp?wp.done.filter(Boolean).length:0)+' من 3</div>';
  } else if(rv.step===1){
    const miss=past.map(k=>({k,r:dayRatio(k)})).filter(x=>x.r<1);
    b+='<div class="small muted">اضغط على أي يوم لتسجيل ما أنجزته ولم تسجله. ارجع للمراجعة من قسم الأسبوع بعدها.</div>';
    b+=miss.length?'<div>'+miss.map(x=>'<button class="rv" style="width:100%" data-rvday="'+x.k+'"><span>'+esc(fmt(x.k,{weekday:'long',day:'numeric',month:'short'}))+'</span><span>'+Math.round(x.r*100)+'%</span></button>').join('')+'</div>':'<div class="banner">كل أيام الأسبوع مسجلة بالكامل.</div>';
  } else if(rv.step===2){
    b+='<div class="small muted">ثلاث أولويات في '+WORK()+' للأسبوع القادم، الأهم أولًا.</div>'+[0,1,2].map(i=>'<input class="inp" data-rvpri="'+i+'" type="text" placeholder="الأولوية '+(i+1)+'" value="'+esc(rv.pri[i])+'">').join('');
  } else {
    const weak=HL().filter(h=>h.k!=='mo'&&h.k!=='multi'&&h.k!=='sv'&&!isOpt(h)).map(h=>{const sd=h.k==='wk'?per(h):h.per||past.filter(k=>sched(h,k)).length;return{h,r:sd?cnt(h,past)/sd:1}}).filter(x=>x.r<0.5);
    b+=weak.length?'<div class="small muted">بنود التزمت بها أقل من النصف هذا الأسبوع. فكّر: هل الهدف مرتفع، أم التوقيت غير مناسب؟ يمكنك تعديل الهدف من قسم الخطة.</div><div>'+weak.slice(0,6).map(x=>'<div class="rv" style="--tc:'+tc(x.h.tr)+'"><span class="rdot" style="background:var(--tc)"></span><span>'+esc(x.h.t)+'</span><span>'+Math.round(x.r*100)+'%</span></div>').join('')+'</div>':'<div class="banner">لا توجد بنود متعثرة هذا الأسبوع. استمر على نفس الأهداف.</div>';
  }
  b+='<div class="row">'+(rv.step?'<button class="btn ghost" data-rv="back">رجوع</button>':'')+'<button class="btn" style="flex:1" data-rv="'+(rv.step<3?'next':'finish')+'">'+(rv.step<3?'التالي':'إنهاء المراجعة (+30 نقطة)')+'</button></div>';
  openSheet(b,{type:'review'});
}
function saveRvPri(){document.querySelectorAll('[data-rvpri]').forEach(el=>rv.pri[+el.dataset.rvpri]=el.value.trim())}
function savePri(){
  const w=Object.assign({pri:['','',''],done:[false,false,false]},S.weeks[wkCur]||{});
  const pri=[0,1,2].map(i=>{const el=document.querySelector('[data-prin="'+i+'"]');return el?el.value.trim():w.pri[i]});
  S.weeks[wkCur]=Object.assign({},w,{pri,done:w.done.slice()});persist('w-'+wkCur,S.weeks[wkCur]);
}

// ---------- tasks ----------
function viewTasks(){
  viewTasks.o=0;let html='<h1 class="page">المهام التأسيسية</h1><div class="small muted">مهام تنجز مرة واحدة هذا الشهر، مقسمة إلى خطوات صغيرة. الأسبوع المقترح بجانب كل مهمة.</div>';
  PL().slice().sort((a,b)=>a.week-b.week).forEach(p=>{
    const d=p.steps.filter((s,i)=>S.proj[stepKey(p,i)]).length;
    const pdone=d>=p.steps.length,popen=!pdone&&!viewTasks.o;if(popen)viewTasks.o=1;
    html+='<details class="card fold pj'+(pdone?' done':'')+'" style="--tc:'+tc(p.tr)+'"'+(popen?' open':'')+'><summary><span class="fdot">'+(pdone?CHECK:'<span class="num">'+p.week+'</span>')+'</span><span class="ft"><b>'+esc(p.t)+'</b><span class="trk">'+TRACKS[p.tr]+' · <span class="num">'+d+' من '+p.steps.length+'</span></span><span class="meter"><i style="width:'+Math.round(d/p.steps.length*100)+'%"></i></span></span>'+icon('chev','chev')+'</summary><div>';
    p.steps.forEach((s,i)=>{const k=stepKey(p,i),on=!!S.proj[k];html+='<button class="task'+(on?' on':'')+'" data-step="'+k+'"><span class="box">'+CHECK+'</span><span class="lbl">'+esc(s)+'</span></button>'});
    html+='</div>';
    if(p.tips)html+='<div class="why">فحوص مقترحة لفئتك العمرية، والقرار النهائي لطبيبك: '+esc(checkupTips(P()).join('، '))+'.</div>';
    if(p.id==='p7')html+='<div class="row wrap"><button class="btn ghost" data-cfg="book">'+(cfgVal('book')?'الكتاب: '+esc(cfgVal('book').name):'اختر الكتاب')+'</button><button class="btn ghost" data-cfg="skill">'+(cfgVal('skill')?'المهارة: '+esc(cfgVal('skill').name):'اختر المهارة')+'</button></div>';
    html+='</details>';
  });
  return html;
}

// ---------- progress ----------
// the name of a month of the plan; after the twelfth it is a number
const monT=n=>{n=n||1;return ORD[n-1]?'الشهر '+ORD[n-1]:L('الشهر '+n,'Month '+n)};
const ORD=['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر'];
// progression rules: raise when ≥85% of the month target was met, ease when <50%
const RULES={s2:p=>({step:1000,max:older(p)?8000:10000,min:4000}),f2:()=>({step:5,max:20,min:5}),g1:()=>({step:5,max:25,min:5}),r1:()=>({step:15,max:60,min:15}),e2:()=>({step:15,max:120,min:45,inv:true})};
function proposals(){
  const c=cycle();const out=[];const el=Math.min(CYCLE,Math.max(0,diff(c.s,TODAY)+1));if(el<7)return out;const sc=el/CYCLE;const mt=h=>Math.max(1,monthTarget(h)*sc);
  Object.keys(RULES).filter(id=>ON(HB[id])).forEach(id=>{const h=HB[id],r=RULES[id](P()),t=tgt(h),cap=h.dir==='max',lg=cap?c.days.filter(k=>k<=TODAY&&V(k,h.id)!=null&&V(k,h.id)!=='').length:0;if(cap&&lg<3)return;const rate=Math.min(1,cap?c.days.filter(k=>k<=TODAY&&V(k,h.id)!=null&&V(k,h.id)!==''&&done(h,k)).length/Math.max(1,lg)/0.85:cnt(h,c.days)/mt(h));let nt=t,why='';
    if(rate>=0.85){nt=r.inv?Math.max(r.min,t-r.step):Math.min(r.max,t+r.step);why='التزمت بنسبة '+Math.round(rate*100)+'%، فنرفع التحدي'}
    else if(rate<0.5){nt=r.inv?Math.min(r.max,t+r.step):Math.max(r.min,t-r.step);why='الالتزام '+Math.round(rate*100)+'%، فنخفف الهدف لتثبيت العادة'}
    if(rate>=0.85&&(r.inv?nt>t:nt<t))nt=t;if(rate<0.5&&(r.inv?nt<t:nt>t))nt=t;
    if(nt!==t)out.push({h,from:t,to:nt,why});
  });
  ['s1','s3'].filter(id=>ON(HB[id])).forEach(id=>{const h=HB[id],rate=cnt(h,c.days)/mt(h);if(rate<0.5)out.push({h,from:tgt(h),to:tgt(h),why:'هدف علمي ثابت؛ الالتزام '+Math.round(rate*100)+'%. ركّز عليه الشهر القادم',keep:true})});
  return out;
}
let propSel=null;
function nextPlanCard(){
  const c=cycle(),ended=diff(c.s,TODAY)>=CYCLE,ps=proposals();
  if(!propSel)propSel=ps.reduce((a,x)=>(a[x.h.id]=!x.keep,a),{});
  let h='<div class="card"><div class="row spread"><b>خطة الشهر '+(ORD[(P().month||1)]||'القادم')+'</b><span class="pill'+(ended?'':' off')+'">'+(ended?'جاهزة':'معاينة')+'</span></div><div class="small muted">'+(ended?'انتهى الشهر. راجع التعديلات المقترحة على أهدافك، ثم ابدأ الشهر التالي.':'تُحسب من أدائك حتى الآن، وتُعتمد بعد انتهاء الشهر في '+esc(fmt(addDays(c.end,1),{day:'numeric',month:'long'}))+'.')+'</div>';
  if(!ps.length)h+='<div class="banner">'+(diff(c.s,TODAY)<6?'تظهر المقترحات بعد أسبوع من بداية الشهر، حين تكفي البيانات للحكم.':'لا تعديلات مقترحة. أهدافك الحالية مناسبة لأدائك.')+'</div>';
  else h+='<div>'+ps.map(x=>x.keep?'<div class="prop"><span class="t"><span class="lbl">'+esc(x.h.t)+'</span><span class="sub">'+esc(x.why)+'</span></span><span class="arrow">'+un(x.to,x.h.unit)+'</span></div>':'<button class="prop" data-prop="'+x.h.id+'" aria-pressed="'+!!propSel[x.h.id]+'"><span class="box">'+CHECK+'</span><span class="t"><span class="lbl">'+esc(x.h.t)+'</span><span class="sub">'+esc(x.why)+'</span></span><span class="arrow '+(((x.to>x.from)!==!!(RULES[x.h.id]&&RULES[x.h.id](P()).inv))?'up':'down')+'">'+fmtN(x.from)+' ← '+un(x.to,x.h.unit)+'</span></button>').join('')+'</div>';
  if(ended)h+='<button class="btn" id="newCycle">ابدأ الشهر '+(ORD[(P().month||1)]||'التالي')+' بهذه الأهداف</button>';
  return h+'</div>';
}
function viewProgress(){
  const c=cycle();const elapsed=Math.min(CYCLE,Math.max(0,diff(c.s,TODAY)+1));
  let html='<h1 class="page">'+monT(P().month)+'</h1><div class="small muted">من '+esc(fmt(c.s,{day:'numeric',month:'long'}))+' إلى '+esc(fmt(c.end,{day:'numeric',month:'long'}))+' · مضى '+elapsed+' من '+un(CYCLE,'يوم')+'</div>';
  {const xp=xpTotal(),lv=lvNow();html+='<div class="statrow"><button class="stat" data-act="levelInfo">'+icon('star')+'<b class="num">'+(lv+1)+'</b><span>المستوى</span></button><button class="stat fl" data-act="streakInfo">'+FLAME+'<b class="num">'+totalStreak()+'</b><span>السلسلة</span></button><div class="stat pt"><b class="num">'+fmtN(xp)+'</b><span>النقاط</span></div></div>'}
  html+=gardenCard()+insCard()+'<h2 class="slot">'+L('مساراتك هذا الشهر','Your tracks this month')+'</h2>';
  TRACKS.forEach((name,ti)=>{
    if(!trOn(ti))return;
    const dB=c.days.filter(k=>k<=TODAY&&catDay(ti,k)).length,wB=[...new Set(c.days.filter(k=>k<=TODAY).map(weekStart))].filter(w=>catWeek(ti,w)).length;
    KP=[];let body='';const h0=html;html='';
    html+='<div class="marks"><span class="mk'+(dB?' on':'')+'">شارات يومية: '+dB+'</span><span class="mk'+(wB?' on':'')+'">شارات أسبوعية: '+wB+'</span><span class="mk'+(catMonth(ti)?' on':'')+'">شارة الشهر'+(catMonth(ti)?' ✓':'')+'</span></div>';
    HL().filter(h=>h.tr===ti).forEach(h=>{
      if(h.k==='sv'){html+=kpi('المصروف من الميزانية',Math.round(spentAmt()),tgt(h),curU(),hasSpend()?(spentAmt()>tgt(h)?'فوق الميزانية':spentAmt()<=budgetPace()?'ضمن الوتيرة':'أعلى من الوتيرة'):'',Math.round(budgetProg()*100));return}
      if(h.dir==='max'&&isDaily(h)&&!isOpt(h)){const lg=c.days.filter(k=>k<=TODAY&&V(k,h.id)!=null&&V(k,h.id)!==''),g=lg.filter(k=>done(h,k)).length;html+=kpi(h.t,g,Math.max(1,Math.round(lg.length*0.85)),'يوم','أيام ضمن الحد من '+un(lg.length,'يوم')+' مسجّلة · الهدف 85%');return}
      const rd=isDaily(h)&&!h.o?reqDays(h,c.days):c.days,got=h.dir==='max'?rd.filter(k=>{const v=V(k,h.id);return v!=null&&v!==''&&done(h,k)}).length:cnt(h,rd),t=monthTarget(h),sd=rd.length;
      const sub=h.k==='wk'?'الهدف '+un(per(h),'مرة')+' أسبوعيًا':h.k==='mo'?'هدف الشهر':'أيام محققة · الهدف '+t+' من '+un(sd,'يوم')+' (85%)';
      if(isOpt(h)){html+='<div class="kpi kopt"><div class="row"><span>'+esc(h.t)+'<small class="ksub">اختياري · بلا هدف شهري</small></span><span class="v">'+un(got,h.k==='wk'||h.k==='mo'?'مرة':'يوم')+'</span></div></div>';return}
      html+=kpi(h.t,got,t,h.k==='mo'||h.k==='wk'?'مرة':'يوم',sub);
    });
    if(ti===0){const tot=c.days.reduce((a,k)=>a+prayed(k),0);html+=kpi('مجموع الصلوات في وقتها',tot,Math.max(5,150-5*c.days.filter(excused).length),'صلاة');}
    if(ti===3){const ws=[...new Set(c.days.map(weekStart))];const d=ws.reduce((a,w)=>a+((S.weeks[w]&&S.weeks[w].done.filter(Boolean).length)||0),0);html+=kpi('أولويات الأسبوع المنجزة',d,12,'أولوية')}
    if(ti===4&&ON(HB.m1)){const pd=cycle().days.filter(d=>d<=TODAY);html+='<div class="small muted">المتوقع حتى اليوم <b class="num">'+money(Math.round(budgetPace()))+'</b> من ميزانية <b class="num">'+money(tgt(HB.m1))+'</b></div>'}
    if(ti===5){const b=cfgVal('book');if(b&&b.pages)html+=kpi('صفحات الكتاب',sumPages(),b.pages,'صفحة')}
    PL().filter(p=>p.tr===ti).forEach(p=>{const d=p.steps.filter((s,i)=>S.proj[stepKey(p,i)]).length;html+=kpi('مهمة: '+p.t,d,p.steps.length,'خطوة')});
    body=html;const tp=KP.length?Math.round(KP.reduce((a,b)=>a+b,0)/KP.length):0;
    html=h0+'<details class="card fold trf" style="--tc:'+tc(ti)+'"><summary>'+ring(tp/100,'var(--tc)',44,trackIcon(ti,catMonth(ti)),4)+'<span class="ft"><b>'+name+'</b><span class="trk num">'+tp+'% من هدف الشهر'+(elapsed>=2?(tp>=Math.round(elapsed/CYCLE*100*0.85)?' · <span class="onp">على المسار</span>':elapsed<CYCLE?' · أمامك وقت':''):'')+'</span></span>'+icon('chev','chev')+'</summary>'+body+'</details>';
  });
  html+=nextPlanCard()+msCard();
  return html;
}
let KP=[];
function kpi(t,got,max,unit,sub,force){const pct=force!=null?Math.max(0,Math.min(100,force)):Math.min(100,Math.round(got/Math.max(1,max)*100));KP.push(pct);return '<div class="kpi"><div class="row"><span>'+esc(t)+(sub?'<small class="ksub">'+esc(sub)+'</small>':'')+'</span><span class="v">'+got+L(' من ',' of ')+max+'<span class="small muted"> '+uw(max,unit)+'</span></span></div><div class="meter"><i style="width:'+pct+'%"></i></div></div>'}

// ---------- plan / profile ----------
function ptsRow(id,t){const custom=P().pts&&P().pts[id]!=null;return '<div class="prow"><span class="t"><span class="lbl">'+esc(t)+'</span><span class="sub">'+ptsUnit(id)+(custom?' · <b>معدّل</b>':'')+'</span></span><input class="inp num ein" type="number" inputmode="numeric" min="0" max="99999" data-pts="'+id+'" value="'+pts(id)+'" aria-label="نقاط '+esc(t)+'"></div>'}
function viewPlan(){
  const p=P();
  let html='<div class="row spread" style="margin-top:14px"><span class="row"><button class="back" data-goto="profile" aria-label="رجوع إلى الملف"><svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button><h1 class="page" style="margin:0">الخطة</h1></span><button class="btn" data-act="editPlan">تعديل الخطة</button></div><div class="small muted">أهدافك وتفاصيل شهرك ونقاطك. بياناتك الشخصية وتفضيلاتك في الملف من الأيقونة أعلى الشاشة.</div>';
  html+=cuCard();
  html+='<h2 class="slot">الأهداف وأساسها العلمي</h2><div class="list">'+HL().filter(h=>!h.cu&&(h.k==='num'||h.k==='wk'||h.k==='mo'||h.k==='sv'||h.id==='s4')).map(h=>{
    const t=tgt(h),custom=p.targets&&p.targets[h.id]!=null;
    const sb=[h.sci?L('مبني على توصية علمية','Based on a scientific recommendation'):'',custom?'<b>معدّل</b>':''].filter(Boolean).join(' · ');
    return '<button class="item" data-tgt="'+h.id+'"><span class="rdot" style="background:'+tc(h.tr)+'"></span><span class="t"><span class="lbl">'+esc(h.t)+'</span>'+(sb?'<span class="sub">'+sb+'</span>':'')+'</span><span class="val">'+(h.k==='sv'?money(t)+' شهريًا':h.k==='wk'?un(t,'مرة')+' أسبوعيًا':h.k==='mo'?un(t,'مرة')+' شهريًا':un(t,h.unit))+'</span></button>'}).join('')+'</div>';
  html+='<details class="card ptsc"'+(ptsOpen?' open':'')+'><summary><b>نقاط المهام</b><span class="small muted"> · عدّل النقاط التي تكسبها من كل بند</span></summary>'+
    TRK().map(ti=>{const hs=HL().filter(h=>h.tr===ti),ps=PL().filter(x=>x.tr===ti);if(!hs.length&&!ps.length)return '';return '<div class="pg" style="--tc:'+tc(ti)+'"><div class="mgh">'+esc(TRACKS[ti])+'</div>'+hs.concat(ps).map(x=>ptsRow(x.id,x.t)).join('')+(ti===0&&ON(HB.f1)?ptsRow('pAz','أذكار بعد الصلاة')+ptsRow('pSn','السنة الراتبة')+ptsRow('pJm','صلاة الجماعة'):'')+extrasOn().filter(x=>x.tr===ti).map(x=>ptsRow(x.id,'⭐ '+x.t)).join('')+'</div>'}).join('')+
    '<div class="pg"><div class="mgh">مكافآت</div>'+BONUS.map(b=>ptsRow(b[0],b[1])).join('')+'</div>'+
    (p.pts&&Object.keys(p.pts).length?'<button class="btn ghost full" data-act="ptsReset">الرجوع للنقاط المقترحة</button>':'')+'</details>';
  html+='<details class="card ptsc"><summary><b>تعريفات النجاح</b><span class="small muted"> · ما يعنيه النجاح في كل مسار</span></summary>';
  TRK().forEach((i,j)=>{const n=TRACKS[i];html+='<div class="pg" style="--tc:'+tc(i)+'"><div class="mgh">'+(j+1)+'. '+esc(n)+'</div><div class="small">'+GOALS[i]+'</div></div>'});
  html+='</details>';
  html+='<div class="card"><b>المصادر</b><div class="small muted">المؤسسة الوطنية للنوم (2015)؛ Paluch وآخرون، Lancet Public Health (2022)؛ الهيئة الأوروبية لسلامة الأغذية EFSA (2010)؛ منظمة الصحة العالمية، إرشادات النشاط البدني (2020)؛ جمعية القلب الأمريكية (2009). هذه أهداف عامة للأصحاء، وتوجيه طبيبك مقدم عليها.</div></div>';
  return html;
}

function thField(){const v=dayTh();return '<div class="field"><label>متى يُعتبر اليوم مكتملًا</label><div class="chips">'+[70,75,80,90,100].map(n=>'<button class="chip num" data-dth="'+n+'" aria-pressed="'+(v===n)+'">'+n+'%</button>').join('')+'</div><span class="small muted">عند الوصول لهذه النسبة مع الصلوات الخمس يكتمل اليوم ويُحتسب في السلسلة.</span></div>'}
function viewProfile(){
  const p=P();
  let html='<div class="row" style="margin-top:14px"><button class="back" data-act="profBack" aria-label="رجوع"><svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button><h1 class="page" style="margin:0">الملف</h1></div>';
  html+='<div class="card"><div class="row spread"><span class="row"><span class="avatar big">'+esc((p.nick||'؟').trim().charAt(0))+'</span><b class="pnick">'+esc(p.nick||'ملفك')+'</b></span><button class="btn ghost" data-act="editProfile">تعديل الملف</button></div></div>';
  html+='<div class="list" style="margin-top:12px"><button class="item" data-goto="plan"><span class="t"><span class="lbl">الخطة</span><span class="sub">أهدافك وبنودك ونقاطها، وتعديلها</span></span><span class="val">فتح</span></button><button class="item" data-fun="usage"><span class="t"><span class="lbl">تقرير الاستخدام</span><span class="sub">مجهول: أيام الفتح والميزات المستعملة فقط</span></span><span class="val">عرض</span></button></div>';
  html+='<h2 class="slot">التفضيلات الشخصية</h2><div class="card">'+themeSeg()+langSeg()+sfxSeg()+thField()+ayahSeg()+(typeof ntSeg==='function'?ntSeg():'')+'</div><div class="why">أي يوم لا تكتمل فيه الصلوات الخمس يُعتبر غير مكتمل، مهما بلغت نسبته.'+(p.sex==='f'?' '+L('وفي أيام العذر أوقفي الصلوات مؤقتًا من مسار الإيمان، فلا ينقص يومك.','On excused days, pause the prayers from the Faith track; your day is not affected.'):'')+'</div>';
  html+='<h2 class="slot">'+L('المواقيت والتقويم','Prayer times and calendar')+'</h2><div class="card">'+calSeg()+'</div>';
  html+='<h2 class="slot">بياناتك</h2>';
  const rd=resetDay||cur;
  html+='<div class="card rst"><b>مسح السجلات</b><div class="small muted">يمسح ما سجلته فقط، وتبقى خطتك وملفك كما هي.</div>'+
    (resetAsk==='day'?'<div class="banner" style="border-color:var(--c1)"><b>مسح سجل يوم '+fmt(rd,{weekday:'long',day:'numeric',month:'long'})+'؟</b><br>ستُحذف كل البنود والتفاصيل والمصروفات المسجلة في هذا اليوم.<div class="row" style="margin-top:10px"><button class="btn ghost" data-act="resetNo">إلغاء</button><button class="btn" style="flex:1;background:var(--c1)" data-act="resetDayYes">نعم، امسح اليوم</button></div></div>':
     resetAsk==='all'?'<div class="banner" style="border-color:var(--c1)"><b>مسح كل السجل؟</b><br>ستُحذف كل الأيام والأسابيع والمهام والنقاط، ويبدأ شهرك الأول من اليوم بنفس خطتك. لا يمكن التراجع، فنزّل نسخة احتياطية أولًا إن أردت.<div class="row" style="margin-top:10px"><button class="btn ghost" data-act="resetNo">إلغاء</button><button class="btn" style="flex:1;background:var(--c1)" data-act="resetAllYes">نعم، امسح كل السجل</button></div></div>':
     '<div class="addrow"><input class="inp num" id="rstDate" type="date" max="'+TODAY+'" value="'+rd+'" aria-label="اليوم"><button class="btn ghost" data-act="resetDayAsk">مسح هذا اليوم</button></div><button class="btn warn full" data-act="resetAllAsk" style="margin-top:8px">مسح كل السجل</button>')+'</div>';
  html+='<div class="card"><b>نسخة احتياطية</b><div class="small muted">'+L('بياناتك محفوظة على هذا الجهاز. نزّل نسخة احتياطية بين حين وآخر، لتسترجع تقدمك إن غيّرت جوالك'+(window.saeyNative?'':' أو مسحت المتصفح')+'.','Your data is saved on this device. Download a backup now and then, so you can get your progress back if you change phones'+(window.saeyNative?'':' or clear the browser')+'.')+'</div><div class="row wrap"><button class="btn ghost" data-act="export">تنزيل النسخة</button><label class="btn ghost" for="impFile" style="cursor:pointer">استرجاع من ملف</label><input id="impFile" type="file" accept=".json,application/json" hidden></div>'+(typeof gdSeg==='function'?gdSeg():'')+'</div>';
  html+='<div class="list" style="margin-top:12px"><button class="item" data-act="tour"><span class="t"><span class="lbl">إعادة الجولة التعريفية</span><span class="sub">شرح سريع لفكرة التطبيق وطريقة استخدامه</span></span><span class="val">ابدأ</span></button></div>';
  html+='<div class="card"><b>حذف كل البيانات</b><div class="small muted">يحذف ملفك وخطتك وكل ما سجلته من هذا الجهاز.</div>'+(wipeAsk?'<div class="banner" style="border-color:var(--c1)"><b>حذف كل البيانات نهائيًا؟</b><br>سيُحذف ملفك وخطتك وكل ما سجلته، ولا يمكن التراجع. نزّل نسخة احتياطية أولًا إن أردت الاحتفاظ بها.<div class="row" style="margin-top:10px"><button class="btn ghost" data-act="wipeNo">إلغاء</button><button class="btn" style="flex:1;background:var(--c1)" data-act="wipeYes">نعم، احذف كل شيء</button></div></div>':'<button class="btn warn" data-act="wipeAsk">حذف كل بياناتي والبدء من جديد</button>')+'</div>';
  html+='<div class="small muted appver" id="appVer">'+L('سعي','Saey')+' · '+L('الإصدار','Version')+' <bdi class="num">'+APP_VER+'</bdi></div>';
  return html;
}
