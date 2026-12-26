// views/render.js: render() chooses the screen for the current tab and draws it; also the streak sheet
// and the first-run intro tour.
// ---------- render ----------
function streakSheet(){const st=totalStreak(),c=cycle(),past=c.days.filter(d=>d<=TODAY),full=past.filter(dayDone).length;
  let best=0,run=0;past.forEach(d=>{if(dayDone(d)){run++;best=Math.max(best,run)}else if(!isPaused(d))run=0});
  openSheet('<h3>'+FLAME.replace('<svg','<svg class="ttl"')+' السلسلة</h3><div class="istats"><div><b class="num">'+st+'</b><span>أيام متتالية الآن</span></div><div><b class="num">'+bestStreak()+'</b><span>أفضل سلسلة لك</span></div><div><b class="num">'+full+'</b><span>أيام مكتملة من '+past.length+'</span></div></div>'+
   '<div class="why">تزيد السلسلة يومًا كلما بلغت '+dayTh()+'% من بنود يومك الأساسية مع الصلوات الخمس. ويُعفى يوم واحد فائت كل أسبوع تلقائيًا.'+(st===0&&bestStreak()>0?' أفضل سلسلة لك محفوظة في سجلك، وتبدأ سلسلة جديدة مع أول يوم مكتمل.':'')+'</div>'+
   '<div class="row"><button class="btn ghost" data-s="goProfile">تغيير نسبة اليوم المكتمل</button><button class="btn" style="flex:1" data-s="closeInfo">تم</button></div>',{type:'info'})}
function levelSheet(){const dd0=doneDays(),lv=lvNow(),nx=LV_D[lv+1],pct=lvPct(dd0,lv),xp=xpTotal();
  let h='<h3>'+icon('star')+' المستوى '+(lv+1)+': '+LV_NAME[lv]+'</h3><div class="lvbig"><div class="row spread"><b class="num">الأيام المكتملة: '+fmtN(dd0)+'</b><span class="small muted num">'+(nx?L('باقٍ '+un(Math.max(1,nx-dd0),'يوم')+' للمستوى '+(lv+2),un(Math.max(1,nx-dd0),'يوم')+' to level '+(lv+2)):'أعلى مستوى')+'</span></div><div class="meter xp"><i style="width:'+pct+'%"></i></div></div>';
  h+='<div class="lvlist">'+LV_NAME.map((n,i)=>'<div class="lvr'+(i===lv?' cur':i<lv?' past':'')+'"><span class="num">'+(i+1)+'</span><span>'+n+'</span><span class="num muted">'+un(LV_D[i],'يوم')+'</span></div>').join('')+'</div>';
  h+='<div class="why">يرتفع مستواك بعدد أيامك المكتملة، ولا ينزل أبدًا. ونقاطك ('+un(xp,'نقطة')+') تجمعها من كل بند حسب ما أنجزت منه. وزهرتك تنمو مع مستواك: قلب ذهبي عند المستوى 3، وندى ذهبي عند 5، ومدار ذهبي عند 7.</div>';
  h+='<div class="row"><button class="btn ghost" data-s="goPoints">تعديل النقاط</button><button class="btn" style="flex:1" data-s="closeInfo">تم</button></div>';
  openSheet(h,{type:'info'})}
// ---------- first-run tour: four intro slides, then five pointers on the real screen ----------
let tourOn=false,introI=0,coachI=0,coachSteps=[],introPre=false;
function maybeTour(){if(tourOn||!inApp()||tab!=='today'||cat>=0||!P()||P().tourDone)return;tourOn=true;setTimeout(()=>{if(!P()||!inApp()){tourOn=false;return}if(P().introSeen)endTour();else startIntro(false)},450)}
// ===== first-run tour: short animated scenes with a finger demo of tapping and long-pressing =====
let vT=[],vAdv=0,vPlay=true;
const vRM=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
function vStop(){vT.forEach(clearTimeout);vT=[];clearTimeout(vAdv)}
const vS=name=>{if(!vRM()&&$('#intro'))sfx(name)};
const vFinger='<i class="vf" aria-hidden="true"></i>';
// move the finger onto an element of the stage (dx, dy: where on the element, 0 to 1)
function vAt(s,sel,dx,dy){const f=s.querySelector('.vf'),t=s.querySelector(sel);if(!f||!t)return;const a=s.getBoundingClientRect(),b=t.getBoundingClientRect();
  f.style.left=(b.left-a.left+b.width*(dx==null?.5:dx))+'px';f.style.top=(b.top-a.top+b.height*(dy==null?.5:dy))+'px';f.classList.add('on')}
