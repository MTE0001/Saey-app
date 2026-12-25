// ---------- tasks: a to-do list with category, importance, time and repetition ----------
// profile.tasks: {id,t,c:0|1|2,rp:'once'|'day'|'wk'|'mo',wd:[0..6],md:1..31,d:'YYYY-MM-DD',cr,tm:'HH:MM',rem:minutes|null}
// a finished task is recorded in its day (v._td: [{id,t,c}]), so a past day never changes afterwards
const CPT=[5,10,15],TD_C_AR=['عادية','مهمة','عاجلة'],TD_C_EN=['Normal','Important','Urgent'],TD_COL=['var(--accent)','var(--amber)','var(--c1)'];
const TD_C=()=>LANG==='en'?TD_C_EN:TD_C_AR;
const TD_R_=[['once','مرة','Once'],['day','يوميًا','Daily'],['wk','أسبوعيًا','Weekly'],['mo','شهريًا','Monthly']],TD_R=()=>TD_R_.map(a=>[a[0],LANG==='en'?a[2]:a[1]]);
const TD_REM_=[['','بلا تذكير','No reminder'],['0','عند الوقت','At the time'],['5','قبلها بـ5 دقائق','5 minutes before'],['10','قبلها بـ10 دقائق','10 minutes before'],['15','قبلها بربع ساعة','15 minutes before'],['30','قبلها بنصف ساعة','30 minutes before'],['60','قبلها بساعة','1 hour before']],TD_REM=()=>TD_REM_.map(a=>[a[0],LANG==='en'?a[2]:a[1]]);
const DL_=['ح','ن','ث','ر','خ','ج','س'],DLE=['S','M','T','W','T','F','S'],DN_=['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'],DNE=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const DL=new Proxy([],{get:(t,k)=>(LANG==='en'?DLE:DL_)[k]}),DN=new Proxy([],{get:(t,k)=>(LANG==='en'?DNE:DN_)[k]});
const TD_K=[['work','عمل'],['personal','شخصي'],['general','عام']];
// any other value (tasks saved before categories were reduced to three) counts as general
const kOf=t=>t.k==='work'||t.k==='personal'?t.k:'general';
const tdKn=k=>k==='work'?(variant==='m'?L('دراسة','Study'):L('عمل','Work')):k==='personal'?L('شخصي','Personal'):L('عام','General');
const IC_NOTE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5h14v10h-8l-4 4v-4H5z"/></svg>';
const IC_EDIT='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/></svg>';
let tdF='all';
const tasks=()=>(P()&&P().tasks)||[];
const tdDone=k=>{const a=V(k,'_td');return Array.isArray(a)?a:[]};
const tdXp=k=>tdDone(k).reduce((a,e)=>a+(CPT[e.c]||CPT[0]),0);
const tasksW=n=>LANG==='en'?(n===1?'one task':n+' tasks'):n===1?'مهمة واحدة':n===2?'مهمتان':(n%100>=3&&n%100<=10)?fmtN(n)+' مهام':fmtN(n)+' مهمة';
const hasTm=t=>!!t.tm&&t.tm!=='00:00';
function fmtTm(s){if(!s)return '';const[h,m]=s.split(':').map(Number);return ((h%12)||12)+':'+String(m).padStart(2,'0')+' '+(h<12?L('ص','AM'):L('م','PM'))}
function tdOn(t,k){if(k<t.d)return false;if(t.rp==='day')return true;if(t.rp==='wk')return (t.wd||[]).includes(parse(k).getDay());if(t.rp==='mo'){const dt=parse(k),last=new Date(dt.getFullYear(),dt.getMonth()+1,0).getDate();return dt.getDate()===Math.min(t.md||1,last)}return false}
const onceDoneDay=t=>dkeys().find(k=>k>=(t.cr||t.d)&&tdDone(k).some(e=>e.id===t.id))||null;
// the tasks of day k (today or later): a one-off task that is not done moves to today by itself; a repeated one belongs to its own days only
function tdFor(k){const out=[];tasks().forEach(t=>{if(t.rp==='once'){const dd=onceDoneDay(t);if(k===TODAY?(t.d<=TODAY&&(!dd||dd===TODAY)):(k>TODAY&&t.d===k&&!dd))out.push({t,done:!!dd&&dd===k})}else if(tdOn(t,k))out.push({t,done:tdDone(k).some(e=>e.id===t.id)})});
  return out.sort((a,b)=>(a.done-b.done)||((hasTm(a.t)?0:1)-(hasTm(b.t)?0:1))||(hasTm(a.t)?a.t.tm:'').localeCompare(hasTm(b.t)?b.t.tm:'')||(b.t.c-a.t.c))}
