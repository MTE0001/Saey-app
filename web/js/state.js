// state.js: the saved state S {profile, days, weeks, proj}, saving to localStorage, day scoring
// (petal percentages, streaks, points), undo, backup export and restore. Needs plan.js.
// ---------- state ----------
let S={profile:null,days:{},weeks:{},proj:{}};
let prevTab='today',resetAsk=null,resetDay=null,wipeAsk=false;
// the app is open once a profile exists; before that the landing page and onboarding show
const inApp=()=>!!P();
let cur=TODAY,tab='today',wkCur=weekStart(TODAY),note='',onb=null;
const LS='growth-tracker-v2';
// the date moves on at midnight even if the app stays open
function dayTick(){const t=keyOf(new Date());if(t===TODAY)return false;const was=TODAY;TODAY=t;if(cur===was)cur=t;if(wkCur===weekStart(was))wkCur=weekStart(t);try{render()}catch(e){}return true}
setInterval(dayTick,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)dayTick()});window.addEventListener('focus',dayTick);document.addEventListener('pointerdown',dayTick,true);document.addEventListener('click',dayTick,true);
function lsLoad(){try{const v=JSON.parse(localStorage.getItem(LS)||'null');if(v&&v.days)S=v}catch(e){}}
// saves the whole state on this device; if storage is full or blocked, says so once per session
let saveWarned=false;
function lsSave(){mrSoon();try{localStorage.setItem(LS,JSON.stringify(S));return true}catch(e){if(!saveWarned){saveWarned=true;setTimeout(()=>toast('تعذّر الحفظ على هذا الجهاز. نزّل نسخة احتياطية من الملف الشخصي'),0)}return false}}
// ---------- second copy inside the phone app ----------
// localStorage belongs to the phone's web engine, and Android or iOS may clear it when space runs low. Inside the app
// (native.js defines saeyNative.mirror) the same text is also kept in a file in the app's private folder, and read back only
// when localStorage comes up empty. The file never leaves the phone and is deleted with "حذف كل البيانات" or with the app.
const mr=()=>window.saeyNative&&window.saeyNative.mirror,MR_WIPE='gp-wiped';let mrT=null;
function mrSoon(){if(!mr())return;clearTimeout(mrT);mrT=setTimeout(mrSave,1500)}
function mrSave(){clearTimeout(mrT);mrT=null;if(!mr())return;const ls={};
  try{if(!localStorage.getItem(LS))return;for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k===LS||/^gp-/.test(k))ls[k]=localStorage.getItem(k)}}catch(e){return}
  Promise.resolve().then(()=>mr().save(JSON.stringify({v:1,at:Date.now(),ls}))).catch(()=>{})}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mrT)mrSave()});
function mrClear(){clearTimeout(mrT);mrT=null;if(!mr())return;try{localStorage.setItem(MR_WIPE,'1')}catch(e){}
  Promise.resolve().then(()=>mr().clear()).then(()=>{try{localStorage.removeItem(MR_WIPE)}catch(e){}}).catch(()=>{})}
// start-up, only when nothing is saved: bring the file back and start again, so language and theme come back too
async function mrBoot(){if(!mr()||P())return false;try{if(localStorage.getItem(MR_WIPE)){mrClear();return false}}catch(e){}
  let o=null;try{o=await mr().load()}catch(e){}
  if(!o||!isObj(o.ls)||typeof o.ls[LS]!=='string'||P()||onb)return false;
  let s=null;try{s=JSON.parse(o.ls[LS])}catch(e){}if(!s||!isObj(s.days)||!isObj(s.profile))return false;
  let kept=false;try{Object.keys(o.ls).forEach(k=>{if(localStorage.getItem(k)==null)localStorage.setItem(k,o.ls[k])});kept=!!localStorage.getItem(LS)}catch(e){}
  if(kept){mrReload();return true}
  S=s;render();return true}
function mrReload(){location.reload()}
// every change goes through here; the id names what changed (kept for the future Android storage)
function persist(id,data){lsSave()}
const P=()=>S.profile;
// ---------- results kept per day and per week ----------
// Points, levels, streaks and milestones look at every saved day on every tap. A day's result depends only on what was
// logged that day and on the plan, so it is computed once and reused until that day's record or the plan changes.
// setDay always stores a new object for the day, so comparing the object is enough to notice a change.
const dcD=new Map(),dcW=new Map();let dcP=null,dcV='',dcSig='';
function dcSync(){const p=P();if(p===dcP&&variant===dcV)return;dcP=p;dcV=variant;syncCustom();
  const s=p?JSON.stringify([variant,p.age,p.sex,p.start,p.first,p.work,p.dayTh,p.targets,p.off,p.trOff,p.pts,p.tHist,p.custom,p.uz,p.ram,p.hjAdj]):'';
  if(s!==dcSig){dcSig=s;dcD.clear();dcW.clear()}}