function vTap(s){const f=s.querySelector('.vf');if(!f)return;f.classList.remove('tp');void f.offsetWidth;f.classList.add('tp')}
function vHold(s,on){const f=s.querySelector('.vf');if(f)f.classList.toggle('hold',on)}
function vOff(s){const f=s.querySelector('.vf');if(f)f.classList.remove('on','hold','tp')}
function vFly(s,sel,txt){const t=s.querySelector(sel);if(!t)return;const a=s.getBoundingClientRect(),b=t.getBoundingClientRect(),e=document.createElement('span');
  e.className='vfly';const mm=/^([+-]\d+)(.*)$/.exec(txt);if(mm){const bd=document.createElement('bdi');bd.dir='ltr';bd.textContent=mm[1];e.appendChild(bd);e.appendChild(document.createTextNode(mm[2]))}else e.textContent=txt;e.style.left=(b.left-a.left+b.width/2)+'px';e.style.top=(b.top-a.top-6)+'px';s.appendChild(e);if(LANG==='en')trNode(e);setTimeout(()=>e.remove(),1300)}
function vHover(s,sel){s.querySelectorAll('.vmenu .pc').forEach(p=>p.classList.toggle('hover',p.matches(sel)))}
function introSlides(){const th=dayTh(),wt=(()=>{try{return Math.max(4,Math.round(tgt(HB.s3))||8)}catch(e){return 8}})(),w0=Math.max(0,wt-5);return[
  {art:'<div class="vd vtap vlp vq"><div class="vmenu">'+[['note','ملاحظة'],['dec','إنقاص 1'],['full','إكمال الهدف']].map(([k,t])=>'<span class="pc" data-o="'+k+'"><span>'+t+'</span></span>').join('')+'</div><span class="qbig water vqt">'+glass(w0/wt)+'<span class="qtx"><span class="qv num"><span class="vn">'+w0+'</span><small>/'+wt+'</small></span><span class="ql">كوب</span></span><span class="qp"><bdi dir="ltr">+1</bdi><small>كوب</small></span></span>'+vFinger+'</div>',t:'اضغط، أو اضغط مطولًا',b:'اضغط لتسجّل خطوة. واضغط مطولًا لتكمل الهدف، أو تُنقص، أو تضيف ملاحظة.',
   run:(s,at)=>{const c=()=>s.querySelector('.vqt'),m=()=>s.querySelector('.vmenu'),setW=n=>{s.querySelector('.vn').textContent=n;const g=s.querySelector('.vqt .qico');if(g)g.outerHTML=glass(n/wt)};
     at(500,()=>vAt(s,'.vqt .qp'));[1300,2100,2900].forEach((ms,k)=>at(ms,()=>{vTap(s);vS('tap');setW(w0+1+k);vFly(s,'.vqt .qp','+1 كوب')}));
     at(3700,()=>vAt(s,'.vqt .qtx',.5));
     at(4300,()=>{vHold(s,true);c().classList.add('press')});
     at(4950,()=>{m().classList.add('open');vS('tick')});
     at(5400,()=>{vHold(s,false);c().classList.remove('press')});
     at(5900,()=>vAt(s,'[data-o="full"]'));
     at(6500,()=>{vTap(s);vHover(s,'[data-o="full"]')});
     at(6900,()=>{m().classList.remove('open');c().classList.add('full');setW(wt);vS('bonus');vFly(s,'.vqt .qtx','+'+(wt-w0-3)+' أكواب')});
     at(7600,()=>vOff(s))}},
  {art:'<div class="vd vplan"><div class="vpl"><div class="vpr1"><span class="vic" style="--tc:var(--c1)">'+icon('drop')+'</span><span class="vtx"><b>أكواب الماء</b><small>الهدف اليومي</small></span><span class="vst"><span class="vb vm">−</span><b class="num vtg">'+wt+'</b><span class="vb">+</span></span></div><div class="vtr">'+[0,1,2,3,4,5,6,7].map(i=>'<span class="vtc on" data-i="'+i+'" style="--tc:var(--c'+i+')">'+trackIcon(i,true)+'<small>'+SHORT[i]+'</small></span>').join('')+'</div><div class="vadd">'+'<span class="vb">+</span><span>أضف بندك الخاص</span></div></div>'+vFinger+'</div>',t:'خطتك على مقاسك',b:'من «الخطة» في ملفك عدّل أي هدف، أو أوقف بندًا أو مسارًا كاملًا، أو أضف بندك. وفي آخر كل شهر نقترح تعديلات حسب أدائك.',
   run:(s,at)=>{at(500,()=>vAt(s,'.vm'));at(1200,()=>{vTap(s);vS('tap');s.querySelector('.vtg').textContent=wt-1});
     at(1900,()=>vAt(s,'.vtc[data-i="6"]'));at(2600,()=>{vTap(s);vS('tick');const t=s.querySelector('.vtc[data-i="6"]');t.classList.remove('on');t.innerHTML=trackIcon(6,false)+'<small>'+SHORT[6]+'</small>'});
     at(3300,()=>vAt(s,'.vadd'));at(3900,()=>{vTap(s);s.querySelector('.vadd').classList.add('hit')});at(4600,()=>vOff(s))}},
  {art:'<div class="vd vday"><div class="vring"><svg viewBox="0 0 150 150" aria-hidden="true"><circle class="bg" cx="75" cy="75" r="66"/><circle class="fg" cx="75" cy="75" r="66" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></svg><span class="vrin"><span class="vck">'+icon('check')+'</span><b class="num vpc">0%</b></span></div><div class="vdots">'+PRAY_COL.map(c=>'<i style="--pc:'+c+'"></i>').join('')+'</div></div>',t:'لا تحتاج إلى الكمال',b:'أنجز '+th+'% من بنودك الأساسية مع الصلوات الخمس، ويكتمل يومك.',
   run:(s,at)=>{at(300,()=>{s.querySelector('.fg').style.strokeDashoffset=100-th});
     for(let k=1;k<=20;k++)at(300+k*125,()=>{s.querySelector('.vpc').textContent=Math.round(th*k/20)+'%'});
     s.querySelectorAll('.vdots i').forEach((d,i)=>at(500+i*420,()=>d.classList.add('on')));
     at(3000,()=>{s.classList.add('done');vS('day')})}}]}
