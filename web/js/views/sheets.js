// views/sheets.js: bottom sheets: notes, the guided weekly review, project steps and confirmations.
// ---------- sheets ----------
let sheetCtx=null;
function openSheet(html,ctx){sheetCtx=ctx;$('#sheetIn').innerHTML=html;$('#sheet').hidden=false;$('#scrim').hidden=false;const f=$('#sheetIn input');if(f&&ctx.focus)setTimeout(()=>f.focus(),50)}
function closeSheet(){$('#sheet').hidden=true;$('#scrim').hidden=true;sheetCtx=null}
function sheetNum(h){
  const v=V(cur,h.id);const t=tgt(h);
  let html='<h3>'+esc(h.t)+'</h3><div class="small muted">'+(h.dir==='max'?'الحد الأعلى ':'الهدف ')+un(t,h.unit)+(h.hint?' · '+esc(h.hint):'')+'</div>';
  html+='<input class="inp bignum" id="numIn" type="number" inputmode="decimal" step="'+h.step+'" min="0" value="'+(v!=null?v:'')+'" placeholder="0" aria-label="'+esc(h.t)+'">';
  if(h.quick.length)html+='<div class="chips">'+h.quick.map(q=>'<button class="chip num" data-q="'+q+'">'+(h.add?'+':'')+fmtN(q)+'</button>').join('')+'</div>';
  html+='<input class="inp" id="noteIn" type="text" maxlength="140" placeholder="ملاحظة لهذا اليوم (اختياري)" value="'+esc(nTxt(N(cur,h.id)))+'">';
  html+='<div class="row"><button class="btn warn" data-s="clear">مسح</button><button class="btn" style="flex:1" data-s="save">حفظ</button></div>';
  openSheet(html,{type:'num',h,focus:true,picks:picksOf(h)});
}
function picksOf(h){const n=N(cur,h.id);return Array.isArray(n)?n.slice():n?[n]:[]}
// monthly details sheet (plan tab)
function selBlock(h,sel,attr){
  const o=uniq(detOpts(h).concat(sel));
  let b='<div class="chips">'+o.map(x=>'<button class="chip" '+attr+'="'+esc(x)+'" aria-pressed="'+sel.includes(x)+'">'+esc(x)+'</button>').join('')+'</div>';
  return b;
}
function sheetSel(h){
  const sel=selOf(h).slice();
  let html='<h3>'+esc(DET[h.id].t)+'</h3><div class="small muted">'+esc(h.t)+' · اختر ما يناسبك لهذا الشهر، ويمكنك اختيار أكثر من خيار أو إضافة خيارك</div>'+selBlock(h,sel,'data-spick')+
   '<div class="addrow"><input class="inp" id="selIn" type="text" placeholder="أضف خيارًا خاصًا"><button class="btn ghost" data-s="add">إضافة</button></div>';
  if(h.cfg==='book'){const b=cfgVal('book');html+='<div class="field"><label for="cfgPages">عدد صفحات الكتاب الأول في اختيارك</label><input class="inp num" id="cfgPages" type="number" inputmode="numeric" min="1" value="'+esc(b&&b.pages||'')+'" placeholder="مثلًا 250"></div>'}
  html+='<button class="btn full" data-s="save">حفظ</button>';
  openSheet(html,{type:'sel',h,sel});
}
function cfgPicker(key){
  const c=CFG[key],cv=cfgVal(key);
  let html='<div class="field"><label>'+esc(c.t)+'</label><div class="chips">'+c.opts.map(o=>'<button class="chip" data-cfgpick="'+esc(o)+'" aria-pressed="'+(cv&&cv.name===o)+'">'+esc(o)+'</button>').join('')+'</div>';
  html+='<input class="inp" id="cfgIn" type="text" placeholder="أو اكتب اختيارك" value="'+esc(cv&&!c.opts.includes(cv.name)?cv.name:'')+'">';
  if(c.pages)html+='<label for="cfgPages">عدد صفحات الكتاب</label><input class="inp num" id="cfgPages" type="number" inputmode="numeric" min="1" value="'+esc(cv&&cv.pages||'')+'" placeholder="مثلًا 250">';
  return html+'</div>';
}
function sheetCfg(key,alone){
  openSheet('<h3>'+esc(CFG[key].t)+'</h3>'+cfgPicker(key)+'<button class="btn full" data-s="save">حفظ</button>',{type:'cfg',key,pick:cfgVal(key)?cfgVal(key).name:null});
}
let mDir='out',ptsOpen=false;
function sheetMoney(){
  const k=cur,list=TX(k).filter(t=>t.d==='out'),b=tgt(HB.m1),sp=spentAmt();
  let h='<h3>الميزانية والمصروف</h3><div class="msum"><span>الميزانية <b class="num">'+money(b)+'</b></span><span>صرفت <b class="num">'+money(sp)+'</b></span><span>المتبقي <b class="num">'+(b-sp<0?'−':'')+money(Math.abs(b-sp))+'</b></span></div>';
  h+='<div class="small muted">سجّل إجمالي ما صرفته، يوميًا أو مرة في الأسبوع، دون تفاصيل.</div>';
  if(list.length)h+='<div class="txl">'+list.map(t=>'<div class="tx tout"><span class="txa num">−'+money(t.a)+'</span><span class="txc">'+esc(t.n||'مصروف')+'</span><button class="txd" data-mdel="'+t.id+'" aria-label="حذف">×</button></div>').join('')+'</div>';
  h+='<input class="inp bignum" id="mAmt" type="number" inputmode="decimal" min="0" step="1" placeholder="'+(curU()?'المبلغ ('+curU()+')':'المبلغ')+'" aria-label="المبلغ">';
  h+='<input class="inp" id="mNote" type="text" placeholder="ملاحظة (اختياري)">';
  h+='<div class="mstick"><button class="btn full" data-s="madd">تسجيل المصروف</button><div class="row"><button class="btn ghost" data-s="mbud">تعديل الميزانية</button><button class="btn ghost" style="flex:1" data-s="mclose">تم</button></div></div>';
  openSheet(h,{type:'money',h:HB.m1});
}
function moneyCard(k){
  const c=cycle(),past=c.days.filter(d=>d<=TODAY),b=tgt(HB.m1),sp=spentAmt(),pc=budgetPace(),el=Math.max(1,past.length);
  let h='<div class="card mcard"><div class="row spread"><b>الميزانية مقابل المصروف</b><span class="small muted">'+monT(P().month)+'</span></div>';
  h+='<div class="mstats"><div><span>الميزانية</span><b class="num">'+money(b)+'</b><small>للشهر كاملًا</small></div><div><span>'+L('المصروف','Spent')+'</span><b class="num">'+money(sp)+'</b><small>متوسط يومي '+money(Math.round(sp/el))+'</small></div><div><span>المتوقع حتى اليوم</span><b class="num">'+money(Math.round(pc))+'</b><small>'+(sp<=pc?'ضمن المتوقع':'أعلى بـ '+money(Math.round(sp-pc)))+'</small></div></div>';
  h+='<div class="svgoal'+(sp<=b?' ok':'')+'"><div class="meter sv"><i style="width:'+Math.min(100,Math.round(sp/Math.max(1,b)*100))+'%"></i></div><div class="small muted">'+(sp>b?'تجاوزت الميزانية بـ '+money(sp-b):'المتبقي '+money(b-sp)+' حتى نهاية الشهر')+'</div></div>';
  if(!sp)return h+'<div class="small muted">لم تسجّل مصروفًا بعد. اضغط على بند الميزانية لتسجيل الإجمالي.</div></div>';
  const vals=c.days.map(d=>txSum([d],'out')),mx=Math.max(1,...vals),W=300,H=64,bw=W/vals.length;
  h+='<div class="mch"><div class="small muted">المصروف المسجّل</div><svg viewBox="0 0 '+W+' '+(H+2)+'" preserveAspectRatio="none" role="img" aria-label="المصروف خلال الشهر">'+vals.map((v,j)=>{const bh=v?Math.max(3,v/mx*H):0,x=LANG==='en'?j*bw:W-(j+1)*bw;return '<g><title>'+fmt(c.days[j],{day:'numeric',month:'short'})+': '+money(v)+'</title>'+(bh?'<rect x="'+(x+1).toFixed(1)+'" y="'+(H-bh).toFixed(1)+'" width="'+Math.max(1,bw-2).toFixed(1)+'" height="'+bh.toFixed(1)+'" rx="2" fill="'+(c.days[j]===k?'var(--c4)':'color-mix(in srgb,var(--c4) 55%,var(--surface))')+'"/>':'')+'</g>'}).join('')+'<line x1="0" x2="'+W+'" y1="'+H+'" y2="'+H+'" stroke="var(--line)" stroke-width="1"/></svg><div class="mchx small muted"><span>'+fmt(c.s,{day:'numeric',month:'short'})+'</span><span>أعلى تسجيل '+money(mx)+'</span></div></div>';
  return h+'</div>';
}
function sheetTarget(h){
  const t=tgt(h);const sci=h.sci?SCI[h.sci](P()):null;
  openSheet('<h3>'+esc(h.t)+'</h3>'+(sci?'<div class="why">'+esc(sci.why)+'</div>':'')+'<div class="field"><label for="tgIn">'+(h.k==='sv'?'ميزانية المصروف الشهرية'+(curU()?' ('+curU()+')':''):h.k==='wk'?'المرات في الأسبوع':h.k==='mo'?'المرات في الشهر':(h.dir==='max'?'الحد الأعلى':'الهدف اليومي')+(h.unit?' ('+h.unit+')':''))+'</label><input class="inp bignum" id="tgIn" type="number" inputmode="decimal" min="0" value="'+t+'"></div><div class="row"><button class="btn warn" data-s="reset">الرجوع للمقترح</button><button class="btn" style="flex:1" data-s="save">حفظ</button></div>',{type:'tgt',h});
}
function readCfg(){
  const ctx=sheetCtx;const txt=($('#cfgIn')&&$('#cfgIn').value.trim())||'';const name=txt||ctx.cfgPick||null;
  const pages=$('#cfgPages')?+$('#cfgPages').value||null:undefined;
  return name?{name,pages}:null;
}
$('#sheetIn').addEventListener('click',e=>{
  const ctx=sheetCtx;if(!ctx)return;const b=e.target.closest('button');if(!b)return;
  if(ctx.type==='rem'){const r=b.dataset.r||'';closeSheet();if(r==='review')startReview();else if(r.startsWith('goto:')){tab=r.slice(5);render()}else if(r.startsWith('cat:')){cat=+r.slice(4);render();window.scrollTo(0,0)}return}
  if(ctx.type==='review'){
    if(b.dataset.rvday){closeSheet();cur=b.dataset.rvday;tab='today';cat=-1;render();window.scrollTo(0,0);toast('سجّل ما فاتك ثم ارجع للمراجعة من قسم الأسبوع');return}
    if(rv.step===2)saveRvPri();
    if(b.dataset.rv==='back'){rv.step--;showReview();return}
    if(b.dataset.rv==='next'){rv.step++;showReview();return}
    if(b.dataset.rv==='finish'){
      const x0=xpTotal();const nw=Object.assign({pri:['','',''],done:[false,false,false]},S.weeks[rv.next]||{});nw.pri=rv.pri.slice();S.weeks[rv.next]=nw;persist('w-'+rv.next,nw);
      const cw=Object.assign({pri:['','',''],done:[false,false,false]},S.weeks[rv.wk]||{});cw.rev=TODAY;S.weeks[rv.wk]=cw;persist('w-'+rv.wk,cw);
      closeSheet();const x1=xpTotal();toast('اكتملت المراجعة',null,null,'+'+un(x1-x0,'نقطة'));render();return}
    return}
  if(b.dataset.q!=null){const i=$('#numIn');const q=+b.dataset.q;i.value=ctx.h.add?((+i.value||0)+q):q;return}
  if(ctx.type==='info'){const s0=b.dataset.s;if(s0==='closeInfo'){closeSheet();return}
    if(s0==='doExport'){closeSheet();exportData();return}if(s0==='goProfile'){closeSheet();prevTab=tab;tab='profile';render();window.scrollTo(0,0);return}if(s0==='goPoints'){closeSheet();tab='plan';ptsOpen=true;render();setTimeout(()=>{const d=document.querySelector('.ptsc');if(d)d.scrollIntoView({block:'start'})},50);return}return}
  if(ctx.type==='pray'){
    if(b.dataset.plv){ctx.l=+b.dataset.plv;prayRender(ctx);return}
    if(b.dataset.pj){ctx.j=!ctx.j;prayRender(ctx);return}
    if(b.dataset.s==='psave'||b.dataset.s==='pclear'){const v=(V(cur,'f1')||[false,false,false,false,false]).slice();v[ctx.i]=b.dataset.s==='pclear'?false:prEnc(ctx.l,ctx.j);closeSheet();watch(0,()=>setDay(cur,'f1',v.some(Boolean)?v:null));return}
    return}
  if(ctx.type==='money'){
    if(b.dataset.mdel){const id=b.dataset.mdel;watch(4,()=>setTx(cur,TX(cur).filter(t=>t.id!==id)));sheetMoney();return}
    const s0=b.dataset.s;
    if(s0==='madd'){const a=+$('#mAmt').value;if(!(a>0)){toast('اكتب المبلغ');$('#mAmt').focus();return}
      const t={id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),d:'out',a,n:$('#mNote').value.trim()};
      watch(4,()=>setTx(cur,TX(cur).concat(t)));sheetMoney();return}
    if(s0==='mbud'){closeSheet();sheetTarget(HB.m1);return}
    if(s0==='mclose'){closeSheet();render();return}
    return}
  if(b.dataset.mpick!=null){const v=b.dataset.mpick,a=ctx.picks;const i=a.indexOf(v);if(i>=0)a.splice(i,1);else a.push(v);b.setAttribute('aria-pressed',String(i<0));return}
  if(b.dataset.spick!=null){const v=b.dataset.spick,a=ctx.sel;const i=a.indexOf(v);if(i>=0)a.splice(i,1);else a.push(v);b.setAttribute('aria-pressed',String(i<0));return}
  if(b.dataset.s==='add'){const el=$('#selIn'),v=el.value.trim();if(!v)return;if(!ctx.sel.includes(v))ctx.sel.push(v);const ch=b.closest('.sheet,#sheetIn').querySelector('.chips');if(![...ch.children].some(c=>c.dataset.spick===v)){const nb=document.createElement('button');nb.className='chip';nb.dataset.spick=v;nb.textContent=v;ch.appendChild(nb)}ch.querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed',String(ctx.sel.includes(c.dataset.spick))));el.value='';return}
  if(b.dataset.pick!=null){ctx.pick=ctx.pick===b.dataset.pick?null:b.dataset.pick;b.parentElement.querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed',String(c.dataset.pick===ctx.pick)));$('#logIn').value='';return}
  if(b.dataset.cfgpick!=null){ctx.cfgPick=ctx.cfgPick===b.dataset.cfgpick?null:b.dataset.cfgpick;b.parentElement.querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed',String(c.dataset.cfgpick===ctx.cfgPick)));$('#cfgIn').value='';return}
  const s=b.dataset.s;if(!s)return;
  const h=ctx.h;
  if(ctx.type==='num'){
    const nt=($('#noteIn')&&$('#noteIn').value.trim())||null;
    watch(h.tr,()=>{if(s==='clear')setDay(cur,h.id,null,null);else{const x=$('#numIn').value;setDay(cur,h.id,x===''?null:+x,nt)}});
  } else if(ctx.type==='note'){
    const nt=($('#noteIn')&&$('#noteIn').value.trim())||null;setDay(cur,h.id,V(cur,h.id),s==='clear'?null:nt);toast(s==='clear'?'حُذفت الملاحظة':'حُفظت الملاحظة');
  } else if(ctx.type==='log'){
    const pk=dailyDet(h)?readPicks(ctx):($('#logIn').value.trim()||null);
    watch(h.tr,()=>{if(s==='clear')setDay(cur,h.id,null,null);else setDay(cur,h.id,true,pk)});
  } else if(ctx.type==='sel'){
    const el=$('#selIn'),v=el&&el.value.trim();if(v&&!ctx.sel.includes(v))ctx.sel.push(v);
    const p=Object.assign({},P());p.sel=Object.assign({},p.sel||{},{[h.id]:ctx.sel.slice()});p.cfg=syncCfg(p,{[h.id]:ctx.sel});
    const pg=$('#cfgPages');if(pg&&h.cfg==='book'&&p.cfg.book){if(+pg.value>0)p.cfg.book=Object.assign({},p.cfg.book,{pages:+pg.value})}
    setProfile(p);if(h.cfg==='book'||h.cfg==='skill'){if(ctx.sel.length)autoStep(h.cfg)}toast('حُفظت التفاصيل');
  } else if(ctx.type==='cfg'){
    if(!ctx.cfgPick&&ctx.pick&&!$('#cfgIn').value.trim())ctx.cfgPick=ctx.pick;
    const v=readCfg();if(v){setCfg(ctx.key,v);if(ctx.key==='book'||ctx.key==='skill')autoStep(ctx.key)}
  } else if(ctx.type==='tgt'){
    const p=Object.assign({},P());p.targets=Object.assign({},p.targets||{});
    if(s==='reset')delete p.targets[h.id];else{const x=+$('#tgIn').value;if(x>0)p.targets[h.id]=x}
    setProfile(p);
  }
  closeSheet();render();
});
// picks chosen in the sheet plus anything typed; typed items join the month's list for next time
function readPicks(ctx){const a=ctx.picks.slice();const el=$('#logIn');const t=el&&el.value.trim();if(t&&!a.includes(t)){a.push(t);const h=ctx.h,cur0=selOf(h);if(hasDet(h)&&!cur0.includes(t)){const p=Object.assign({},P());p.sel=Object.assign({},p.sel||{},{[h.id]:(cur0.length?cur0:[]).concat(t)});setProfile(p)}}return a.length?a:null}
function autoStep(key){const i=key==='book'?0:1;const k=stepKey(PROJECTS.find(p=>p.id==='p7'),i);if(!S.proj[k]){S.proj=Object.assign({},S.proj,{[k]:TODAY});persist('projects',S.proj)}}
$('#scrim').addEventListener('click',closeSheet);
// long press on a prayer opens its details (adhkar, sunnah, congregation)
let lpT=null,lpFired=false,lpXY=null,lpAt=0,lpEl=null;
// hold a prayer: the menu opens above the thumb; slide to an option and lift to save it in the same touch
let lpActive=false,lpKind='pray',lpIEl=null;
document.addEventListener('pointerdown',e=>{const pb=e.target.closest('[data-pr]');if(!pb||!inApp())return;lpFired=false;lpActive=false;lpXY=[e.clientX,e.clientY];clearTimeout(lpT);
  try{pb.releasePointerCapture&&pb.releasePointerCapture(e.pointerId)}catch(er){}
  lpT=setTimeout(()=>{lpFired=true;lpActive=true;lpKind='pray';lpAt=Date.now();lpEl=pb.dataset.pr;if(navigator.vibrate)try{navigator.vibrate(15)}catch(er){}prayPop(+pb.dataset.pr,pb)},420)});
const cellAt=(x,y)=>{if(x==null||!document.elementFromPoint)return null;const el=document.elementFromPoint(x,y);return el&&el.closest?el.closest('#ppop [data-pcode],#ppop [data-lpo]'):null};
document.addEventListener('pointermove',e=>{
  if(lpActive){const c=cellAt(e.clientX,e.clientY);document.querySelectorAll('#ppop .hover').forEach(x=>x!==c&&x.classList.remove('hover'));if(c&&!c.classList.contains('hover')){c.classList.add('hover');sfx('tick');if(navigator.vibrate)try{navigator.vibrate(6)}catch(er){}}if(e.cancelable)e.preventDefault();return}
  if(lpXY&&Math.hypot(e.clientX-lpXY[0],e.clientY-lpXY[1])>12)clearTimeout(lpT)},{passive:false});
document.addEventListener('pointerup',e=>{clearTimeout(lpT);if(!lpActive)return;const c=cellAt(e.clientX,e.clientY);
  if(lpKind==='item'){lpActive=false;lpAt=Date.now();if(c&&c.dataset.lpo)applyLpo(lpEl,c.dataset.lpo);return}
  applyPcode(+lpEl,c?+c.dataset.pcode:1);lpActive=false;lpAt=Date.now()});
// hold any item: a small menu by the thumb to complete the target, step back, or add a note
document.addEventListener('pointerdown',e=>{if(e.target.closest('[data-pr]')||e.target.closest('#ppop'))return;const el=e.target.closest('#view [data-inc],#view [data-qd],#view .itx[data-h]');if(!el||!inApp())return;
  const id=el.dataset.inc||el.dataset.qd||el.dataset.h;const h=HB[id];if(!h||h.k==='sv'||h.k==='multi')return;
  lpFired=false;lpActive=false;lpXY=[e.clientX,e.clientY];clearTimeout(lpT);
  lpT=setTimeout(()=>{lpFired=true;lpActive=true;lpKind='item';lpAt=Date.now();lpEl=id;lpIEl=el;if(navigator.vibrate)try{navigator.vibrate(15)}catch(er){}itemPop(id,el)},450)});
function lpSkip(e){if(lpFired&&lpKind==='item'&&Date.now()-lpAt<900&&lpIEl&&lpIEl.contains(e.target)){lpFired=false;return true}return false}
function itemPop(id,el){closePop();const h=HB[id];
  const opts=[['full',h.dir==='max'?'ضمن الحد':'إكمال الهدف'],['dec',h.k==='num'?'إنقاص '+fmtN(h.inc):'إلغاء التسجيل'],['note','ملاحظة']];
  const d=document.createElement('div');d.id='ppop';d.className='ppop simple ipop';d.setAttribute('role','menu');
  d.innerHTML=opts.slice().reverse().map(([c,t])=>'<button class="pc" data-lpo="'+c+'" role="menuitem"><span>'+t+'</span></button>').join('');
  document.body.appendChild(d);if(LANG==='en')trNode(d);
  const r=el.getBoundingClientRect(),fx=lpXY?lpXY[0]:r.left+r.width/2,fy=lpXY?lpXY[1]:r.top,hh=d.offsetHeight,w=d.offsetWidth;
  let top=fy-hh-28;if(top<8)top=Math.min(innerHeight-hh-8,fy+28);
  d.style.top=top+'px';d.style.left=Math.max(10,Math.min(innerWidth-w-10,fx-w/2))+'px';
  d.addEventListener('click',e=>{const c=e.target.closest('[data-lpo]');if(!c)return;applyLpo(id,c.dataset.lpo)})}
function applyLpo(id,op){closePop();lpActive=false;const h=HB[id];if(!h)return;
  if(op==='note'){sheetNote(h);return}
  const v=V(cur,h.id),n=N(cur,h.id);
  if(op==='full')watch(h.tr,()=>setDay(cur,h.id,h.k==='num'?tgt(h):true,n));
  else watch(h.tr,()=>{if(h.k==='num'){const x=(+v||0)-(h.inc||1);setDay(cur,h.id,x>0?x:null,n)}else setDay(cur,h.id,null,n)})}
function sheetNote(h){openSheet('<h3>'+esc(h.t)+'</h3><div class="small muted">ملاحظة قصيرة لهذا اليوم، مثل مذكرة: ماذا قرأت، أين مشيت، كيف كان يومك.</div><input class="inp" id="noteIn" type="text" maxlength="140" value="'+esc(nTxt(N(cur,h.id)))+'" placeholder="اكتب ملاحظتك"><div class="row">'+(N(cur,h.id)?'<button class="btn warn" data-s="clear">حذف</button>':'')+'<button class="btn" style="flex:1" data-s="save">حفظ</button></div>',{type:'note',h,focus:true})}
document.addEventListener('pointercancel',()=>{clearTimeout(lpT);lpActive=false});
document.addEventListener('touchmove',e=>{if(lpActive&&e.cancelable)e.preventDefault()},{passive:false});
document.addEventListener('contextmenu',e=>{if(e.target.closest('[data-pr],#view [data-inc],#view [data-qd],#view .itx'))e.preventDefault()});
function prHint(){try{if(localStorage.getItem('gp-lp-hint'))return;localStorage.setItem('gp-lp-hint','1')}catch(er){return}hintLater('اضغط مطولًا على الصلاة للأذكار والسنة والجماعة')}
function updBell(){const b=$('#bellBtn');if(!b)return;const show=inApp()&&tab==='today'&&cat<0&&cur===TODAY&&!P().pause;b.hidden=!show;document.body.classList.toggle('hasbell',show);if(show){b.innerHTML=icon('bell')+(lastRem.length&&!backDay()?'<b class="dot"></b>':'');b.setAttribute('aria-label',lastRem.length?'التذكيرات ('+lastRem.length+')':'التذكيرات')}}
$('#bellBtn').addEventListener('click',()=>remSheet());
$('#profBtn').addEventListener('click',()=>{if(tab==='week')savePri();if(tab!=='profile')prevTab=tab;tab='profile';cat=-1;render();window.scrollTo(0,0)});
$('#dateRow').addEventListener('click',e=>{if(e.target.closest('#dateBtn')){stripOpen=!stripOpen;header()}});
$('#wkStrip').addEventListener('click',e=>{const b=e.target.closest('[data-day]');if(b&&!b.disabled){cur=b.dataset.day;stripOpen=false;render()}});
$('#localIco').addEventListener('click',()=>toast('بياناتك محفوظة على هذا الجهاز'));
$('#cele').addEventListener('click',e=>{if(e.target.id==='cele'||e.target.id==='celeOk'){$('#cele').hidden=true;if(celeQ){const q=celeQ;celeQ=null;q();return}maybePrompt()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('#cele').hidden)$('#cele').hidden=true;else if(sheetCtx)closeSheet()}});