const tdToday=()=>tdFor(TODAY);
// weight in the day's percentage: important and urgent tasks count like core items; normal ones only add
// a finished task adds its weight to both sides of the day's ratio, which moves it toward 100% and never lowers it; an open task counts nothing
function tdW(k){const w=tdDone(k).reduce((a,e)=>a+(CPT[e.c]||CPT[0]),0);return{num:w,den:w}}
const tdRpTx=t=>t.rp==='day'?L('كل يوم','every day'):t.rp==='wk'?L('كل ','every ')+(t.wd||[]).map(d=>DN[d]).join(L(' و',' and ')):t.rp==='mo'?L('يوم '+t.md+' من كل شهر','day '+t.md+' of every month'):'';
const tdSub=t=>[hasTm(t)?fmtTm(t.tm):'',t.c?TD_C()[t.c]:'',tdKn(kOf(t)),tdRpTx(t),'+'+CPT[t.c]].filter(Boolean).join(' · ');
// one row: the main button strikes the task off; the two small buttons add a comment or open its details
function tdRow(x,live){const t=x.t,body='<span class="box">'+CHECK+'</span><span class="t"><span class="lbl">'+esc(t.t)+'</span><span class="sub">'+esc(tdSub(t))+'</span>'+(t.n?'<span class="tdn">'+esc(t.n)+'</span>':'')+'</span>';
  return '<div class="tdi'+(x.done?' on':'')+'" style="--tc:'+TD_COL[t.c]+'">'+(live?'<button class="tdm'+(x.done?' on':'')+'" data-td="'+t.id+'" aria-pressed="'+x.done+'">'+body+'</button>':'<div class="tdm ro">'+body+'</div>')+
    '<button class="tdb" data-fun="tdNote" data-id="'+t.id+'" aria-label="'+L('ملاحظة على ','Note on ')+esc(t.t)+'">'+IC_NOTE+'</button><button class="tdb" data-fun="tdOpen" data-id="'+t.id+'" aria-label="'+L('تفاصيل ','Details of ')+esc(t.t)+'">'+IC_EDIT+'</button></div>'}