const vPlayBtn=()=>'';function vSetPlayUI(el){const b=el.querySelector('.iplay');if(!b)return;b.outerHTML=vPlayBtn();if(LANG==='en')trNode(el.querySelector('.ibar'))}
function startIntro(replay,pre){tourOn=!pre;introPre=!!pre;introI=0;vPlay=false;closeSheet();let el=$('#intro');if(!el){el=document.createElement('div');el.id='intro';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');document.body.appendChild(el);
    let x0=null;el.addEventListener('pointerdown',e=>{x0=e.clientX});el.addEventListener('pointerup',e=>{if(x0==null)return;const dx=e.clientX-x0;x0=null;if(Math.abs(dx)<50)return;const n=introSlides().length,fwd=(LANG==='en')?dx<0:dx>0;if(fwd&&introI<n-1){introI++;sfx('page');drawIntro()}else if(!fwd&&introI>0){introI--;sfx('page');drawIntro()}});
    el.addEventListener('click',e=>{const b=e.target.closest('[data-tour]');if(!b)return;const a=b.dataset.tour,n=introSlides().length;
      if(a==='pause'){if(vPlay){vPlay=false;clearTimeout(vAdv);const bx=el.querySelector('.ibox');if(bx)bx.classList.add('paused');vSetPlayUI(el)}else{vPlay=true;drawIntro()}return}
      if(a!=='skip')sfx('page');
      if(introPre&&(a==='skip'||(a==='next'&&introI>=n-1))){vStop();el.remove();introPre=false;if(onb)onb.introSeen=true;return}
      if(a==='skip')endTour();else if(a==='prev'){if(introI>0){introI--;drawIntro()}}else if(a==='next'){if(introI<n-1){introI++;drawIntro()}else{vStop();endTour()}}else if(a.startsWith('dot')){introI=+a.slice(3);drawIntro()}})}
  drawIntro()}