function dcDay(k){dcSync();const d=S.days[k];let e=dcD.get(k);if(!e||e.d!==d){e={d,cat:[]};dcD.set(k,e)}return e}
function dcWeek(w){dcSync();const ds=weekDays(w);let e=dcW.get(ds[0]);if(!e||ds.some((k,i)=>e.r[i]!==S.days[k])){e={r:ds.map(k=>S.days[k]),cat:[]};dcW.set(ds[0],e)}return e}
const isWork=k=>{const p=P();return !!(p&&p.work||[]).includes(parse(k).getDay())};
// an item with a start date (since) does not exist before it; one with optTill was optional up to that day and core after it
const live=(h,k)=>(!h.since||k>=h.since)&&(!h.till||k<=h.till);
// the user's own items also have an end; a weekly one belongs to every week it was live in
const cuLive=(h,k)=>h.k==='wk'?weekDays(k)[6]>=h.since&&(!h.till||weekStart(k)<=h.till):live(h,k);
const sched=(h,k)=>live(h,k)&&!((h.id==='f1'||h.id==='rf')&&excused(k))&&(h.days==='all'||(h.days==='work')===isWork(k));
// teens: the TEEN_OPT items are optional from the day after this change (or from the first day, for anyone who starts later)
const teenLite=k=>{if(variant!=='m')return false;const p=P(),f=(p&&(p.first||p.start))||TODAY;return (k||TODAY)>=(f>='2026-12-02'?f:'2026-12-03')};
const oBase=h=>!!h.o||(variant==='m'&&TEEN_OPT.includes(h.id));
const isOpt=(h,k)=>!!h.o||(!!h.optTill&&(k||TODAY)<=h.optTill)||(TEEN_OPT.includes(h.id)&&teenLite(k));
const reqDays=(h,days)=>days.filter(d=>sched(h,d)&&!isOpt(h,d));
const V=(k,id)=>S.days[k]&&S.days[k].v?S.days[k].v[id]:undefined;
const N=(k,id)=>S.days[k]&&S.days[k].n?S.days[k].n[id]:undefined;
const tgtNow=h=>{const o=P().targets&&P().targets[h.id];return o!=null?o:(h.tgt?h.tgt(P()):h.tgtW?h.tgtW(P()):h.per)};
// targets in force on a past day: tHist keeps the targets of each finished period (till = its last day)
const hAt=k=>{const H=P()&&P().tHist;if(!k||!H||!H.length)return null;for(const e of H)if(k<=e.till)return e;return null};
const tgt=(h,k)=>{const e=hAt(k);if(e&&e.t&&e.t[h.id]!=null)return e.t[h.id];return tgtNow(h)};
const offAt=k=>{const e=hAt(k);return e&&e.off?e:P()};const trOnK=(ti,k)=>{const s=offAt(k);return !(s&&s.trOff&&s.trOff[ti])};const ONK=(x,k)=>{const s=offAt(k);return trOnK(x.tr,k)&&!(s&&s.off&&s.off[x.id])&&(!x.cu||cuLive(x,k))&&(!x.rm||ramK(k)||V(k,x.id)!=null)};const HLK=k=>HABITS.filter(x=>ONK(x,k));
const per=(h,k)=>(h.k==='wk'||h.k==='mo')?tgt(h,k):h.per;
function done(h,k){if(h.k==='sv')return false;const v=V(k,h.id);if(h.k==='multi')return Array.isArray(v)&&v.filter(Boolean).length===h.parts.length;if(h.k==='num'){if(v==null||v==='')return h.dir==='max';return h.dir==='max'?v<=tgt(h,k):v>=tgt(h,k)}return !!v}
// monthly saving: income minus spending over the month so far
const monthDays=()=>cycle().days.filter(d=>d<=TODAY);
const spentAmt=()=>txSum(monthDays(),'out');const hasSpend=()=>monthDays().some(d=>TX(d).length);
// budget is judged at month end: logged spending stayed within the monthly budget
const budgetOk=()=>hasSpend()&&spentAmt()<=tgt(HB.m1);
const budgetPace=()=>{const c=cycle();return tgt(HB.m1)*Math.min(c.days.length,monthDays().length)/c.days.length};
const saveMet=()=>budgetOk()&&TODAY>=cycle().end;
// a limit item (like screen time) only counts toward a track once it is logged
const cdItem=(h,k)=>!(h.k==='num'&&h.dir==='max'&&(V(k,h.id)==null||V(k,h.id)===''));
function catDay(ti,k){const c=dcDay(k).cat;return c[ti]!==undefined?c[ti]:(c[ti]=catDay0(ti,k))}
function catDay0(ti,k){if(!trOnK(ti,k))return null;const l=HLK(k).filter(h=>h.tr===ti&&isDaily(h)&&!isOpt(h,k)&&sched(h,k)&&cdItem(h,k));return l.length?l.every(h=>done(h,k)):null}
function catWeek(ti,k){const c=dcWeek(k).cat;return c[ti]!==undefined?c[ti]:(c[ti]=catWeek0(ti,k))}
function catWeek0(ti,k){
  const days=weekDays(k);if(!trOnK(ti,days[6]))return null;const l=HLK(days[6]).filter(h=>h.tr===ti&&!h.o&&h.k!=='mo'&&h.k!=='sv'&&(!isDaily(h)||reqDays(h,days).length));if(!l.length)return null;
  return l.every(h=>{const c=cnt(h,days);if(h.k==='wk')return c>=per(h);if(h.per)return c>=h.per;const rd=reqDays(h,days);return cnt(h,rd)>=Math.round(rd.length*0.85)});
}
function catMonth(ti){
  if(!trOn(ti))return null;const c=cycle();const hs=HL().filter(h=>h.tr===ti&&!oBase(h));if(!hs.length&&!PL().some(p=>p.tr===ti))return null;
  return hs.every(h=>h.k==='sv'?saveMet():cnt(h,isDaily(h)?reqDays(h,c.days):c.days)>=monthTarget(h))&&PL().filter(p=>p.tr===ti).every(projDone);
}
function catLevels(ti,k){return{d:catDay(ti,k),w:catWeek(ti,k),m:catMonth(ti)}}
function catLevel(ti,k){const L=catLevels(ti,k);return L.m?3:L.w?2:L.d?1:0}
function catProgress(ti,k){const l=HLK(k).filter(h=>h.tr===ti&&sched(h,k)&&isDaily(h)&&!isOpt(h,k)&&cdItem(h,k));if(!l.length){const w=HLK(k).filter(h=>h.tr===ti&&!h.o&&!isDaily(h));const days=weekDays(k),cd=cycle().days;const a=w.reduce((s,h)=>s+(h.k==='sv'?budgetProg():h.k==='mo'?Math.min(1,cnt(h,cd)/Math.max(1,per(h))):Math.min(1,cnt(h,days)/Math.max(1,per(h)))),0);return{d:+a.toFixed(2),n:w.length,wk:true}}const W=l.reduce((a,h)=>a+hW(h,k),0);return{d:l.reduce((a,h)=>a+hW(h,k)*prog(h,k),0)/W*l.length,n:l.length}}
// money point fill: share of the month passed while spending stays within the paced budget
function budgetProg(){if(!hasSpend())return 0;const c=cycle(),f=Math.min(1,monthDays().length/c.days.length),sp=spentAmt(),pc=budgetPace(),b=tgt(HB.m1);if(sp>b)return 0;return sp<=pc?f:Math.max(0,f*(1-(sp-pc)/Math.max(1,b)))}
const FLAME='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c1 3.5 5 5.5 5 11a5 5 0 0 1-10 0c0-2.5 1.2-4 2.5-5 .2 1.6 1 2.6 2 3 0-3.5-.8-6 .5-9z"/></svg>';
const LV_D=[0,3,7,14,30,60,100,150,220,300];
const LV_NAME=['البداية','المثابر','الملتزم','المنضبط','المتقدم','المتمكن','الراسخ','الملهم','القدوة','المتميز'];
// points per task: defaults below, each can be changed by the user in the plan tab
const BONUS=[['bDone','يوم مكتمل',20],['bDay','إكمال بنود المسار في يوم',10],['bWeek','إكمال أهداف المسار في أسبوع',50],['bMonth','إكمال أهداف المسار في الشهر',200],['bPri','إنجاز أولوية أسبوعية',10],['bRev','إكمال المراجعة الأسبوعية',30]];
function ptsDef(id){if(id==='pAz')return 2;if(id==='pSn')return 3;if(id==='pJm')return 27;const h=HB[id];if(h)return h.p0!=null?h.p0:10;const b=BONUS.find(x=>x[0]===id);if(b)return b[2];return 10}
function cleanPts(o){const r={};Object.keys(o).forEach(k=>{if(o[k]!=null&&o[k]!==''&&+o[k]!==ptsDef(k))r[k]=+o[k]});return r}
function pts(id,k){const e=k&&hAt(k),ps=e&&e.pts?e.pts:(P()&&P().pts),o=ps&&ps[id];return o!=null&&o!==''&&!isNaN(o)?+o:ptsDef(id)}
function ptsUnit(id){if(id==='pAz'||id==='pSn')return 'إضافة لكل صلاة';if(id==='pJm')return 'ضعف نقاط الصلاة';const h=HB[id];if(h&&h.k==='sv')return 'عند الالتزام بالميزانية في نهاية الشهر';if(h&&h.k==='multi')return 'لكل صلاة';if(h&&isDaily(h))return 'عند إكمال الهدف اليومي';if(h&&h.k==='wk')return 'عند إكمال الهدف الأسبوعي';if(h&&h.k==='mo')return 'عند إكمال الهدف الشهري';if(PROJECTS.some(p=>p.id===id))return 'لكل خطوة';return ''}
// prayer levels: 1 done, 2 with post-prayer adhkar, 3 with sunnah and adhkar; +4 when prayed in congregation
const prDec=v=>{const n=v===true?1:(+v||0);return n>4?{l:n-4,j:true}:{l:n,j:false}};
const prEnc=(l,j)=>l?l+(j?4:0):0;
function prayOne(v,k){const d=prDec(v);if(!d.l)return 0;return (d.j?pts('f1',k)*pts('pJm',k):pts('f1',k))+(d.l>=2?pts('pAz',k):0)+(d.l>=3?pts('pSn',k):0)}
function prayPts(k){const v=V(k,'f1');return Array.isArray(v)?v.reduce((a,x)=>a+prayOne(x,k),0):0}
// at: the prayer's time that day (hours), now: its time has begun and it is the current one
function prayBtn(p,i,val,k,at,now){const d=prDec(val);
  return '<button class="pray'+(d.j?' jm':'')+(now?' now':'')+'" data-pr="'+i+'" aria-pressed="'+!!d.l+'" style="--pc:'+PRAY_COL[i]+'" title="اضغط مطولًا للتفاصيل"><span class="pic"><svg viewBox="0 0 24 24" aria-hidden="true">'+PRAY_IC[i]+'</svg></span><span class="pnm">'+(k?prN(i,k):p)+'</span>'+(at?'<bdi class="ptm num" dir="ltr">'+clk(at)+'</bdi>':'')+(d.l?'<span class="plv" aria-hidden="true">'+(d.j?'<b>27×</b>':'')+(d.l>=2?'<i></i>':'')+(d.l>=3?'<i></i>':'')+'</span>':'')+'</button>'}
