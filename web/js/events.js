// events.js: one delegated click/input/change listener per surface, mapping data-* attributes
// (data-act, data-h, data-inc, data-tab, data-cat...) to state changes. Loads after the views.
// ---------- events ----------
$('#view').addEventListener('click',e=>{
  const ob=e.target.closest('[data-ob]');
  if(ob){
    const k=ob.dataset.ob;const nEl=$('#obNick');if(nEl)onb.nick=nEl.value.trim();const cEl=$('#obCity');if(cEl)onb.city=cEl.value;
    if(k==='sex')onb.sex=ob.dataset.v;
    if(k==='age')onb.age=ob.dataset.v;
    if(k==='work'){const d=+ob.dataset.v;onb.work=onb.work.includes(d)?onb.work.filter(x=>x!==d):onb.work.concat(d).sort()}
    if(k==='tr'){const i=+ob.dataset.v;onb.trOff=onb.trOff||{};if(!onb.trOff[i]){if(TRACKS.length-Object.keys(onb.trOff).length<=1){toast('يلزم مسار واحد على الأقل');return}onb.trOff[i]=true}else delete onb.trOff[i];render();return}
    if(k==='add'){const id=ob.dataset.v,el=document.querySelector('[data-obadd-in="'+id+'"]'),v=el&&el.value.trim();if(!v)return;const cur0=onb.sel[id]||selOf(HB[id],{cfg:onb.cfg,sel:onb.sel});onb.sel[id]=cur0.includes(v)?cur0:cur0.concat(v);render();return}
    if(k==='next2'){onb.step=3}
    if(k==='xoff'){onb.xoff=onb.xoff||{};const id=ob.dataset.v;if(onb.xoff[id])delete onb.xoff[id];else onb.xoff[id]=true;render();return}
    if(k==='off'){const hx=HB[ob.dataset.v];if(hx&&!onb.off[hx.id]&&!(onb.trOff&&onb.trOff[hx.tr])&&!coverGap(hx.tr,onb.off,onb.work)&&coverGap(hx.tr,Object.assign({},onb.off,{[hx.id]:true}),onb.work)){toast('يبقى في كل مسار بند يومي أساسي واحد على الأقل، لتكتمل بتلته كل يوم. يمكنك تخفيض هدفه بدل إيقافه',null,3400);return}
      onb.off[ob.dataset.v]=!onb.off[ob.dataset.v];if(!onb.off[ob.dataset.v])delete onb.off[ob.dataset.v];render();return}
    if(k==='next'){if(!onb.nick||!onb.sex||!onb.age){toast('أكمل الاسم والجنس والفئة العمرية');return}
      const m=isMinorAge(onb.age);if(onb.offFor!==m){MV.off.forEach(id=>{if(m)onb.off[id]=true;else delete onb.off[id]});onb.offFor=m}onb.step=2}
    if(k==='back')onb.step=onb.step===3?2:1;
    if(k==='finish'||(k==='next'&&!S._held)){const gi=TRACKS.map((t,i)=>i).find(i=>!(onb.trOff&&onb.trOff[i])&&coverGap(i,onb.off,onb.work));if(gi!=null){const g=coverGap(gi,onb.off,onb.work);onb.step=2;render();toast('فعّل بندًا يوميًا أساسيًا في «'+TRACKS[gi]+'» '+(g==='off'?'لأيام العطلة':'لأيام '+WORK())+'، لتكتمل بتلته',null,3800);return}
      const old=S.profile||S._held;
      setProfile(Object.assign({},old||{},{reg:onb.reg||(old&&old.reg)||null,nick:onb.nick,sex:onb.sex,age:onb.age,work:onb.work,start:(old&&old.start)||TODAY,targets:onb.targets,off:onb.off,cfg:syncCfg({cfg:onb.cfg},onb.sel||{}),sel:onb.sel||{},trOff:onb.trOff||{},xoff:onb.xoff||{},pts:cleanPts(onb.pts||{}),city:onb.city||(old&&old.city)||guessCity(),introSeen:!!(onb.introSeen||(old&&old.introSeen))}));if(cat>=0&&onb.trOff&&onb.trOff[cat])cat=-1;
      const wasEdit=!!old;const fr=onb.from;onb=null;tab=wasEdit?(fr||'plan'):'today';toast(wasEdit?'حُفظت خطتك':'بدأ شهرك الأول. بالتوفيق')}
    render();window.scrollTo(0,0);return;
  }
  const os=e.target.closest('[data-obs]');if(os&&onb){const id=os.dataset.obs,v=os.dataset.v;const a=(onb.sel[id]||selOf(HB[id],{cfg:onb.cfg,sel:onb.sel})).slice();const i=a.indexOf(v);if(i>=0)a.splice(i,1);else a.push(v);onb.sel[id]=a;os.setAttribute('aria-pressed',String(i<0));return}
  if(lpSkip(e))return;
  const pb=e.target.closest('[data-pr]');if(pb&&lpFired&&Date.now()-lpAt<900&&pb.dataset.pr===lpEl){lpFired=false;return}lpFired=false;if(pb){const i=+pb.dataset.pr;if(prEarly(i))return;prHint();const v=(V(cur,'f1')||[false,false,false,false,false]).slice();v[i]=!v[i];watch(0,()=>setDay(cur,'f1',v.some(Boolean)?v:null));return}
  const ct=e.target.closest('[data-cat]');if(ct){cat=+ct.dataset.cat;render();if(cat>=0)window.scrollTo(0,0);return}
  const xt=e.target.closest('[data-xtog]');if(xt){const p=Object.assign({},P());p.extras=Object.assign({},p.extras||{});p.extras[xt.dataset.xtog]=!p.extras[xt.dataset.xtog];setProfile(p);render();return}
  const dth=e.target.closest('[data-dth]');if(dth){const p=Object.assign({},P(),{dayTh:+dth.dataset.dth});setProfile(p);render();toast('تم الحفظ');return}
  const xb=e.target.closest('[data-xb]');if(xb){const x=XB[xb.dataset.xb];watch(x.tr,()=>setDay(cur,x.id,!V(cur,x.id)));return}
  const xm=e.target.closest('[data-xm]');if(xm){const[id,j]=xm.dataset.xm.split('|');const x=XB[id];const v=V(cur,id);const arr=(Array.isArray(v)?v:x.parts.map(()=>v===true)).slice();arr[+j]=!arr[+j];watch(x.tr,()=>setDay(cur,id,arr.some(Boolean)?arr:null));return}
  const xc=e.target.closest('[data-xc]');if(xc){const[k,id]=xc.dataset.xc.split('|');setDay(k,id,!V(k,id));return}
  const cf0=e.target.closest('[data-catf]');if(cf0){catF=cf0.dataset.catf;render();return}
  if(e.target.closest('[data-act="xopt"]')){xoptOpen=!xoptOpen;render();return}
  const qd=e.target.closest('[data-qd]');if(qd){const h=HB[qd.dataset.qd];if(V(cur,h.id)){toast('سُجّل اليوم. اضغط مطولًا للتعديل');return}watch(h.tr,()=>setDay(cur,h.id,true,N(cur,h.id)));return}
  const inc=e.target.closest('[data-inc]');if(inc){const h=HB[inc.dataset.inc];watch(h.tr,()=>setDay(cur,h.id,(+V(cur,h.id)||0)+h.inc,N(cur,h.id)));tipOnce('lp','اضغط مطولًا على أي بند لخيارات أكثر');return}
  const it=e.target.closest('[data-h]');
  if(it){const h=HB[it.dataset.h];if(h.id==='m1')sheetMoney();else if(h.k==='num')sheetNum(h);else{watch(h.tr,()=>setDay(cur,h.id,!V(cur,h.id),N(cur,h.id)));tipOnce('lp','اضغط مطولًا على أي بند لخيارات أكثر')}return}
  const g=e.target.closest('[data-goto]');if(g){tab=g.dataset.goto;render();window.scrollTo(0,0);return}
  const st=e.target.closest('[data-step]');if(st){const k=st.dataset.step;const pj=PROJECTS.find(p=>k.startsWith(p.id+'_'));watch(pj.tr,()=>{const pr=Object.assign({},S.proj);if(pr[k])delete pr[k];else pr[k]=TODAY;S.proj=pr;persist('projects',pr);render()});return}
  const cf=e.target.closest('[data-cfg]');if(cf){const hh=HABITS.find(x=>x.cfg===cf.dataset.cfg);if(hh)sheetSel(hh);else sheetCfg(cf.dataset.cfg);return}
  const sl=e.target.closest('[data-sel]');if(sl){sheetSel(HB[sl.dataset.sel]);return}
  const tg=e.target.closest('[data-tgt]');if(tg){sheetTarget(HB[tg.dataset.tgt]);return}
  const pr=e.target.closest('[data-pri]');if(pr){savePri();const w=S.weeks[wkCur];const d=w.done.slice();d[+pr.dataset.pri]=!d[+pr.dataset.pri];S.weeks[wkCur]=Object.assign({},w,{done:d});persist('w-'+wkCur,S.weeks[wkCur]);render();return}
  if(e.target.closest('[data-act="review"]')){startReview();return}
  if(e.target.closest('[data-act="start"]')){onb={step:1,nick:'',sex:null,age:null,work:[0,1,2,3,4],targets:{},off:{},cfg:{},sel:{},trOff:{}};render();window.scrollTo(0,0);return}
  if(e.target.closest('[data-act="pause"]')){const p=Object.assign({},P());if(p.pause){p.pauses=(p.pauses||[]).concat({from:p.pause,to:TODAY});delete p.pause;toast('انتهى وضع السفر أو المرض')}else{p.pause=TODAY;toast('السلاسل محفوظة حتى تعود')}setProfile(p);render();return}
  if(e.target.closest('[data-act="ptsReset"]')){const p=Object.assign({},P());delete p.pts;setProfile(p);ptsOpen=true;render();toast('عادت النقاط المقترحة');return}
  if(e.target.closest('[data-act="faithxp"]')){const p=Object.assign({},P(),{noFaithXP:!P().noFaithXP});setProfile(p);render();return}
  if(e.target.closest('[data-act="export"]')){exportData();return}
  if(e.target.closest('[data-act="profBack"]')){tab=prevTab&&prevTab!=='profile'?prevTab:'today';render();window.scrollTo(0,0);return}
  if(e.target.closest('[data-act="cancelEdit"]')){const fr=onb&&onb.from;S.profile=S._held;delete S._held;onb=null;tab=fr||'plan';render();return}
  if(e.target.closest('[data-act="editProfile"]')){if(sheetCtx)closeSheet();const p=P();onb=onbFrom(p);onb.from='profile';S.profile=null;S._held=p;render();window.scrollTo(0,0);return}
  if(e.target.closest('[data-act="editPlan"]')){if(sheetCtx)closeSheet();const p=P();onb=onbFrom(p);onb.from='plan';onb.step=2;S.profile=null;S._held=p;render();window.scrollTo(0,0);return}
  const ls=e.target.closest('[data-lang-set]');if(ls){setLang(ls.dataset.langSet);render();return}
  const sx=e.target.closest('[data-sfx-set]');if(sx){const v=sx.dataset.sfxSet;try{localStorage.setItem('gp-sfx',v)}catch(er){}render();if(v!=='off')sfx(v==='ach'?'cat':'tap');return}
  const ts=e.target.closest('[data-theme-set]');if(ts){const v=ts.dataset.themeSet;try{localStorage.setItem('gp-theme',v)}catch(er){}applyTheme(v);render();return}
  if(e.target.closest('[data-act="remSheet"]')){remSheet();return}
  if(e.target.closest('[data-act="tour"]')){tab='today';cat=-1;cur=TODAY;render();window.scrollTo(0,0);startIntro(true);return}
  if(e.target.closest('[data-act="goNext"]')){tab='progress';render();setTimeout(()=>{const b=$('#newCycle');if(b)b.scrollIntoView({block:'center'})},60);return}
  if(e.target.closest('[data-act="streakInfo"]')){streakSheet();return}
  if(e.target.closest('[data-act="levelInfo"]')){levelSheet();return}
  if(e.target.closest('[data-act="remToggle"]')){remOpen=!remOpen;render();return}
  if(e.target.closest('[data-act="toLanding"]')){onb=null;render();return}
  if(e.target.closest('[data-act="resetDayAsk"]')){const v=($('#rstDate')||{}).value;if(!v||v>TODAY){toast('اختر يومًا صحيحًا');return}resetDay=v;resetAsk='day';render();return}
  if(e.target.closest('[data-act="resetAllAsk"]')){resetAsk='all';render();return}
  if(e.target.closest('[data-act="resetNo"]')){resetAsk=null;render();return}
  if(e.target.closest('[data-act="resetDayYes"]')){resetDayData(resetDay||cur);return}
  if(e.target.closest('[data-act="resetAllYes"]')){resetAllData();return}
  if(e.target.closest('[data-act="wipeAsk"]')){wipeAsk=true;render();return}
  if(e.target.closest('[data-act="wipeNo"]')){wipeAsk=false;render();return}
  if(e.target.closest('[data-act="wipeYes"]')){wipeAll();return}
  if(e.target.closest('#wkPrev')){savePri();wkCur=addDays(wkCur,-7);render();return}
  if(e.target.closest('#wkNext')){savePri();wkCur=addDays(wkCur,7);render();return}
  const pp=e.target.closest('[data-prop]');if(pp){propSel[pp.dataset.prop]=!propSel[pp.dataset.prop];render();return}
  if(e.target.closest('#newCycle')){const c0=cycle(),nx=addDays(c0.end,1),st=diff(nx,TODAY)<=7?nx:TODAY;let bank=0;for(let t=0;t<8;t++)if(catMonth(t))bank+=pts('bMonth');if(ON(HB.m1)&&saveMet())bank+=pts('m1');const p=Object.assign({},P(),{start:st,first:P().first||P().start,bankXp:(P().bankXp||0)+bank,month:(P().month||1)+1});p.targets=Object.assign({},p.targets||{});proposals().forEach(x=>{if(!x.keep&&propSel&&propSel[x.h.id])p.targets[x.h.id]=x.to});propSel=null;setProfile(p);cur=TODAY;tab='today';render();window.scrollTo(0,0)}
});
$('#view').addEventListener('input',e=>{const t=e.target;if(!onb)return;
  if(t.id==='obNick')onb.nick=t.value.trim();
  if(t.dataset.obt){const v=t.value===''?null:+t.value;if(v==null)delete onb.targets[t.dataset.obt];else onb.targets[t.dataset.obt]=v}
  if(t.dataset.obp){onb.pts=onb.pts||{};const v=t.value;if(v==='')delete onb.pts[t.dataset.obp];else onb.pts[t.dataset.obp]=Math.max(0,Math.min(99999,Math.round(+v)))}
  if(t.dataset.obpages){const v=+t.value;onb.cfg.book=Object.assign({},onb.cfg.book||{});if(v>0)onb.cfg.book.pages=v;else delete onb.cfg.book.pages}
  if(t.dataset.obc){const v=t.value.trim();if(v)onb.cfg[t.dataset.obc]=Object.assign({},onb.cfg[t.dataset.obc]||{},{name:v});else delete onb.cfg[t.dataset.obc]}});