function drawIntro(){const el=$('#intro');if(!el)return;vStop();const all=introSlides(),n=all.length,sl=all[introI],dur=sl.dur||6000,rm=vRM();if(introI===n-1&&P()&&!P().introSeen)setProfile(Object.assign({},P(),{introSeen:true}));
  el.innerHTML='<div class="ibox'+(vPlay?'':' still')+'" style="--dur:'+dur+'ms"><div class="ibar">'+vPlayBtn()+'<div class="isegs">'+all.map((x,i)=>'<button class="iseg'+(i<introI?' done':i===introI?' on':'')+'" data-tour="dot'+i+'" aria-label="'+(i+1)+' / '+n+'"><i></i></button>').join('')+'</div><button class="iskip" data-tour="skip">تخطي</button></div>'+
   '<div class="iart-w">'+sl.art+'</div><h2>'+sl.t+'</h2><p>'+sl.b+'</p>'+
   (sl.q?'<figure class="iverse"><blockquote dir="rtl" lang="ar">﴿'+sl.q+'﴾</blockquote><figcaption><span class="vref">'+sl.r+'</span>'+(LANG==='en'?'<span class="vtr" lang="en" dir="ltr">'+sl.e+'</span>':'')+'</figcaption></figure>':'')+
   '<div class="row inav">'+(introI>0?'<button class="btn ghost" data-tour="prev">السابق</button>':'')+'<button class="btn" style="flex:1" data-tour="next">'+(introI<n-1?'التالي':introPre?'ابدأ إعداد ملفك':'ابدأ يومك')+'</button></div></div>';
  if(LANG==='en')trNode(el);
  const st=el.querySelector('.vd');
  if(sl.run&&st){const at=(ms,fn)=>{vT.push(setTimeout(()=>{if(st.isConnected)try{fn()}catch(er){}},rm?0:ms))};sl.run(st,at)}
  if(vPlay&&!rm)vAdv=setTimeout(()=>{if(!el.isConnected)return;if(introI<n-1){introI++;drawIntro()}else{vPlay=false;const bx=el.querySelector('.ibox');if(bx)bx.classList.add('still');vSetPlayUI(el)}},dur)}
function drawCoach(){const c=$('#coach');if(!c)return;const [q,t]=coachSteps[coachI];const el=document.querySelector(q);if(!el)return;
  const r0=el.getBoundingClientRect();if((r0.top<60||r0.bottom>innerHeight-90)&&el.scrollIntoView){el.scrollIntoView({block:'center'});}
  setTimeout(()=>{const r=el.getBoundingClientRect(),p=6,h=c.querySelector('.chole'),b=c.querySelector('.cbub');
    h.style.cssText='top:'+(r.top-p)+'px;left:'+(r.left-p)+'px;width:'+(r.width+2*p)+'px;height:'+(r.height+2*p)+'px';
    const last=coachI===coachSteps.length-1;b.innerHTML='<div class="row spread"><span class="small muted num">'+(coachI+1)+'/'+coachSteps.length+'</span><button class="cskip" data-tour="skip">تخطي</button></div><p>'+t+'</p><div class="row"><button class="btn ghost" data-tour="prev">السابق</button><button class="btn" style="flex:1" data-tour="next">'+(last?'فهمت':'التالي')+'</button></div>';
    if(LANG==='en')trNode(b);
    const bh=b.offsetHeight,below=r.bottom+p+12;b.style.top=(below+bh<innerHeight-8?below:Math.max(8,r.top-p-12-bh))+'px'},60)}
function endTour(){vStop();const i=$('#intro');if(i)i.remove();const c=$('#coach');if(c)c.remove();removeEventListener('resize',drawCoach);tourOn=true;
  if(P()&&!P().tourDone){setProfile(Object.assign({},P(),{tourDone:true}))}window.scrollTo(0,0);render()}
