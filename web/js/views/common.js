// the version shown at the bottom of the profile page; raise it with every published change
const APP_VER='1.7.0';
// views/common.js: DOM helpers ($, esc), the landing page and the onboarding steps.
// All user text is passed through esc() before it reaches innerHTML.
// ---------- ui helpers ----------
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const CHECK='<svg viewBox="0 0 24 24" fill="none" stroke="var(--surface)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
function cfgVal(key){const c=P().cfg&&P().cfg[key];return c||null}

// ---------- header ----------
function header(){
  const ob=!inApp();
  $('#tabs').hidden=ob;$('header.top').hidden=ob;
  const showDate=!ob&&tab==='today';
  $('#dateRow').hidden=!showDate;$('#dayMeterWrap').hidden=!showDate||cat<0;
  const hub=tab==='today'&&cat<0;$('#lvlBox').hidden=ob||tab==='today';$('#xpWrap').hidden=ob;$('#localIco').hidden=true;$('#profBtn').hidden=ob;if(!ob){const nk=(P().nick||'').trim();$('#profBtn').innerHTML=nk?'<span class="avatar">'+esc(nk.charAt(0))+'</span>':icon('user');$('#profBtn').classList.toggle('sel',tab==='profile')}if(!$('#localIco').innerHTML)$('#localIco').innerHTML=icon('cloudoff');
  if(ob)return;
  const xp=xpTotal(),dd0=doneDays(),lv=lvNow(),nx=LV_D[lv+1],lp=lvPct(dd0,lv);
  $('#lvlPill').innerHTML=icon('star')+'<span>'+(lv+1)+'</span><i class="lvbar"><i style="width:'+lp+'%"></i></i>';$('#lvlPill').setAttribute('aria-label','المستوى '+(lv+1)+'، '+fmtN(xp)+' نقطة');$('#lvlPill').title=LV_NAME[lv];
  const st=totalStreak();$('#streak').innerHTML=FLAME+st;$('#streak').title='أيام مكتملة متتالية ('+dayTh()+'% فأكثر)';
  $('#xpTxt').textContent=un(xp,'نقطة');
  $('#xpMeter').style.width=lp+'%';
  const c=cycle();const idx=diff(c.s,cur)+1;
  if(!showDate)return;
  $('#cyclePill').textContent=(idx>=1&&idx<=CYCLE)?('اليوم '+idx+' من '+CYCLE):(idx>CYCLE?'انتهى الشهر':'قبل البداية');
  $('#dayType').textContent=isWork(cur)?(variant==='m'?'يوم دراسة':'يوم عمل'):'عطلة';$('#dayType').className='pill'+(isWork(cur)?'':' off');
  $('#dateLbl').innerHTML='<span class="di">'+esc(hjTx(cur,1)||((idx>=1&&idx<=CYCLE)?L('اليوم '+idx+' من '+CYCLE,'Day '+idx+' of '+CYCLE):''))+'</span>'+'<span class="dw">'+esc(fmt(cur,{weekday:'long'}))+' </span>'+esc(fmt(cur,{day:'numeric',month:'long'}));
  $('#dateBtn').setAttribute('aria-expanded',String(stripOpen));const ws=$('#wkStrip');ws.hidden=!stripOpen;
  if(stripOpen)ws.innerHTML=weekDays(cur).map(k=>'<button class="wd'+(k===cur?' cur':'')+(k===TODAY?' today':'')+'" data-day="'+k+'"'+(k>TODAY||!editable(k)||k<((P()&&P().first)||c.s)?' disabled':'')+'><span>'+['ح','ن','ث','ر','خ','ج','س'][parse(k).getDay()]+'</span><b class="num">'+parse(k).getDate()+'</b></button>').join('');
  $('#dateSub').textContent=fmt(cur,{day:'numeric',month:'long'});
  const list=HLK(cur).filter(h=>sched(h,cur)&&isDaily(h));
  $('#dayMeter').style.width=Math.round(dayRatio(cur)*100)+'%';
  $('#prevDay').disabled=cur<=((P()&&P().first)||c.s)||!editable(addDays(cur,-1));$('#nextDay').disabled=cur>=TODAY;
}