// the tasks page shows one day at a time, moved with arrows like the home page (null = today)
let tdDay=null;
// the earliest day: the first day ever used, not the start of the current month (a new month moves profile.start forward)
const tdMin=()=>{const p=P()||{};const c=[p.first,p.start,TODAY].concat(Object.keys((typeof S!=='undefined'&&S.days)||{}).filter(k=>/^\d{4}-\d{2}-\d{2}$/.test(k))).filter(Boolean).sort();return c[0]<TODAY?c[0]:TODAY},TD_MAX=60;
const tdK=()=>{let k=tdDay||TODAY;if(k<tdMin())k=tdMin();const mx=addDays(TODAY,TD_MAX);if(k>mx)k=mx;return k};
function tdDoneRow(e,k){return '<div class="tdi on" style="--tc:'+TD_COL[e.c||0]+'"><div class="tdm on ro"><span class="box">'+CHECK+'</span><span class="t"><span class="lbl">'+esc(e.t)+'</span><span class="sub">'+esc([TD_C()[e.c||0],tdKn(k),'+'+(CPT[e.c]||CPT[0])].join(' · '))+'</span></span></div></div>'}
function viewTodo(){
  const k=tdK(),isT=k===TODAY,past=k<TODAY,dd=diff(TODAY,k);
  const used=TD_K.filter(a=>tasks().some(t=>kOf(t)===a[0]));if(tdF!=='all'&&!used.some(a=>a[0]===tdF))tdF='all';
  const flt=l=>tdF==='all'?l:l.filter(x=>x.k===tdF);
  const rel=isT?L('اليوم','Today'):dd===-1?L('أمس','Yesterday'):dd===1?L('غدًا','Tomorrow'):'';
  let h='<h1 class="page" style="margin-top:18px">'+L('المهام','Tasks')+'</h1>';
  h+='<div class="row tddate"><button class="navbtn" data-fun="tdPrev" aria-label="'+L('اليوم السابق','Previous day')+'"'+(k<=tdMin()?' disabled':'')+'><svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button><div class="datebox tddb"><b>'+esc(fmt(k,{weekday:'long',day:'numeric',month:'long'}))+'</b><span>'+(rel||'&nbsp;')+'</span></div><button class="navbtn" data-fun="tdNext" aria-label="'+L('اليوم التالي','Next day')+'"'+(dd>=TD_MAX?' disabled':'')+'><svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button></div>';
  if(!isT)h+='<button class="tdback" data-fun="tdToday">'+L('العودة إلى اليوم','Back to today')+'</button>';
  if(used.length>1)h+='<div class="tdf" role="radiogroup" aria-label="التصنيف"><button class="chip" role="radio" data-fun="tdF" data-v="all" aria-checked="'+(tdF==='all')+'">'+L('الكل','All')+'</button>'+used.map(a=>'<button class="chip" role="radio" data-fun="tdF" data-v="'+a[0]+'" aria-checked="'+(tdF===a[0])+'">'+tdKn(a[0])+'</button>').join('')+'</div>';
  if(past){const a=flt(tdDone(k).map(e=>{const t=tasks().find(x=>x.id===e.id);return{e,k:t?kOf(t):'general'}}));
    h+=a.length?'<h2 class="slot tdh">'+icon('check')+L('أُنجزت في هذا اليوم','Done on this day')+'<span class="cnt num">'+a.length+'</span></h2><div class="tdl">'+a.map(x=>tdDoneRow(x.e,x.k)).join('')+'</div>':'<div class="banner">'+L('لا مهام مُنجزة في هذا اليوم.','No tasks were done on this day.')+'</div>';
    h+='<div class="small muted tdnote">'+L('المهام التي لم تُنجز في يومها انتقلت إلى اليوم.','Tasks not done on their day moved to today.')+'</div>';
  }else{const l=flt(tdFor(k).map(x=>Object.assign(x,{k:kOf(x.t)}))),dn=l.filter(x=>x.done).length;
    if(l.length)h+='<h2 class="slot tdh">'+icon('check')+(isT?L('مهام اليوم','Today\'s tasks'):L('مهام هذا اليوم','Tasks on this day'))+(isT?'<span class="cnt num">'+dn+'/'+l.length+'</span>':'<span class="cnt num">'+l.length+'</span>')+'</h2><div class="tdl">'+l.map(x=>tdRow(x,isT)).join('')+'</div>';
    else h+='<div class="banner">'+(isT?L('لا مهام لليوم.','No tasks today.'):L('لا مهام في هذا اليوم.','No tasks on this day.'))+L(' أضف مهمة من زر + في الأسفل.',' Add one with the + button below.')+'</div>';
    if(!isT&&l.length)h+='<div class="small muted tdnote">'+L('تُشطب المهمة في يومها. ويمكنك الآن التعليق عليها أو تعديلها.','A task is ticked off on its day. You can comment on it or edit it now.')+'</div>';
  }
  return h+'<div class="fabpad"></div>'}