function remSheet(){
  openSheet('<h3>تذكيرات الآن</h3>'+(lastRem.length?'':'<p class="muted">'+(P()&&(P().first||P().start)===TODAY?'تبدأ التذكيرات من الغد. ستظهر هنا الصلاة إذا دخل وقتها ولم تسجّلها، وموعد المراجعة الأسبوعية.':'لا توجد تذكيرات حاليًا. ستظهر هنا الصلاة إذا دخل وقتها ولم تسجّلها، وموعد المراجعة الأسبوعية.')+'</p>')+'<div class="rlist">'+lastRem.map(x=>'<button class="ritem" '+(x.review?'data-r="review"':x.goto?'data-r="goto:'+x.goto+'"':'data-r="cat:'+x.cat+'"')+'><span class="rdot" style="background:'+(x.cat!=null?tc(x.cat):'var(--gold)')+'"></span><span>'+esc(x.t)+'</span></button>').join('')+'</div>',{type:'rem'});
}
// shrink the hub in steps until the eight tracks fit above the tab bar on this device
function fitHub(){
  const v=$('#view');const L=['fit1','fit2','fit3','fit4','fit5','fit6'];v.classList.remove(...L);document.body.classList.toggle('hubfit4',inApp()&&tab==='today');
  if(!(inApp()&&tab==='today'&&cat<0))return;
  const g=v.querySelector('.quick')||v.querySelector('.grid.g4'),nav=$('#tabs');if(!g||!nav)return;
  const limit=()=>nav.getBoundingClientRect().top-6,bottom=()=>g.getBoundingClientRect().bottom+window.scrollY;
  for(let i=0;i<L.length&&bottom()>limit();i++){v.classList.add(L[i]);if(i===1)document.body.classList.add('hubfit4')}
}
addEventListener('resize',()=>{clearTimeout(fitHub.t);fitHub.t=setTimeout(fitHub,120)});
// 1.5.0: as the day list scrolls up, the flower shrinks and fades a little; once it has left the screen, a small
// ring and the day's percent take the place of the date inside the header, so nothing covers the page; a tap goes back up.
// Only a transform changes, never the layout, so the page never jumps while scrolling.
function mhUpd(){
  const b=$('#miniHub'),s=document.querySelector('#view .star.lotus');
  if(!b)return;
  if(!s||!(inApp()&&tab==='today'&&cat<0)){b.hidden=true;return}
  const h=$('header.top').getBoundingClientRect().bottom,r=s.getBoundingClientRect();
  if(!r.height){b.hidden=true;return}
  const gone=r.height?Math.min(1,Math.max(0,(h-r.top)/r.height)):0;
  if(!vRM()){s.style.transformOrigin='50% 100%';s.style.transform=gone?'scale('+(1-.25*gone).toFixed(3)+')':'';s.style.opacity=gone?(1-.55*gone).toFixed(3):''}
  const show=r.bottom<h+20;
  if(show){const c=s.querySelector('.core .ring'),n=s.querySelector('.core .num'),m=s.querySelector('.core .cmsg');
    const d=fmt(cur,{day:'numeric',month:'long'}),sig=(n?n.textContent:'')+'|'+d+'|'+(c?c.innerHTML.length:0);
    if(b.dataset.sig!==sig){b.dataset.sig=sig;b.innerHTML=(c?'<span class="mh-r">'+c.querySelector('svg').outerHTML+'</span>':'')+'<span class="mh-t"><b class="num">'+(n?n.textContent:'')+'</b><span class="mh-m">'+esc(d)+'</span></span>'}}
  if(b.hidden===show)b.hidden=!show;
}
addEventListener('scroll',()=>{if(mhUpd.f)return;mhUpd.f=requestAnimationFrame(()=>{mhUpd.f=0;mhUpd()})},{passive:true});
$('#miniHub').addEventListener('click',()=>{try{window.scrollTo({top:0,behavior:vRM()?'auto':'smooth'})}catch(e){window.scrollTo(0,0)}});

try{document.fonts&&document.fonts.ready.then(()=>fitHub())}catch(e){}
function render(){
  if(S.profile&&S.profile.reg){const q=Object.assign({},S.profile);delete q.reg;setProfile(q)}
  syncCustom();applyVariant(P()?P().age:(onb&&onb.age));
  if(inApp()){syncLv();funSync()}
  if(LANG==='en')uTxSync();
  header();
  if(!inApp()){$('#view').innerHTML=onb?viewOnboard():viewLanding();return}
  $('#view').innerHTML=tab==='today'?viewToday():tab==='week'?viewWeek():tab==='todo'?viewTodo():tab==='tasks'?viewTasks():tab==='progress'?viewProgress():tab==='profile'?viewProfile():viewPlan();
  document.querySelectorAll('nav.tabs button').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.tab===tab)));
  updBell();fitHub();mhUpd();maybeTour();maybePrompt();
}
