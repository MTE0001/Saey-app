// ---------- the user's own items: added from the plan page, logged like any other item ----------
// profile.custom: {id:'u…', t, tr:0-7, k:'bool'|'num'|'wk', tgt, unit, days:'all'|'work'|'off', o:1 optional|0 core, optTill, since, till}
// An item exists from `since` to `till`. Deleting one, or changing what it counts, ends it yesterday and keeps it on the days
// it was used, so past days never change. A core item starts to count in the day's share from tomorrow (optTill = the day it was added).
const CU_MAX=20,CU_UN=['مرة','دقيقة','صفحة','ساعة','كوب'];
let cuSrc=null;
const cuList=()=>{const p=P()||S._held;return (p&&p.custom)||[]};
const cuActive=()=>cuList().filter(c=>!c.till);
const cuStep=t=>t<=12?1:t<=60?5:t<=200?10:t<=1000?50:500;
function cuHabit(c){const h={id:c.id,cu:1,tr:c.tr,slot:'day',k:c.k,days:c.k==='wk'?'all':c.days||'all',t:c.t,since:c.since,p0:10};
  if(c.till)h.till=c.till;if(c.o||c.k==='wk')h.o=1;else if(c.optTill)h.optTill=c.optTill;
  if(c.k==='num')Object.assign(h,{unit:c.unit||'مرة',inc:cuStep(c.tgt),step:1,quick:[],tgt:()=>c.tgt,dir:'min'});
  if(c.k==='wk')h.tgtW=()=>c.tgt;
  return h}
// puts the user's items into HABITS/HB, each after the last item of its track; does nothing when the list has not changed
function syncCustom(){const p=P()||S._held,src=(p&&p.custom)||null;if(src===cuSrc)return;cuSrc=src;
  for(let i=HABITS.length-1;i>=0;i--)if(HABITS[i].cu){delete HB[HABITS[i].id];HABITS.splice(i,1)}
  (src||[]).forEach(c=>{const h=cuHabit(c);let at=HABITS.length;for(let i=0;i<HABITS.length;i++)if(HABITS[i].tr===c.tr)at=i+1;HABITS.splice(at,0,h);HB[h.id]=h})}

const cuDays=c=>c.k==='wk'?L('أسبوعي','Weekly'):c.days==='work'?L('أيام '+WORK(),variant==='m'?'School days':'Work days'):c.days==='off'?L('في العطلة','Days off'):L('يومي','Daily');
function cuCard(){const l=cuActive();
  return '<h2 class="slot">'+L('بنودك الخاصة','Your own items')+'</h2>'+
    (l.length?'<div class="list">'+l.map(c=>{const h=HB[c.id];return '<button class="item" data-fun="cuEdit" data-id="'+esc(c.id)+'"><span class="rdot" style="background:'+tc(c.tr)+'"></span><span class="t"><span class="lbl">'+esc(c.t)+'</span><span class="sub">'+[SN(c.tr),cuDays(c),h&&isOpt(h,addDays(TODAY,1))?L('اختياري','Optional'):L('أساسي','Core')].map(esc).join(' · ')+'</span></span><span class="val">'+(c.k==='num'?un(tgt(h),h.unit):c.k==='wk'?un(tgt(h),'مرة')+L(' أسبوعيًا',' weekly'):L('تعديل','Edit'))+'</span></button>'}).join('')+'</div>'
      :'<div class="small muted">'+L('عادة تخصك وليست في القائمة؟ أضفها إلى أي مسار، وسجّلها مثل بقية البنود.','A habit of yours that is not on the list? Add it to any track and log it like the rest.')+'</div>')+
    '<button class="btn ghost full" style="margin-top:10px" data-fun="cuNew">'+L('+ أضف بندًا','+ Add an item')+'</button>'}