function prEarly(i){if(dayTick())return true;if(cur!==TODAY)return false;const v=(V(cur,'f1')||[])[i];if(v)return false;const h=nowH(),PH=PRAY_H();if(!PH)return false;const t=PH[i];if(h>=t-1/3)return false;toast(L('وقت '+prN(i,TODAY)+' '+clk(t),prN(i,TODAY)+' is at '+clk(t)),null,2600);return true}
function prayPop(i,el){if(prEarly(i))return;closePop();
  // four options stacked right above the thumb; the nearest one is the plain prayer
  const opts=[[1,'صلاة'],[2,'مع الأذكار'],[3,'مع السنة'],[5,'جماعة']];
  const d=document.createElement('div');d.id='ppop';d.className='ppop simple';d.setAttribute('role','menu');
  d.innerHTML=opts.slice().reverse().map(([c,t])=>'<button class="pc'+(c>4?' j':'')+'" data-pcode="'+c+'" role="menuitem"><span>'+t+'</span><b class="num">+'+prayOne(c)+'</b></button>').join('');
  document.body.appendChild(d);if(LANG==='en')trNode(d);
  const r=el.getBoundingClientRect(),fx=lpXY?lpXY[0]:r.left+r.width/2,fy=lpXY?lpXY[1]:r.top,h=d.offsetHeight,w=d.offsetWidth;
  let top=fy-h-28;if(top<8)top=8;
  d.style.top=top+'px';d.style.left=Math.max(10,Math.min(innerWidth-w-10,fx-w/2))+'px';
  d.addEventListener('click',e=>{const c=e.target.closest('[data-pcode]');if(!c)return;applyPcode(i,+c.dataset.pcode)});
}
function applyPcode(i,code){if(!$('#ppop'))return;lpActive=false;const a=(V(cur,'f1')||[false,false,false,false,false]).slice();a[i]=code?code:false;closePop();watch(0,()=>setDay(cur,'f1',a.some(Boolean)?a:null))}
function closePop(){const p=$('#ppop');if(p)p.remove()}
document.addEventListener('pointerdown',e=>{const p=$('#ppop');if(p&&!e.target.closest('#ppop'))setTimeout(()=>{if(!lpFired||Date.now()-lpAt>400)closePop()},0)},true);
addEventListener('scroll',()=>{if(!lpFired||Date.now()-lpAt>600)closePop()},{passive:true});
function prayRender(ctx){const b=pts('f1'),opt=[[1,'تمت الصلاة',b],[2,'الصلاة وأذكار ما بعدها',b+pts('pAz')],[3,'الصلاة والسنة الراتبة والأذكار',b+pts('pAz')+pts('pSn')]];
  const tot=prayOne(prEnc(ctx.l,ctx.j));
  let h='<h3>صلاة '+HB.f1.parts[ctx.i]+'</h3><div class="list plist">'+opt.map(([l,t,p])=>'<button class="item'+(ctx.l===l?' on':'')+'" data-plv="'+l+'"><span class="box">'+CHECK+'</span><span class="t"><span class="lbl">'+t+'</span></span><span class="val num">+'+p+'</span></button>').join('')+'</div>';
  h+='<button class="item jmtog'+(ctx.j?' on':'')+'" data-pj="1"><span class="box">'+CHECK+'</span><span class="t"><span class="lbl">صليتها في جماعة</span><span class="sub">نقاط الصلاة × '+pts('pJm')+'</span></span><span class="val num">×'+pts('pJm')+'</span></button>';
  h+='<div class="ptot"><span>مجموع نقاط هذه الصلاة</span><b class="num">'+tot+'</b></div>';
  h+='<div class="why">«صلاة الجماعة أفضل من صلاة الفذ بسبع وعشرين درجة» (البخاري 645، مسلم 650). و«من صلى اثنتي عشرة ركعة في يوم وليلة بُني له بهن بيت في الجنة» (مسلم 728). وأذكار دبر الصلاة: «من سبّح الله في دبر كل صلاة ثلاثًا وثلاثين...» (مسلم 597). والنقاط هنا للتحفيز على المتابعة، لا لقياس الأجر.</div>';
  h+='<div class="row">'+(ctx.had?'<button class="btn warn" data-s="pclear">إلغاء التسجيل</button>':'')+'<button class="btn" style="flex:1" data-s="psave">حفظ</button></div>';
  openSheet(h,ctx)}