// ---------- landing / sign in ----------
function viewLanding(){
  const badges=[0,1,2,3,4,5,6,7].map(i=>badge(i,1)).join('');
  return '<div class="land"><div class="langtop"><button class="chip" data-lang-set="'+(LANG==='en'?'ar':'en')+'" lang="'+(LANG==='en'?'ar':'en')+'">'+icon('globe')+(LANG==='en'?'العربية':'English')+'</button></div>'+'<div class="iart lab lgrow">'+lotusArt()+BASE.tracks.map((t,i)=>'<span class="tl" style="--a:'+(-i*45)+'deg;--i:'+i+';color:var(--c'+i+')">'+SHORT[i]+'</span>').join('')+'</div>'+'<h1 class="ltitle">سعي</h1><p class="slogan" dir="rtl" lang="ar">﴿وَأَنَّ سَعْيَهُۥ سَوْفَ يُرَىٰ﴾</p><p class="slogtr">“And that his striving will be seen” (53:40)</p><p class="lsub">لكل مسار في حياتك بتلة، تمتلئ بلونه كلما خطوت فيه. خطوة صغيرة كل يوم.</p>'+
   '<div class="card"><button class="btn full" data-act="start">ابدأ</button><label class="btn ghost full" for="impLand" style="cursor:pointer;text-align:center">استعادة نسخة احتياطية</label><input id="impLand" type="file" accept=".json,application/json" hidden>'+(typeof gdCan==='function'&&gdCan()?'<button class="btn ghost full" data-fun="gdLand">'+L('استعادة من Google Drive','Restore from Google Drive')+'</button>':'')+
   ''+'</div></div>';
}
// ---------- onboarding ----------
function onbFrom(p){return{reg:null,step:1,nick:p.nick||'',sex:p.sex,age:p.age,work:p.work.slice(),targets:Object.assign({},p.targets||{}),off:Object.assign({},p.off||{}),cfg:Object.assign({},p.cfg||{}),sel:JSON.parse(JSON.stringify(p.sel||{})),trOff:Object.assign({},p.trOff||{}),xoff:Object.assign({},p.xoff||{}),pts:Object.assign({},p.pts||{}),offFor:isMinorAge(p.age)}}
function tgtFor(h,p,t){const o=t[h.id];return o!=null?o:(h.tgt?h.tgt(p):h.tgtW?h.tgtW(p):h.per)}
// '' when the track has a core daily item (not a limit that only counts once logged) for both work days and days off; otherwise the uncovered day type
function coverGap(ti,off,work){const ty=[];if(work.length)ty.push('work');if(work.length<7)ty.push('off');return ty.find(t=>!HABITS.some(h=>h.tr===ti&&!off[h.id]&&isDaily(h)&&!oBase(h)&&!h.till&&!(h.k==='num'&&h.dir==='max')&&(h.days==='all'||h.days===t)))||''}
function freqTxt(h){const d=h.days==='all'?'يومي':h.days==='work'?'يومي · أيام '+WORK():'يومي · في العطلة';if(h.k==='sv')return 'شهري · ميزانية المصروف';if(h.k==='wk')return 'أسبوعي';if(h.k==='mo')return 'شهري';return d}
function trackField(){
  const tr=onb.trOff||(onb.trOff={});const m=isMinorAge(onb.age);
  return '<div class="field"><label>المسارات التي تتابعها</label><div class="small muted">كلها مفعّلة. أوقف ما لا تريده الآن، ويبقى مسار واحد على الأقل.</div><div class="trsel">'+BASE.tracks.map((t,i)=>{const nm=(m&&MV.tracks[i])||t;const on=!tr[i];return '<button class="trc'+(on?' on':'')+'" data-ob="tr" data-v="'+i+'" aria-pressed="'+on+'" style="--tc:'+tc(i)+'">'+trackIcon(i,on)+'<span>'+esc(nm)+'</span></button>'}).join('')+'</div></div>';
}
function viewDetails(){
  const m=isMinorAge(onb.age);onb.sel=onb.sel||{};
  let h='<h1 class="page">تفاصيل الشهر</h1><p class="small muted" style="margin:0">حدد ما ستقوم به بالتحديد: الأذكار، الكتب، الرياضة وغيرها. اختر أكثر من خيار أو أضف خيارك. عند التسجيل اليومي تختار مما حددته هنا.</p>';
  TRACKS.forEach((name,ti)=>{
    if(onb.trOff&&onb.trOff[ti])return;
    const hs=HABITS.filter(x=>x.tr===ti&&!onb.off[x.id]&&hasDet(x));if(!hs.length)return;
    h+='<div class="card ed" style="--tc:'+tc(ti)+'"><div class="row">'+badge(ti,1)+'<b class="edn">'+name+'</b></div>';
    hs.forEach(x=>{const sel=onb.sel[x.id]||selOf(x,{cfg:onb.cfg,sel:onb.sel});
      h+='<div class="dblock"><div class="lbl">'+esc(DET[x.id].t)+'</div><div class="sub small muted">'+esc(x.t)+'</div>'+selBlock(x,sel,'data-obs="'+x.id+'" data-v')+
      '<div class="addrow"><input class="inp" data-obadd-in="'+x.id+'" type="text" placeholder="أضف خيارًا خاصًا"><button class="btn ghost" data-ob="add" data-v="'+x.id+'">إضافة</button></div>'+
      (x.cfg==='book'?'<div class="addrow"><span class="small muted">صفحات الكتاب الأول</span><input class="inp num ein" data-obpages="1" type="number" inputmode="numeric" min="1" placeholder="250" value="'+esc(onb.cfg.book&&onb.cfg.book.pages||'')+'"></div>':'')+'</div>'});
    h+='</div>';
  });
  h+='<div class="row stickybar"><button class="btn ghost" data-ob="back">رجوع</button><button class="btn" style="flex:1" data-ob="finish">'+(S._held?'حفظ الخطة':'ابدأ الشهر الأول')+'</button></div>';
  return h;
}
function viewOnboard(){
  if(!onb)onb={step:1,nick:'',sex:null,age:null,work:[0,1,2,3,4],targets:{},off:{},cfg:{},sel:{},trOff:{}};
  if(onb.step===1&&!S._held){
    // a new user: name, sex and age only; work days, theme, language and the plan keep their defaults and can be changed later
    const nickPh='مثال: أبو أحمد';
    return '<h1 class="page">عرّفنا بك</h1><p class="small muted" style="margin:0">أسئلة قليلة، ثم تبدأ. نضبط بها أهدافك حسب التوصيات العلمية لعمرك، ومواقيت الصلاة حسب مدينتك.</p>'+
    '<div class="card"><div class="field"><label for="obNick">الاسم الذي تحب أن نناديك به</label><input class="inp" id="obNick" type="text" maxlength="30" placeholder="'+esc(nickPh)+'" value="'+esc(onb.nick)+'"></div>'+
    '<div class="field"><label>الجنس</label><div class="chips">'+[['m','ذكر'],['f','أنثى']].map(([v,t])=>'<button class="chip" data-ob="sex" data-v="'+v+'" aria-pressed="'+(onb.sex===v)+'">'+t+'</button>').join('')+'</div></div>'+
    '<div class="field"><label>الفئة العمرية</label><div class="chips">'+AGES.map(a=>'<button class="chip num" data-ob="age" data-v="'+a+'" aria-pressed="'+(onb.age===a)+'">'+(isMinorAge(a)?'أقل من 18':'<bdi dir="ltr">'+a+'</bdi>')+'</button>').join('')+'</div></div>'+cityField()+'</div>'+
    '<div class="row" style="margin-top:14px"><button class="btn ghost" data-act="toLanding">رجوع</button><button class="btn" style="flex:1" data-ob="next">ابدأ</button></div>';
  }
  if(onb.step===1){
    const nickPh='مثال: أبو أحمد';
    return '<h1 class="page">'+(S._held?'تعديل ملفك':'أهلًا بك')+'</h1><p class="small muted" style="margin:0">نستخدم هذه البيانات لضبط خطتك حسب التوصيات العلمية لعمرك وجنسك. يمكنك تعديلها لاحقًا.</p>'+
    '<div class="card"><div class="field"><label for="obNick">الاسم الذي تحب أن نناديك به</label><input class="inp" id="obNick" type="text" maxlength="30" placeholder="'+esc(nickPh)+'" value="'+esc(onb.nick)+'"></div>'+
    '<div class="field"><label>الجنس</label><div class="chips">'+[['m','ذكر'],['f','أنثى']].map(([v,t])=>'<button class="chip" data-ob="sex" data-v="'+v+'" aria-pressed="'+(onb.sex===v)+'">'+t+'</button>').join('')+'</div></div>'+
    '<div class="field"><label>الفئة العمرية</label><div class="chips">'+AGES.map(a=>'<button class="chip num" data-ob="age" data-v="'+a+'" aria-pressed="'+(onb.age===a)+'">'+(isMinorAge(a)?'أقل من 18':'<bdi dir="ltr">'+a+'</bdi>')+'</button>').join('')+'</div>'+(isMinorAge(onb.age)?'<div class="small muted">نسخة مبسطة: الدراسة بدل العمل، والمصروف بدل الحياة المالية، وأهداف صحية تناسب عمرك.</div>':'')+'</div>'+
    '<div class="field"><label>أيام '+(isMinorAge(onb.age)?'الدراسة':'العمل')+'</label><div class="chips">'+DAYN.map((d,i)=>'<button class="chip" data-ob="work" data-v="'+i+'" aria-pressed="'+onb.work.includes(i)+'">'+d+'</button>').join('')+'</div></div>'+cityField()+trackField()+themeSeg()+langSeg()+'</div>'+
    '<div class="row" style="margin-top:14px">'+(S._held?'<button class="btn ghost" data-act="cancelEdit">إلغاء</button>':'<button class="btn ghost" data-act="toLanding">رجوع</button>')+'<button class="btn" style="flex:1" data-ob="next">التالي: خطتك</button></div>';
  }
  if(onb.step===3)return viewDetails();
  const pp={sex:onb.sex,age:onb.age};const T=onb.targets;
  let h='<h1 class="page">خطتك للشهر الأول</h1><p class="small muted" style="margin:0">هذه الخطة المقترحة لك'+(onb.nick?' يا '+esc(onb.nick):'')+'. عدّل أي هدف، أو أوقف أي بند لا يناسبك. البنود الأساسية اليومية هي التي تُحسب في نسبة يومك.</p>';
  TRACKS.forEach((name,ti)=>{
    if(onb.trOff&&onb.trOff[ti])return;
    h+='<div class="card ed" style="--tc:'+tc(ti)+'"><div class="row">'+badge(ti,1)+'<div><b class="edn">'+name+'</b><div class="small muted">'+GOALS[ti]+'</div></div></div>';
    HABITS.filter(x=>x.tr===ti&&!x.till&&!x.rm).forEach(x=>{
      const off=!!onb.off[x.id];const sci=x.sci?SCI[x.sci](pp):null;let ctl='';
      if(x.k==='num'||x.id==='s4'){const v=tgtFor(x,pp,T);ctl='<span class="ev"><input class="inp ein num" type="number" inputmode="decimal" min="0" step="'+(x.step||1)+'" data-obt="'+x.id+'" value="'+v+'" aria-label="'+esc(x.t)+'"><span class="small muted">'+(x.dir==='max'?'حد أعلى ':'')+uw(v,x.unit)+'</span></span>'}
      else if(x.k==='sv'){const v=tgtFor(x,pp,T);ctl='<span class="ev"><input class="inp ein num" type="number" inputmode="numeric" min="0" step="100" data-obt="'+x.id+'" value="'+v+'" aria-label="'+esc(x.t)+'"><span class="small muted">'+L((curU()+' ميزانية').trim(),(curU()+' budget').trim())+'</span></span>'}
      else if(x.k==='wk'||x.k==='mo'){const v=tgtFor(x,pp,T);ctl='<span class="ev"><input class="inp ein num" type="number" inputmode="numeric" min="1" max="31" data-obt="'+x.id+'" value="'+v+'" aria-label="'+esc(x.t)+'"><span class="small muted">'+uw(v,'مرة')+(x.k==='wk'?' أسبوعيًا':' شهريًا')+'</span></span>'}
      let cf='';if(x.cfg&&CFG[x.cfg]){const c=onb.cfg[x.cfg];cf='<input class="inp ecf" list="dl-'+x.cfg+'" data-obc="'+x.cfg+'" placeholder="'+esc(CFG[x.cfg].t)+': اختر أو اكتب" value="'+esc(c?c.name:'')+'"><datalist id="dl-'+x.cfg+'">'+CFG[x.cfg].opts.map(o=>'<option value="'+esc(o)+'">').join('')+'</datalist>'}
      h+='<div class="erow'+(off?' off':'')+'"><button class="etg" data-ob="off" data-v="'+x.id+'" aria-pressed="'+!off+'" aria-label="تفعيل '+esc(x.t)+'"><span class="box">'+CHECK+'</span></button><div class="t"><span class="lbl">'+esc(x.t)+'</span><span class="sub">'+freqTxt(x)+' · '+(isOpt(x)?'اختياري':'أساسي')+' · '+un(onb.pts&&onb.pts[x.id]!=null?onb.pts[x.id]:ptsDef(x.id),'نقطة')+(x.k==='multi'?' لكل صلاة':'')+'</span>'+(x.k==='multi'&&onb.sex==='f'&&!off?'<span class="sub">'+L('وفي أيام العذر أوقفي الصلوات مؤقتًا من مسار الإيمان، فلا ينقص يومك.','On excused days, pause the prayers from the Faith track; your day is not affected.')+'</span>':'')+(sci&&!off?'<details><summary>لماذا هذا الرقم؟</summary><div class="why">'+esc(sci.why)+'</div></details>':'')+'</div>'+(off?'':ctl)+'</div>';
    });
    const xsT=EXTRAS.filter(x=>x.tr===ti);if(xsT.length){h+='<div class="xhead">'+icon('star')+'مهام إضافية (اختيارية) · نقاط إضافية لا تؤثر على نسبة اليوم</div>';xsT.forEach(x=>{const off=!!(onb.xoff&&onb.xoff[x.id]);const pv=onb.pts&&onb.pts[x.id]!=null?onb.pts[x.id]:x.defP;
      h+='<div class="erow'+(off?' off':'')+'"><button class="etg" data-ob="xoff" data-v="'+x.id+'" aria-pressed="'+!off+'" aria-label="تفعيل '+esc(x.t)+'"><span class="box">'+CHECK+'</span></button><div class="t"><span class="lbl">'+esc(x.t)+'</span><span class="sub">'+(x.k==='multi'?'لكل صلاة':'لكل يوم')+(x.why?' · '+esc(x.why):'')+'</span></div>'+(off?'':'<span class="ev"><input class="inp ein num" type="number" inputmode="numeric" min="0" max="999" data-obp="'+x.id+'" value="'+pv+'" aria-label="نقاط '+esc(x.t)+'"><span class="small muted">نقطة</span></span>')+'</div>'})}
    PROJECTS.filter(x=>x.tr===ti).forEach(x=>{const off=!!onb.off[x.id];
      h+='<div class="erow'+(off?' off':'')+'"><button class="etg" data-ob="off" data-v="'+x.id+'" aria-pressed="'+!off+'" aria-label="تفعيل '+esc(x.t)+'"><span class="box">'+CHECK+'</span></button><div class="t"><span class="lbl">مهمة: '+esc(x.t)+'</span><span class="sub">'+un(x.steps.length,'خطوة')+' · الأسبوع '+x.week+'</span></div></div>'});
    h+='</div>';
  });
  h+='<div class="row stickybar"><button class="btn ghost" data-ob="back">رجوع</button><button class="btn" style="flex:1" data-ob="finish">'+(S._held?'حفظ الخطة':'ابدأ الشهر الأول')+'</button></div>';
  return h;
}