let cuE=null,cuAsk=false;
function cuRead(){if(!cuE)return;const g=id=>$('#'+id);if(g('cuT'))cuE.t=g('cuT').value.trim().replace(/\s+/g,' ').slice(0,60);if(g('cuG'))cuE.tgt=+g('cuG').value}
const cuSeg=(f,opts,v,cls)=>'<div class="seg'+(cls||'')+'" role="radiogroup">'+opts.map(([k,t])=>'<button role="radio" data-fun="'+f+'" data-v="'+k+'" aria-checked="'+(String(v)===String(k))+'">'+t+'</button>').join('')+'</div>';
function cuSheet(focus){const e=cuE,edit=!!e.id,wd=(P().work||[]).length;
  let h='<h3>'+(edit?L('تعديل البند','Edit item'):L('بند جديد','New item'))+'</h3>';
  if(cuAsk){openSheet(h+'<div class="small"><b>'+esc(e.t)+'</b></div><div class="small muted" style="margin-top:6px">'+L('يختفي البند من خطتك ابتداءً من اليوم. ويبقى ما سجّلته فيه محفوظًا في أيامه السابقة.','The item leaves your plan from today. What you logged in it stays on its past days.')+'</div><div class="row" style="margin-top:12px"><button class="btn ghost" data-fun="cuBack">'+L('إلغاء','Cancel')+'</button><button class="btn" style="flex:1;background:var(--c1)" data-fun="cuDelYes">'+L('نعم، احذف البند','Yes, delete it')+'</button></div>',{type:'info'});return}
  h+='<div class="tdact"><button class="btn" data-fun="cuSave">'+L('حفظ','Save')+'</button></div>';
  h+='<div class="field"><label for="cuT">'+L('ما البند؟','What is it?')+'</label><input class="inp" id="cuT" type="text" maxlength="60" placeholder="'+L('مثال: مراجعة جزء من القرآن','e.g. review a part of the Quran')+'" value="'+esc(e.t)+'"></div>';
  h+='<div class="field"><label>'+L('المسار','Track')+'</label><div class="chips">'+TRK().map(i=>'<button class="chip" data-fun="cuTr" data-v="'+i+'" aria-pressed="'+(e.tr===i)+'">'+esc(SN(i))+'</button>').join('')+'</div></div>';
  h+='<div class="field"><label>'+L('كيف تسجّله؟','How do you log it?')+'</label>'+cuSeg('cuK',[['bool',L('تم أو لا','Done or not')],['num',L('رقم يومي','Daily number')],['wk',L('أسبوعي','Weekly')]],e.k)+'</div>';
  if(e.k==='num')h+='<div class="field"><label for="cuG">'+L('الهدف اليومي','Daily target')+'</label><input class="inp num" id="cuG" type="number" inputmode="decimal" min="1" max="100000" value="'+(e.tgt||'')+'"><div class="chips" style="margin-top:8px">'+CU_UN.map(u=>'<button class="chip" data-fun="cuU" data-v="'+u+'" aria-pressed="'+(e.unit===u)+'">'+L(u,EN_U[u][0])+'</button>').join('')+'</div></div>';
  if(e.k==='wk')h+='<div class="field"><label for="cuG">'+L('كم مرة في الأسبوع؟','How many times a week?')+'</label><input class="inp num" id="cuG" type="number" inputmode="numeric" min="1" max="7" value="'+(e.tgt||'')+'"></div>';
  if(e.k!=='wk'){
    if(wd&&wd<7)h+='<div class="field"><label>'+L('الأيام','Days')+'</label>'+cuSeg('cuD',[['all',L('كل الأيام','Every day')],['work',L('أيام '+WORK(),variant==='m'?'School days':'Work days')],['off',L('العطلة','Days off')]],e.days)+'</div>';
    h+='<div class="field"><label>'+L('في نسبة اليوم','In the day\'s share')+'</label>'+cuSeg('cuO',[['1',L('اختياري','Optional')],['0',L('أساسي','Core')]],e.o?1:0,' two')+'<span class="small muted">'+(e.o?L('يرفع نسبة يومك حين تنجزه، ولا يُنقصها إن تركته.','It raises your day\'s share when you do it, and never lowers it.'):L('يدخل في نسبة يومك ابتداءً من الغد.','It counts in your day\'s share from tomorrow.'))+'</span></div>'}
  if(edit)h+='<div class="row wrap tdlow"><button class="btn warn" data-fun="cuDel">'+L('حذف البند','Delete item')+'</button></div>';
  openSheet(h,{type:'info',focus:!!focus})}
const cuGapMsg=()=>toast('يبقى في كل مسار بند يومي أساسي واحد على الأقل، لتكتمل بتلته كل يوم. يمكنك تخفيض هدفه بدل إيقافه',null,3400);
// true when taking this item out would leave its track without a core daily item (nx: the item that replaces it, if any)
function cuGap(id,nx){const p=P(),h=HB[id];if(!h||!isDaily(h)||h.o||(p.off&&p.off[id]))return false;
  if(nx&&nx.k!=='wk'&&!nx.o&&nx.tr===h.tr&&(nx.days==='all'||nx.days===h.days))return false;
  return !coverGap(h.tr,p.off||{},p.work)&&!!coverGap(h.tr,Object.assign({},p.off||{},{[id]:true}),p.work)}
const cuNew=e=>{const c={id:'u'+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36),t:e.t,tr:e.tr,k:e.k,days:e.k==='wk'?'all':e.days,o:e.k==='wk'||e.o?1:0,since:TODAY};
  if(e.k!=='bool')c.tgt=e.tgt;if(e.k==='num')c.unit=e.unit;if(!c.o)c.optTill=TODAY;return c};