function tdNoteSheet(id){const t=tasks().find(x=>x.id===id);if(!t)return;openSheet('<h3>'+L('ملاحظة على المهمة','Note on the task')+'</h3><div class="small muted">'+esc(t.t)+'</div><textarea class="inp" id="tdN" rows="3" maxlength="200" placeholder="'+L('اكتب ملاحظتك','Write your note')+'">'+esc(t.n||'')+'</textarea><div class="row"><button class="btn ghost" data-s="closeInfo">'+L('إلغاء','Cancel')+'</button><button class="btn" style="flex:1" data-fun="tdNoteSave" data-id="'+id+'">'+L('حفظ','Save')+'</button></div>',{type:'info',focus:false})}
function tdFab(){let b=$('#tdFab');const on=inApp()&&tab==='todo';if(!b){if(!on)return;b=document.createElement('button');b.id='tdFab';b.className='fab';b.dataset.fun='tdNew';b.setAttribute('aria-label',L('مهمة جديدة','New task'));b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';document.body.appendChild(b)}b.hidden=!on}
function tdBadge(){const el=$('#tdBadge');if(!el)return;const n=inApp()?tdToday().filter(x=>!x.done).length:0;el.hidden=!n;el.textContent=n?fmtN(n):''}
function tdToggle(id){const x=tdToday().find(y=>y.t.id===id);if(!x)return;const a=tdDone(TODAY).slice(),i=a.findIndex(e=>e.id===id);if(i>=0)a.splice(i,1);else a.push({id,t:x.t.t,c:x.t.c});watch(3,()=>setDay(TODAY,'_td',a.length?a:null))}
function tdOpenLine(){const l=tdToday().filter(x=>!x.done);if(!l.length)return '';const f=l[0].t,nm='<bdi>'+esc(f.t)+'</bdi>'+(hasTm(f)?' '+fmtTm(f.tm):'');return L(l.length===1?'عندك اليوم مهمة واحدة: '+nm+'.':'عندك اليوم '+tasksW(l.length)+'، أولها: '+nm+'.',l.length===1?'One task today: '+nm+'.':l.length+' tasks today, first: '+nm+'.')}
// in-app reminders: a task with a time and a reminder shows in the bell once its moment comes
function tdDue(hc){return tdToday().filter(x=>!x.done&&hasTm(x.t)&&x.t.rem!=null).filter(x=>{const[h,m]=x.t.tm.split(':').map(Number);return hc>=h+m/60-x.t.rem/60}).map(x=>({t:L('مهمة: ','Task: ')+x.t.t+' · '+fmtTm(x.t.tm),goto:'today'}))}

// add or edit
let tdE=null,tdLpT=null,tdLpAt=0,tdMore=false;
const tdBlank=()=>({id:'t'+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36),t:'',c:1,rp:'once',wd:[parse(TODAY).getDay()],md:parse(TODAY).getDate(),d:TODAY,cr:TODAY,tm:'00:00',rem:null,k:'work',n:''});
function tdRead(){if(!tdE)return;const g=id=>$('#'+id);if(g('tdT'))tdE.t=g('tdT').value.trim();if(g('tdTm'))tdE.tm=g('tdTm').value||'';if(g('tdRem'))tdE.rem=g('tdRem').value===''?null:+g('tdRem').value;if(g('tdMd'))tdE.md=Math.max(1,Math.min(31,Math.round(+g('tdMd').value)||1));if(g('tdD')&&g('tdD').value)tdE.d=g('tdD').value<TODAY?TODAY:g('tdD').value}
function tdSheet(focus){const e=tdE,isNew=!tasks().some(t=>t.id===e.id),more=tdMore||e.rp!=='once'||e.rem!=null||e.d>TODAY;
  let h='<h3>'+(isNew?L('مهمة جديدة','New task'):L('تعديل المهمة','Edit task'))+'</h3><div class="tdact">'+(isNew?'<button class="btn" data-fun="tdSaveNext">'+L('حفظ وإضافة أخرى','Save and add another')+'</button>':'')+'<button class="btn" data-fun="tdSave">'+L('حفظ وإغلاق','Save and close')+'</button></div><div class="field"><label for="tdT">'+L('ما المطلوب؟','What needs doing?')+'</label><input class="inp" id="tdT" type="text" maxlength="80" placeholder="'+L('مثال: دفع فاتورة الكهرباء','e.g. pay the electricity bill')+'" value="'+esc(e.t)+'"></div>';
  h+='<div class="field"><label>'+L('التصنيف','Category')+'</label><div class="seg" role="radiogroup" aria-label="'+L('التصنيف','Category')+'">'+TD_K.map(a=>'<button role="radio" data-fun="tdK" data-v="'+a[0]+'" aria-checked="'+(kOf(e)===a[0])+'">'+tdKn(a[0])+'</button>').join('')+'</div></div>';
  h+='<div class="field"><label>'+L('الأهمية','Importance')+'</label><div class="seg" role="radiogroup" aria-label="'+L('الأهمية','Importance')+'">'+TD_C().map((t,i)=>'<button role="radio" data-fun="tdC" data-v="'+i+'" aria-checked="'+(e.c===i)+'">'+t+'</button>').join('')+'</div></div>';
  h+='<div class="field"><label for="tdTm">'+L('الوقت','Time')+'</label><input class="inp num" id="tdTm" type="time" required value="'+esc(e.tm||'00:00')+'"><span class="small muted">'+L('اتركه 12:00 ص إن لم يكن للمهمة وقت محدد.','Leave it at 12:00 AM if the task has no set time.')+'</span></div>';
  h+='<details class="tdmore"'+(more?' open':'')+'><summary>'+L('التكرار والتذكير واليوم','Repeat, reminder and day')+'</summary><div class="seg four" role="radiogroup" aria-label="'+L('التكرار','Repeat')+'">'+TD_R().map(([v,t])=>'<button role="radio" data-fun="tdR" data-v="'+v+'" aria-checked="'+(e.rp===v)+'">'+t+'</button>').join('')+'</div>';
  if(e.rp==='wk')h+='<div class="tdw">'+DL.map((d,i)=>'<button class="chip" data-fun="tdWd" data-v="'+i+'" aria-pressed="'+e.wd.includes(i)+'" aria-label="'+DN[i]+'">'+d+'</button>').join('')+'</div>';
  if(e.rp==='mo')h+='<label class="small muted" for="tdMd">'+L('في أي يوم من الشهر؟','Which day of the month?')+'</label><input class="inp num" id="tdMd" type="number" inputmode="numeric" min="1" max="31" value="'+e.md+'">';
  if(e.rp==='once')h+='<label class="small muted" for="tdD">'+L('اليوم','Day')+'</label><input class="inp num" id="tdD" type="date" min="'+TODAY+'" value="'+(e.d<TODAY?TODAY:e.d)+'">';
  h+='<label class="small muted" for="tdRem">'+(typeof ntCan==='function'&&ntCan()?L('التذكير','Reminder'):L('التذكير داخل التطبيق','In-app reminder'))+'</label><select class="inp" id="tdRem">'+TD_REM().map(([v,t])=>'<option value="'+v+'"'+(String(e.rem==null?'':e.rem)===v?' selected':'')+'>'+t+'</option>').join('')+'</select></details>';
  if(!isNew)h+='<div class="row wrap tdlow"><button class="btn warn" data-fun="tdDel">'+L('حذف','Delete')+'</button>'+(e.rp==='once'?'<button class="btn ghost" data-fun="tdTom">'+L('إلى الغد','To tomorrow')+'</button>':'')+'</div>';
  openSheet(h,{type:'info',focus:!!focus})}
function tdStore(list){setProfile(Object.assign({},P(),{tasks:list}));tdE=null;closeSheet();render()}
function tdSave(next){tdRead();const e=tdE;if(!e.t){toast(L('اكتب اسم المهمة','Write the task name'));return}if(!e.tm){toast(L('حدّد وقت المهمة','Set the task time'));return}if(e.rp==='wk'&&!e.wd.length){toast(L('اختر يومًا واحدًا على الأقل','Pick at least one day'));return}
  const t={id:e.id,t:e.t,c:e.c,rp:e.rp,d:e.rp==='once'?e.d:(e.d<=TODAY?e.d:TODAY),cr:e.cr||TODAY,tm:e.tm,rem:e.rem,k:kOf(e),n:e.n||''};if(e.rp==='wk')t.wd=e.wd.slice().sort();if(e.rp==='mo')t.md=e.md;
  const l=tasks().slice(),i=l.findIndex(x=>x.id===t.id);if(i>=0)l[i]=t;else l.push(t);tdMore=false;tdStore(l);toast(i>=0?L('حُفظت المهمة','Task saved'):L('أُضيفت المهمة','Task added'));
  if(next){tdE=tdBlank();tdE.k=t.k;tdSheet(true)}}
function tdEdit(id){const t=tasks().find(x=>x.id===id);if(!t)return;tdMore=false;tdE=Object.assign({wd:[parse(TODAY).getDay()],md:parse(TODAY).getDate()},t,{wd:(t.wd||[parse(TODAY).getDay()]).slice()});tdSheet(false)}
document.addEventListener('click',e=>{if(!inApp())return;const tb=e.target.closest&&e.target.closest('[data-td]');
  if(tb){if(Date.now()-tdLpAt<900)return;tdToggle(tb.dataset.td);return}
  const b=e.target.closest&&e.target.closest('[data-fun]');if(!b)return;const f=b.dataset.fun;
  if(f==='tdNew'){tdE=tdBlank();tdMore=false;if(tdF!=='all')tdE.k=tdF;const k=tdK();if(k>TODAY){tdE.d=k;tdE.wd=[parse(k).getDay()];tdE.md=parse(k).getDate()}tdSheet(true);return}
  if(f==='tdPrev'||f==='tdNext'){tdDay=addDays(tdK(),f==='tdPrev'?-1:1);if(tdDay===TODAY)tdDay=null;render();return}
  if(f==='tdToday'){tdDay=null;render();return}
  if(f==='tdOpen'){tdEdit(b.dataset.id);return}
  if(f==='tdNote'){tdNoteSheet(b.dataset.id);return}
  if(f==='tdNoteSave'){const id=b.dataset.id,v=($('#tdN')||{value:''}).value.trim();setProfile(Object.assign({},P(),{tasks:tasks().map(x=>x.id===id?Object.assign({},x,{n:v}):x)}));closeSheet();render();toast(L('حُفظت الملاحظة','Note saved'));return}
  if(f==='tdF'){tdF=b.dataset.v;render();return}
  if(!tdE)return;
  if(f==='tdK'){tdRead();tdE.k=b.dataset.v;tdSheet(false);return}
  if(f==='tdC'){tdRead();tdE.c=+b.dataset.v;tdSheet(false);return}
  if(f==='tdR'){tdRead();tdE.rp=b.dataset.v;tdMore=true;tdSheet(false);return}
  if(f==='tdWd'){tdRead();const d=+b.dataset.v;tdE.wd=tdE.wd.includes(d)?tdE.wd.filter(x=>x!==d):tdE.wd.concat(d);tdMore=true;tdSheet(false);return}
  if(f==='tdSave'){tdSave(false);return}
  if(f==='tdSaveNext'){tdSave(true);return}
  if(f==='tdDel'){const id=tdE.id;tdStore(tasks().filter(x=>x.id!==id));toast(L('حُذفت المهمة','Task deleted'));return}
  if(f==='tdTom'){const id=tdE.id;tdStore(tasks().map(x=>x.id===id?Object.assign({},x,{d:addDays(TODAY,1)}):x));toast(L('أُجّلت إلى الغد','Moved to tomorrow'));return}
});
// a long press on a task opens it for editing
const tdLpStop=()=>{clearTimeout(tdLpT);tdLpT=null};
document.addEventListener('pointerdown',e=>{const tb=e.target.closest&&e.target.closest('[data-td]');if(!tb)return;tdLpStop();const id=tb.dataset.td;tdLpT=setTimeout(()=>{tdLpT=null;tdLpAt=Date.now();try{navigator.vibrate&&navigator.vibrate(12)}catch(er){}tdEdit(id)},520)});
['pointerup','pointercancel','pointermove','scroll'].forEach(ev=>document.addEventListener(ev,e=>{if(ev==='pointermove'&&Math.abs(e.movementX||0)+Math.abs(e.movementY||0)<6)return;tdLpStop()},true));
document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('[data-td]'))e.preventDefault()});
// one-off tasks finished more than a week ago leave the list (their record stays in the day)
function tdPurge(list){const lim=addDays(TODAY,-7);return list.filter(t=>{if(t.rp!=='once')return true;const dd=onceDoneDay(t);return !dd||dd>=lim})}