function xpTotal(){
  if(!P())return 0;let xp=0;const ws=new Set(),ms={};
  Object.keys(S.days).forEach(k=>{if(k>TODAY)return;ws.add(weekStart(k));xp+=dayXp(k);
    const e=dcDay(k);if(!e.mo)e.mo=HLK(k).filter(h=>h.k==='mo'&&V(k,h.id)).map(h=>h.id);
    e.mo.forEach(id=>{const m=k.slice(0,7)+id;ms[m]=(ms[m]||0)+1});
  });
  Object.keys(S.weeks).forEach(w=>ws.add(w));
  ws.forEach(w=>{const e=dcWeek(w);if(e.xp===undefined){const days=weekDays(w);e.xp=0;HLK(days[6]).filter(h=>h.k==='wk').forEach(h=>{const t=Math.max(1,per(h,w));e.xp+=Math.round(pts(h.id,days[6])*Math.min(cnt(h,days),t)/t)});
      for(let t=0;t<8;t++)if(catWeek(t,w))e.xp+=pts('bWeek')}
    xp+=e.xp;const wk=S.weeks[w];if(wk){xp+=pts('bPri')*wk.done.filter(Boolean).length;if(wk.rev)xp+=pts('bRev')}});
  Object.keys(ms).forEach(m=>{const h=HB[m.slice(7)];if(!h)return;const t=Math.max(1,per(h));xp+=Math.round(pts(h.id)*Math.min(ms[m],t)/t)});
  Object.keys(S.proj).forEach(k=>{xp+=pts(k.split('_')[0])});
  for(let t=0;t<8;t++)if(catMonth(t))xp+=pts('bMonth');
  if(ON(HB.m1)&&saveMet())xp+=pts('m1');
  return xp+((P()&&P().bankXp)||0);
}
// the level rises with the number of complete days and never drops
function levelOf(n){let l=0;while(l<LV_D.length-1&&n>=LV_D[l+1])l++;return l}
const doneDays=()=>Object.keys(S.days).filter(k=>k<=TODAY&&dayDone(k)).length;
// how far the current level's bar has filled; the level never drops, so the count of days may be below its start
const lvPct=(n,l)=>{const nx=LV_D[l+1];return nx?Math.max(0,Math.min(100,Math.round((n-LV_D[l])/(nx-LV_D[l])*100))):100};
const lvNow=()=>Math.max(levelOf(doneDays()),(P()&&P().lvMax)||0);
function syncLv(){if(!P())return;const l=levelOf(Object.keys(S.days).filter(k=>k<TODAY&&dayDone(k)).length);if(l>(P().lvMax||0))setProfile(Object.assign({},P(),{lvMax:l}))}
const dayTh=k=>{const e=hAt(k);if(e&&e.th)return e.th;const v=P()&&P().dayTh;return v?+v:80};
// one-time hints, shown when they become useful
function hintLater(msg,ms){let n=0;const go=()=>{const t=$('#toast'),c=$('#cele'),sh=$('#sheet');const busy=(t&&!t.classList.contains('hide'))||(c&&!c.hidden)||(sh&&!sh.hidden)||$('#intro');if(busy&&n++<40){setTimeout(go,500);return}if(!busy)toast(msg,null,5200)};setTimeout(go,ms||600)}
function tipOnce(key,msg,ms){if(key==='lp'&&P()&&P().introSeen)return;try{if(localStorage.getItem('gp-tip-'+key))return;localStorage.setItem('gp-tip-'+key,'1')}catch(e){return}hintLater(msg,ms)}
// after a celebration or on opening the app: ask to save progress after the first completed day (and once more after 7)
let promptT=null,promptAt=0;
function maybePrompt(){clearTimeout(promptT);promptT=setTimeout(()=>{if(Date.now()-promptAt<90000)return;
  if(!inApp()||tab!=='today'||cat>=0||cur!==TODAY||sheetCtx||!$('#cele').hidden||$('#coach')||$('#intro'))return;const p=P();
  const dd=doneDays(),need=dd>=7?7:dd>=1?1:0;
  if(need&&(p.saveAsk||0)<need){setProfile(Object.assign({},p,{saveAsk:need}));promptAt=Date.now();
    // on the phone with the Google Drive copy already on, there is nothing to ask; otherwise offer it first
    const dr=typeof gdCan==='function'&&gdCan();if(dr&&gdGet().on)return;
    if(dr){openSheet('<h3>'+icon('check')+' '+L('احفظ تقدمك','Keep your progress safe')+'</h3><div class="why">'+(dd>=7?L('أكملت '+un(dd,'يوم')+'، أحسنت.','You completed '+un(dd,'يوم')+'. Well done.'):L('أكملت أول يوم، أحسنت.','You completed your first day. Well done.'))+' '+L('بياناتك محفوظة على هذا الجوال فقط. شغّل نسخة يومية في Google Drive الخاص بك، لتسترجع تقدمك إن غيّرت جوالك.','Your data is only on this phone. Turn on a daily copy in your own Google Drive, so you can get your progress back on a new phone.')+'</div><button class="btn full" data-fun="gdOn">'+L('نسخة تلقائية في Google Drive','Automatic copy in Google Drive')+'</button><div class="row wrap"><button class="btn ghost" data-s="closeInfo">'+L('لاحقًا','Later')+'</button><button class="btn ghost" style="flex:1" data-s="doExport">'+L('تنزيل ملف','Download a file')+'</button></div>',{type:'info'});return}
    openSheet('<h3>'+icon('check')+' احفظ نسخة من تقدمك</h3><div class="why">'+(dd>=7?'أكملت '+un(dd,'يوم')+'، أحسنت.':'أكملت أول يوم، أحسنت.')+' بياناتك محفوظة على هذا الجهاز؛ نزّل نسخة احتياطية لتسترجع تقدمك إن غيّرت جوالك.</div><div class="row"><button class="btn ghost" data-s="closeInfo">لاحقًا</button><button class="btn" style="flex:1" data-s="doExport">تنزيل نسخة احتياطية</button></div>',{type:'info'})}
},700)}
const prayersAll=k=>!ONK(HB.f1,k)||excused(k)||prayed(k)>=HB.f1.parts.length;
// a day is complete when the day's share reaches the threshold and all five prayers are logged
const dayDone=k=>{const e=dcDay(k);return e.done!==undefined?e.done:(e.done=dailyReq(k).length>0&&dayRatio(k)>=dayTh(k)/100-1e-9&&prayersAll(k))};
const dailyReq=k=>HLK(k).filter(h=>sched(h,k)&&isDaily(h)&&!isOpt(h,k)&&cdItem(h,k));
const dailyOpt=k=>HLK(k).filter(h=>sched(h,k)&&isDaily(h)&&isOpt(h,k));
// weight of an item in the day's share: its points (prayers count at the plain prayer value)
const hW=(h,k)=>h.k==='multi'?pts('f1',k)*h.parts.length:Math.max(0,pts(h.id,k));
// progress of one daily item: prayers by count, numbers toward their target, the rest done or not
// progress of one item: prayers by count, numbers toward their target (a limit loses value gradually up to twice the limit), the rest done or not
function prog(h,k){const v=V(k,h.id);if(h.k==='multi')return Array.isArray(v)?Math.min(1,v.filter(Boolean).length/h.parts.length):0;
  if(h.k==='num'){if(v==null||v==='')return h.dir==='max'?1:0;const t=tgt(h,k);if(h.dir==='max'){if(+v<=t)return 1;return t>0?Math.max(0,1-(+v-t)/t):0}return t>0?Math.max(0,Math.min(1,+v/t)):1}
  return V(k,h.id)?1:0}