// no past day depends on it: added today, or optional and never logged
const cuFree=c=>c.since>=TODAY||(!!c.o&&!Object.keys(S.days).some(k=>V(k,c.id)!=null));
function cuSave(){cuRead();const e=cuE;
  if(!e.t){toast(L('اكتب اسم البند','Write the item\'s name'));return}
  if(e.k==='num'){e.tgt=Math.round(e.tgt*10)/10;if(!(e.tgt>0&&e.tgt<=100000)){toast(L('اكتب هدفًا أكبر من صفر','Write a target above zero'));return}}
  if(e.k==='wk'){e.tgt=Math.round(e.tgt);if(!(e.tgt>=1&&e.tgt<=7)){toast(L('اختر من مرة إلى 7 مرات في الأسبوع','Choose 1 to 7 times a week'));return}}
  const p=Object.assign({},P()),l=cuList().slice(),i=l.findIndex(c=>c.id===e.id);
  if(i<0){if(cuActive().length>=CU_MAX){toast(L('وصلت إلى '+CU_MAX+' بندًا خاصًا. احذف بندًا لا تستعمله لتضيف غيره','You have '+CU_MAX+' items of your own. Delete one you do not use to add another'),null,3400);return}l.push(cuNew(e))}
  else{const o=l[i],old=HB[o.id],same=o.k===e.k&&o.tr===e.tr&&(o.k==='wk'||((o.days||'all')===e.days&&!!o.o===!!e.o))&&(o.k!=='num'||o.unit===e.unit);
    if(!same&&cuGap(o.id,e)){cuGapMsg();return}
    if(same){l[i]=Object.assign({},o,{t:e.t});if(o.k!=='bool'&&e.tgt!==tgt(old))p.targets=Object.assign({},p.targets||{},{[o.id]:e.tgt})}
    else{const c=cuNew(e),v=V(TODAY,o.id);
      // the day's entry moves to the new item when both are logged the same way
      if(S.days[TODAY]&&v!=null){const d=S.days[TODAY],nv=Object.assign({},d.v),nn=Object.assign({},d.n||{});delete nv[o.id];if(c.k===o.k&&(c.k!=='num'||c.unit===o.unit))nv[c.id]=v;if(nn[o.id]){nn[c.id]=nn[o.id];delete nn[o.id]}S.days[TODAY]=Object.assign({},d,{v:nv,n:nn})}
      if(p.pts&&p.pts[o.id]!=null)p.pts=Object.assign({},p.pts,{[c.id]:p.pts[o.id]});
      if(cuFree(o))l.splice(i,1,c);else{l[i]=Object.assign({},o,{till:addDays(TODAY,-1)});l.push(c)}}}
  p.custom=l;setProfile(p);syncCustom();cuE=null;closeSheet();render();toast(i<0?L('أُضيف البند. تجده في مساره','Item added. Find it in its track'):L('حُفظ البند','Item saved'))}
function cuDelete(){const id=cuE.id,l=cuList().slice(),i=l.findIndex(c=>c.id===id);if(i<0)return;
  if(cuGap(id)){cuAsk=false;closeSheet();cuGapMsg();return}
  const d=S.days[TODAY];if(d&&d.v&&d.v[id]!=null){const nv=Object.assign({},d.v),nn=Object.assign({},d.n||{});delete nv[id];delete nn[id];S.days[TODAY]=Object.assign({},d,{v:nv,n:nn})}
  if(cuFree(l[i]))l.splice(i,1);else l[i]=Object.assign({},l[i],{till:addDays(TODAY,-1)});
  setProfile(Object.assign({},P(),{custom:l}));syncCustom();cuE=null;cuAsk=false;closeSheet();render();toast(L('حُذف البند من خطتك','The item left your plan'))}
document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('[data-fun^="cu"]');if(!b||!inApp())return;const f=b.dataset.fun,v=b.dataset.v;
  if(f==='cuNew'){cuAsk=false;cuE={id:null,t:'',tr:TRK()[0],k:'bool',unit:'مرة',tgt:null,days:'all',o:1};cuSheet(true);return}
  if(f==='cuEdit'){const c=cuList().find(x=>x.id===b.dataset.id),h=c&&HB[c.id];if(!h)return;cuAsk=false;cuE={id:c.id,t:c.t,tr:c.tr,k:c.k,unit:c.unit||'مرة',tgt:c.k==='bool'?null:tgt(h),days:c.days||'all',o:c.o?1:0};cuSheet(false);return}
  if(!cuE)return;
  if(f==='cuSave'){cuSave();return}
  if(f==='cuDelYes'){cuDelete();return}
  cuRead();
  if(f==='cuTr')cuE.tr=+v;else if(f==='cuK'){if(cuE.k!==v){cuE.k=v;cuE.tgt=v==='wk'?1:v==='num'?10:null}}else if(f==='cuU')cuE.unit=v;else if(f==='cuD')cuE.days=v;else if(f==='cuO')cuE.o=+v;else if(f==='cuDel')cuAsk=true;else if(f==='cuBack')cuAsk=false;else return;
  cuSheet(false)});