// keep the sheet inside the part of the screen the keyboard leaves visible.
// While a text field in the sheet has focus, the sheet is pinned to the visual viewport (its top and height),
// so iOS panning the page cannot push the save buttons above the screen; the sheet scrolls inside itself
// and its save buttons stay stuck to its top. iOS home-screen apps may shrink innerHeight with the keyboard,
// so the decision rests on the focused field, not on innerHeight.
(()=>{const vv=window.visualViewport;if(!vv)return;
  const typing=()=>{const a=document.activeElement;return !!(a&&a.closest&&a.closest('#sheet')&&a.matches('input:not([type=checkbox]):not([type=radio]):not([type=file]),textarea'))};
  const fit=()=>{const sh=$('#sheet'),inn=$('#sheetIn');if(!sh||!inn)return;
    if(!sh.hidden&&typing()){sh.style.top=Math.round(vv.offsetTop)+'px';sh.style.height=Math.round(vv.height)+'px';sh.style.bottom='auto';sh.style.alignItems='flex-end';inn.style.maxHeight=Math.round(vv.height*.94)+'px';inn.style.paddingBottom='14px';sh.classList.add('kbup')}
    else if(sh.classList.contains('kbup')){['top','height','bottom','alignItems'].forEach(k=>sh.style[k]='');inn.style.maxHeight='';inn.style.paddingBottom='';sh.classList.remove('kbup')}};
  const later=()=>{fit();setTimeout(fit,120);setTimeout(fit,350)};
  vv.addEventListener('resize',fit);vv.addEventListener('scroll',fit);
  document.addEventListener('focusin',later);document.addEventListener('focusout',later);
  window.__sheetFit=fit})();
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('nav.tabs button[data-tab="todo"]');if(b&&tab!=='todo')tdDay=null},true);