// optional items fill the gap left by mandatory ones; the share stops at 100%
function dayRatio(k){const e=dcDay(k);return e.ratio!==undefined?e.ratio:(e.ratio=dayRatio0(k))}
function dayRatio0(k){const r=dailyReq(k);const tw=tdW(k),den=r.reduce((a,h)=>a+hW(h,k),0)+tw.den;if(!den)return 0;const num=r.concat(dailyOpt(k)).reduce((a,h)=>a+hW(h,k)*prog(h,k),0)+tw.num;return Math.min(1,num/den)}
function isPaused(k){return false}
// a paused day is skipped; one missed day per calendar week is forgiven automatically
function streak(test){let k=TODAY,n=0;const used=new Set(),f0=Object.keys(S.days).sort()[0]||TODAY;if(test(k)!==true)k=addDays(k,-1);for(let i=0;i<400;i++){if(isPaused(k)){k=addDays(k,-1);continue}const r=test(k);if(r===null){k=addDays(k,-1);continue}if(!r){const w=weekStart(k);if(used.has(w)||addDays(k,-1)<f0)break;used.add(w);k=addDays(k,-1);continue}n++;k=addDays(k,-1)}return n}
const totalStreak=()=>streak(k=>S.days[k]?dayDone(k):false);
const catStreak=ti=>streak(k=>{if(k<cycle().s)return false;const r=catDay(ti,k);return r});
let toastT=null;
let undoRec=null;
function toast(t,undo,ms,pts){const el=$('#toast');undoRec=undo||null;el.innerHTML='<span>'+esc(t)+(pts?'<span class="tpts">'+esc(pts)+'</span>':'')+'</span>'+(undo?'<button id="undoBtn">تراجع</button>':'');el.classList.remove('hide');clearTimeout(toastT);toastT=setTimeout(()=>{el.classList.add('hide');undoRec=null},undo?4500:(ms||1400))}
document.getElementById('toast').addEventListener('click',e=>{if(e.target.id!=='undoBtn'){clearTimeout(toastT);$('#toast').classList.add('hide');undoRec=null}});
document.addEventListener('click',e=>{if(e.target.id==='undoBtn'&&undoRec){const r=undoRec;undoRec=null;setDay.force=true;r.slice().reverse().forEach(x=>setDay(x.k,x.id,x.v,x.n));setDay.force=false;$('#toast').classList.add('hide');sfx('undo');toast('تم التراجع')}});
// the backup file: the same content for a downloaded file and for the Google Drive copy
const backupJSON=sp=>JSON.stringify({app:'growth-plan',version:1,exported:new Date().toISOString(),profile:Object.assign({},S.profile,{reg:undefined}),days:S.days,weeks:S.weeks,proj:S.proj},null,sp);
async function exportData(){
  const data=backupJSON(1);
  const name='saey-backup-'+TODAY+'.json';
  try{const dl=window.claude&&window.claude.use?await window.claude.use('downloads'):null;if(!dl){try{const u=URL.createObjectURL(new Blob([data],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast('تم تنزيل النسخة')}catch(e){toast('تعذر التنزيل على هذا الجهاز')}return}await dl.save({filename:name,data});toast('تم تنزيل النسخة')}
  catch(err){toast(err&&err.code==='declined'?'أُلغي التنزيل':'تعذّر التنزيل. حاول مرة أخرى.')}
}
// restores a backup file made by exportData. The file is checked in full first and the
// saved state is replaced in one step, so a broken file never leaves half-restored data.
const isObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const isKey=k=>/^\d{4}-\d{2}-\d{2}$/.test(k);
function backupOk(d){
  if(!isObj(d)||d.app!=='growth-plan'||!isObj(d.profile)||!isObj(d.days))return false;
  const p=d.profile;
  if(!Array.isArray(p.work)||!p.work.every(n=>Number.isInteger(n)&&n>=0&&n<7))return false;
  if(typeof p.start!=='string'||!isKey(p.start))return false;
  if(!Object.entries(d.days).every(([k,v])=>isKey(k)&&isObj(v)&&(v.v==null||isObj(v.v))&&(v.n==null||isObj(v.n))))return false;
  if(d.weeks!=null&&(!isObj(d.weeks)||!Object.entries(d.weeks).every(([k,v])=>isKey(k)&&isObj(v))))return false;
  if(d.proj!=null&&!isObj(d.proj))return false;
  if(p.tasks!=null&&!Array.isArray(p.tasks))return false;
  return true;
}
// a file can be edited or damaged outside the app, so every value is brought back to the type the app expects;
// what the app itself saved passes through unchanged
function cleanBackup(d){
  const num=(x,a,b)=>{const n=typeof x==='string'&&x.trim()===''?NaN:+x;return x!=null&&isFinite(n)?Math.max(a,Math.min(b,n)):null},str=(x,n)=>typeof x==='string'?x.slice(0,n):'';
  const ident=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,32}$/.test(x),newId=()=>'r'+Math.random().toString(36).slice(2,10);
  const map=(o,f)=>{const r={};if(isObj(o))Object.keys(o).forEach(k=>{if(!/^[A-Za-z0-9_-]{1,32}$/.test(k))return;const v=f(o[k],k);if(v!=null)r[k]=v});return r};
  const nums=o=>map(o,x=>num(x,0,1e9)),flags=o=>map(o,x=>x?true:null),done1=e=>isObj(e)?{id:ident(e.id)?e.id:newId(),t:str(e.t,200),c:num(e.c,0,2)||0}:null;
  const val=(x,k)=>k==='_td'?(Array.isArray(x)?x.map(done1).filter(Boolean):null):Array.isArray(x)?x.slice(0,10).map(y=>typeof y==='boolean'?y:num(y,0,1e6)||0):typeof x==='boolean'?x:num(x,-1e9,1e9);
  const day=v=>{const r={v:map(v.v,val),n:map(v.n,x=>typeof x==='string'?x.slice(0,500):Array.isArray(x)?x.filter(y=>typeof y==='string').map(y=>y.slice(0,200)):null)};
    if(Array.isArray(v.t)){const t=v.t.filter(isObj).map(x=>Object.assign({},map(x,y=>typeof y==='string'?y.slice(0,200):num(y,0,1e9)),{id:ident(x.id)?x.id:newId(),d:x.d==='in'?'in':'out',a:num(x.a,0,1e9)||0}));if(t.length)r.t=t}return r};
  const each=(o,f)=>{const r={};Object.keys(o||{}).forEach(k=>r[k]=f(o[k]));return r};
  const p=Object.assign({},d.profile);delete p.reg;
  p.nick=str(p.nick,30);p.sex=p.sex==='f'?'f':'m';if(!AGES.includes(p.age))p.age='26–39';
  if(p.city!=null&&!CITIES.some(c=>c[1]===p.city))delete p.city;
  [['month',1,1200],['bankXp',0,1e9],['lvMax',0,LV_D.length-1],['bestStreak',0,1e5],['dayTh',1,100],['saveAsk',0,99]].forEach(([k,a,b])=>{if(p[k]==null)return;const n=num(p[k],a,b);if(n==null)delete p[k];else p[k]=n});
  ['first','firstLog','seenOpen'].forEach(k=>{if(p[k]!=null&&!(typeof p[k]==='string'&&isKey(p[k])))delete p[k]});
  ['targets','pts'].forEach(k=>{if(p[k]!=null)p[k]=nums(p[k])});['off','trOff','xoff'].forEach(k=>{if(p[k]!=null)p[k]=flags(p[k])});
  if(p.cfg!=null)p.cfg=map(p.cfg,c=>{if(!isObj(c)||typeof c.name!=='string')return null;const r=Object.assign({},c,{name:c.name.slice(0,200)});if(c.pages!=null){const n=num(c.pages,1,1e5);if(n==null)delete r.pages;else r.pages=n}return r});
  if(p.sel!=null)p.sel=map(p.sel,a=>Array.isArray(a)?a.filter(x=>typeof x==='string').map(x=>x.slice(0,200)):null);
  if(p.opens!=null)p.opens=Array.isArray(p.opens)?p.opens.filter(k=>typeof k==='string'&&isKey(k)):[];
  if(p.ms!=null){const m={};if(isObj(p.ms))Object.keys(p.ms).forEach(k=>{if(/^[a-z]{1,12}:\d{1,9}$/.test(k)&&typeof p.ms[k]==='string'&&isKey(p.ms[k]))m[k]=p.ms[k]});p.ms=m}
  if(p.tHist!=null)p.tHist=Array.isArray(p.tHist)?p.tHist.filter(e=>isObj(e)&&typeof e.till==='string'&&isKey(e.till)).map(e=>{const r=Object.assign({},e,{t:nums(e.t)});if(e.th!=null)r.th=num(e.th,1,100)||80;['off','trOff'].forEach(k=>{if(e[k]!=null)r[k]=flags(e[k])});if(e.pts!=null)r.pts=nums(e.pts);return r}):[];
  if(p.tasks!=null)p.tasks=p.tasks.filter(isObj).map(t=>{const r=Object.assign({},t,{id:ident(t.id)?t.id:newId(),t:str(t.t,200),c:num(t.c,0,2)||0,rp:['once','day','wk','mo'].includes(t.rp)?t.rp:'once',d:typeof t.d==='string'&&isKey(t.d)?t.d:TODAY,tm:typeof t.tm==='string'&&/^\d{2}:\d{2}$/.test(t.tm)?t.tm:'00:00',rem:t.rem==null?null:num(t.rem,0,1440)});
    if(t.cr!=null&&!(typeof t.cr==='string'&&isKey(t.cr)))r.cr=r.d;if(t.n!=null)r.n=str(t.n,500);if(t.wd!=null||r.rp==='wk')r.wd=(Array.isArray(t.wd)?t.wd:[]).filter(x=>Number.isInteger(x)&&x>=0&&x<7);if(t.md!=null)r.md=num(t.md,1,31)||1;return r}).filter(t=>t.t);
  if(p.uz!=null)p.uz=(Array.isArray(p.uz)?p.uz:[]).filter(x=>Array.isArray(x)&&typeof x[0]==='string'&&isKey(x[0])).map(x=>[x[0],typeof x[1]==='string'&&isKey(x[1])?x[1]:null]);
  if(p.hjAdj!=null&&![-1,0,1].includes(p.hjAdj))delete p.hjAdj;if(p.ram!=null&&p.ram!=='off')delete p.ram;if(p.suh!=null&&!(p.suh=num(p.suh,0,180)))delete p.suh;if(p.tzOk!=null)p.tzOk=str(p.tzOk,60);
  if(p.custom!=null){const seen={};p.custom=(Array.isArray(p.custom)?p.custom:[]).filter(c=>isObj(c)&&/^u[a-z0-9]{1,24}$/.test(c.id)&&!seen[c.id]&&(seen[c.id]=1)&&str(c.t,60).trim()&&Number.isInteger(c.tr)&&c.tr>=0&&c.tr<8&&['bool','num','wk'].includes(c.k)).map(c=>{const r={id:c.id,t:str(c.t,60),tr:c.tr,k:c.k,days:['work','off'].includes(c.days)&&c.k!=='wk'?c.days:'all',o:c.o||c.k==='wk'?1:0,since:typeof c.since==='string'&&isKey(c.since)?c.since:TODAY};
    if(c.k!=='bool')r.tgt=num(c.tgt,c.k==='wk'?1:.1,c.k==='wk'?7:1e5)||1;if(c.k==='num')r.unit=CU_UN.includes(c.unit)?c.unit:CU_UN[0];['optTill','till'].forEach(k=>{if(typeof c[k]==='string'&&isKey(c[k]))r[k]=c[k]});return r})}
  return{profile:p,days:each(d.days,day),
    weeks:each(d.weeks,w=>{const r=Object.assign({},w,{pri:[0,1,2].map(i=>str((w.pri||[])[i],300)),done:[0,1,2].map(i=>!!(w.done||[])[i])});if(w.rev!=null&&!(typeof w.rev==='string'&&isKey(w.rev)))r.rev=!!w.rev;return r}),
    proj:map(d.proj,x=>typeof x==='string'&&isKey(x)?x:x?TODAY:null)}}
// replaces everything on the device with a checked backup in one step; false (and nothing changed) if it fails
function applyBackup(d,msg){
  if(!backupOk(d))return false;
  const old=S;
  S=cleanBackup(d);S.profile.saveAsk=Math.max(S.profile.saveAsk||0,7);
  try{render()}catch(e){S=old;render();toast('تعذّرت قراءة هذه النسخة، وبقيت بياناتك كما هي');return false}
  lsSave();toast(msg||'تمت استعادة البيانات');return true;
}
function importData(file){
  const r=new FileReader();
  r.onload=()=>{let d;try{d=JSON.parse(r.result)}catch(e){d=null}
    if(!backupOk(d)){toast('هذا الملف ليس نسخة احتياطية من «سعي». اختر ملفًا آخر');return}
    applyBackup(d)};
  r.onerror=()=>toast('تعذّرت قراءة الملف. حاول مرة أخرى.');
  r.readAsText(file);
}
function resetDayData(k){delete S.days[k];lsSave();resetAsk=null;render();toast('مُسح سجل اليوم')}
function resetAllData(){
  // finished one-off tasks go too: their record was in the days, so without it they would come back as undone
  const left=(P().tasks||[]).filter(t=>t.rp!=='once'||!onceDoneDay(t));
  S.days={};S.weeks={};S.proj={};
  const p=Object.assign({},P(),{start:TODAY,month:1,tasks:left});
  if(p.custom)p.custom=p.custom.filter(c=>!c.till).map(c=>{const o=Object.assign({},c,{since:TODAY});delete o.optTill;return o});
  // everything collected from the log: points of past months, level, best streak, milestones, past targets, first day
  ['pause','pauses','bankXp','lvMax','bestStreak','ms','first','firstLog','tHist','opens','uz'].forEach(k=>delete p[k]);
  S.profile=p;lsSave();
  resetAsk=null;resetDay=null;tdDay=null;cur=TODAY;wkCur=weekStart(TODAY);propSel=null;render();toast('مُسح كل السجل. بداية جديدة من اليوم');
}
// deletes everything this app keeps on the device (the usage report is cleared by its own listener)
function wipeAll(){
  try{localStorage.removeItem(LS)}catch(e){}mrClear();
  S={profile:null,days:{},weeks:{},proj:{}};onb=null;wipeAsk=false;tab='today';cat=-1;cur=TODAY;propSel=null;
  render();window.scrollTo(0,0);toast('حُذفت كل البيانات. يمكنك البدء كمستخدم جديد');
}
let celeQ=null;
let lastGrow=null;
function gv(v){return Array.isArray(v)?v.filter(Boolean).length:v===true?1:(+v||0)}
function watch(ti,fn){const d0=dayDone(cur),b=catLevels(ti,cur),x0=xpTotal(),l0=lvNow();rec=[];fn();const myRec=rec;rec=null;const a=catLevels(ti,cur),x1=xpTotal();
  const grow=myRec.reduce((g,r)=>g+Math.sign(gv(V(r.k,r.id))-gv(r.v)),0);lastGrow={t:Date.now(),g:grow,id:(myRec[0]||{}).id};const lvl=(!b.m&&a.m)?3:(!b.w&&a.w)?2:(!b.d&&a.d)?1:0;const d1=dayDone(cur),l1=lvNow();sfxWatch(myRec,x0,x1,d0,d1,lvl,grow);const first=x0===0&&x1>x0&&P()&&!P().firstLog;if(x1>x0&&P()&&!P().firstLog)setProfile(Object.assign({},P(),{firstLog:TODAY}));if(!d0&&d1){celebrate(-2,0);if(l1>l0)celeQ=()=>celebrate(-1,l1)}else if(l1>l0)celebrate(-1,l1);else if(lvl>=2)celebrate(ti,lvl);else if(lvl===1)petalGlow(ti);else if(first)celebrate(-3,0);if(first){setTimeout(msScan,0);toast('أول خطوة في سعيك',myRec.length?myRec:null,null,'+'+un(x1-x0,'نقطة'));return}setTimeout(msScan,0);{const head=lvl===1&&!(l1>l0)&&!(!d0&&d1)?(cur===TODAY&&potd(cur)===ti?'اكتملت بتلة اليوم «'+SHORT[ti]+'»':'اكتملت «'+SHORT[ti]+'» اليوم'):'',tail=x1>x0?'+'+un(x1-x0,'نقطة'):'تم الحفظ';toast(head||tail,myRec.length?myRec:null,null,head?tail:null)}}
function petalGlow(ti){setTimeout(()=>{const t=document.querySelector('.star .tile[data-cat="'+ti+'"]');if(!t)return;t.classList.add('tglow');setTimeout(()=>t.classList.remove('tglow'),1600)},30)}
function celebrate(ti,lvl){
  if(ti===-3){const hub=document.querySelector('.lotus')||document.querySelector('#view');if(!hub)return;const r=hub.getBoundingClientRect(),fx=document.createElement('div');fx.className='fburst';fx.setAttribute('aria-hidden','true');
    fx.style.cssText='left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px';let h='';for(let i=0;i<36;i++)h+='<i class="conf" style="left:'+(4+Math.random()*92)+'%;background:var(--c'+(i%8)+');animation-delay:'+(Math.random()*.45).toFixed(2)+'s"></i>';fx.innerHTML=h;document.body.appendChild(fx);hub.classList.add('fglow');sfx('day');setTimeout(()=>{fx.remove();hub.classList.remove('fglow')},2400);return}
  if(ti===-2){const el=$('#cele');let conf='';for(let i=0;i<30;i++)conf+='<i class="conf" style="left:'+(5+Math.random()*90)+'%;background:'+(i%2?'var(--gold)':'var(--accent)')+';animation-delay:'+(Math.random()*.5).toFixed(2)+'s"></i>';el.style.setProperty('--tc','var(--gold)');el.innerHTML='<div class="box2">'+conf+'<span class="dayok">'+icon('check')+'</span><h3>يوم مكتمل!</h3>'+harvestBody(cur)+(dayRatio(cur)<1?'<div class="small muted">'+L('يوم ناجح. ويمكنك إكمال الباقي إن رغبت.','A successful day. You can still do the rest if you like.')+'</div>':'')+'<button class="btn" id="celeOk" style="background:var(--tc);color:#1a1a1a">متابعة</button></div>';el.hidden=false;return}
  if(ti<0){const el=$('#cele');let conf='';for(let i=0;i<30;i++)conf+='<i class="conf" style="left:'+(5+Math.random()*90)+'%;background:var(--c'+(i%8)+');animation-delay:'+(Math.random()*.5).toFixed(2)+'s"></i>';el.style.setProperty('--tc','var(--gold)');el.innerHTML='<div class="box2">'+conf+'<svg class="bd" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 3l6 12 13 2-9.5 9 2.3 13L24 33l-11.8 6 2.3-13L5 17l13-2z" fill="var(--gold)"/><text x="24" y="27" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">'+(lvl+1)+'</text></svg><h3>مستوى جديد!</h3><div>المستوى '+(lvl+1)+': '+LV_NAME[lvl]+'</div>'+(LV_GROW[lvl]?'<div class="small muted">'+LV_GROW[lvl]+'</div>':'')+'<button class="btn" id="celeOk" style="background:var(--tc);color:#1a1a1a">متابعة</button></div>';el.hidden=false;return}
  const msg=['','أنجزت بنود اليوم','حققت أهداف الأسبوع','أكملت أهداف الشهر'][lvl];
  let conf='';const cols=['var(--c'+ti+')','var(--gold)','var(--c'+((ti+3)%8)+')','var(--c'+((ti+5)%8)+')'];
  for(let i=0;i<22;i++)conf+='<i class="conf" style="left:'+(5+Math.random()*90)+'%;background:'+cols[i%4]+';animation-delay:'+(Math.random()*.5).toFixed(2)+'s"></i>';
  const el=$('#cele');el.style.setProperty('--tc',tc(ti));
  el.innerHTML='<div class="box2">'+conf+badge(ti,lvl)+'<h3>'+msg+'</h3><div>'+TRACKS[ti]+'</div><div class="small muted">شارة '+LVN[lvl]+'</div><button class="btn" id="celeOk" style="background:var(--tc)">متابعة</button></div>';
  el.hidden=false;setTimeout(()=>{const b=$('#celeOk');b&&b.focus()},50);
}
function cycle(){const s=P().start||TODAY;const days=[];for(let i=0;i<CYCLE;i++)days.push(addDays(s,i));return{s,end:days[CYCLE-1],days}}
const cnt=(h,keys)=>keys.reduce((a,k)=>a+(done(h,k)?1:0),0);
function monthTarget(h){
  const c=cycle();
  if(h.k==='sv')return tgt(h);
  if(h.k==='mo')return per(h);
  if(h.k==='wk')return per(h)*4;
  if(h.per)return h.per*4;
  const sd=reqDays(h,c.days).length;
  return Math.round(sd*0.85);
}
const EDIT_DAYS=7;
const editable=k=>k<=TODAY&&diff(k,TODAY)<=EDIT_DAYS;
let rec=null;
function setDay(k,id,v,n){
  if(!editable(k)&&!setDay.force){toast('يمكن التعديل على آخر '+EDIT_DAYS+' أيام فقط');return}
  if(rec&&!rec.some(r=>r.k===k&&r.id===id))rec.push({k,id,v:V(k,id),n:N(k,id)});
  const d=S.days[k]||{v:{},n:{}};const nv=Object.assign({},d.v),nn=Object.assign({},d.n||{});
  if(v==null||v===false||v==='')delete nv[id];else nv[id]=v;
  if(n==null||n==='')delete nn[id];else nn[id]=n;
  S.days[k]={v:nv,n:nn};if(d.t&&d.t.length)S.days[k].t=d.t;persist('d-'+k,S.days[k]);render();
}
function setTx(k,list){
  if(!editable(k)){toast('يمكن التعديل على آخر '+EDIT_DAYS+' أيام فقط');return}
  const d=S.days[k]||{v:{},n:{}};const nd={v:Object.assign({},d.v),n:Object.assign({},d.n||{})};
  if(list.length)nd.t=list;delete nd.v.m1;
  S.days[k]=nd;persist('d-'+k,nd);render();
}