$('#view').addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.pts){const id=e.target.dataset.pts,v=e.target.value;const p=Object.assign({},P());p.pts=Object.assign({},p.pts||{});if(v===''||+v===ptsDef(id))delete p.pts[id];else p.pts[id]=Math.max(0,Math.min(99999,Math.round(+v)));setProfile(p);ptsOpen=true;render();toast('حُفظت النقاط');return}if((e.target.id==='impFile'||e.target.id==='impLand')&&e.target.files[0]){importData(e.target.files[0]);e.target.value='';return}if(e.target.matches('[data-prin]'))savePri()});
$('#prevDay').addEventListener('click',()=>{cur=addDays(cur,-1);render()});
$('#nextDay').addEventListener('click',()=>{if(cur<TODAY){cur=addDays(cur,1);render()}});
document.querySelectorAll('nav.tabs button').forEach(b=>b.addEventListener('click',()=>{if(tab==='week')savePri();if(b.dataset.tab==='today'&&tab==='today')cat=-1;tab=b.dataset.tab;render();window.scrollTo(0,0)}));
// editing profile keeps previous data: restore held profile reference for start/targets/cfg
const _setProfile=setProfile;setProfile=function(p){if(S._held){const h=S._held;['start','month','extras','noFaithXP','pause','pauses','pts','mcat','dayTh','tourDone','introSeen','city','firstLog','saveAsk','opens','bestStreak','ms','seenOpen','ayah','lvMax','first','bankXp','tHist','tasks','custom','uz','hjAdj','ram','suh','tzOk'].forEach(k=>{if(h[k]!==undefined&&p[k]===undefined)p[k]=h[k]});p.start=h.start||p.start;delete S._held;_setProfile(p,h);return}_setProfile(p)};
