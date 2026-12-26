// views/today.js: the home screen: the lotus flower, the eight track tiles, a track's item list and prayer boxes.
// ---------- today ----------
function otag(h,k){if(h.rm)return h.id==='rt'?'<span class="otag">'+L('سنة','Sunnah')+'</span>':'';return isOpt(h,k)?'<span class="otag">اختياري</span>':''}
function nTag(k,h){const n=N(k,h.id);return n?'<span class="nt">«'+esc(nTxt(n))+'»</span> ':''}
function budgetRow(h){const b=tgt(h),sp=spentAmt(),pc=budgetPace(),pct=Math.min(100,Math.round(sp/Math.max(1,b)*100));
  const st=sp>b?'تجاوزت الميزانية بـ '+money(sp-b):!hasSpend()?'سجّل إجمالي ما صرفته متى شئت':sp>pc?'أعلى من المتوقع حتى اليوم ('+money(Math.round(pc))+')':'ضمن المتوقع حتى اليوم ('+money(Math.round(pc))+')';
  return '<button class="item svrow'+(budgetOk()?' on':'')+(sp>b?' over':'')+'" data-h="'+h.id+'"><span class="t"><span class="lbl">'+esc(h.t)+'</span><span class="sub">صرفت <b class="num">'+money(sp)+'</b> من <span class="num">'+money(b)+'</span> · '+un(pts(h.id),'نقطة')+' في نهاية الشهر</span><span class="meter sv"><i style="width:'+pct+'%"></i></span><span class="sub small">'+st+'</span></span><span class="val num">'+pct+'%</span></button>'}
function rowFor(h,k,noTag){
  if(h.k==='sv')return budgetRow(h);
  if(h.k==='multi'){const v=V(k,h.id)||[];const c=prayed(k);return '<div class="item'+(done(h,k)?' on':'')+'" style="flex-direction:column;align-items:stretch;gap:8px"><span class="t"><span class="lbl">'+esc(h.t)+'</span><span class="sub num">'+c+' من '+h.parts.length+' · '+un(pts('f1'),'نقطة')+' لكل صلاة</span></span>'+skyCard(k)+'</div>'}
  const v=V(k,h.id),p=pts(h.id);let on=done(h,k),sub='',right='',btn='',fill=0;
  if(h.k==='num'){
    const t=tgt(h),pg=prog(h,k),nv=v!=null&&v!==''?+v:0;
    if(h.dir==='max'){sub='الحد الأعلى '+un(t,h.unit)+(v!=null&&v!==''?' · <b class="num">'+fmtN(nv)+'</b>':'');fill=v!=null&&v!==''?Math.min(1,nv/Math.max(1,t)):0;if(nv>t)sub+=' · <b class="warnc">تجاوزت الحد</b>'}
    else{sub='<b class="num">'+fmtN(nv)+'</b> من '+un(t,h.unit);fill=Math.min(1,pg)}
    btn='<button class="plus'+(h.inc>999?' lg':'')+'" data-inc="'+h.id+'" aria-label="زيادة '+esc(h.t)+' '+h.inc+'"><bdi dir="ltr">+'+fmtN(h.inc)+'</bdi>'+(h.unit?'<small class="pu">'+esc(h.unit)+'</small>':'')+'</button>';
  } else if(h.k==='bool'){
    sub=h.subFn?h.subFn(P()):'';fill=v?1:0;
    btn='<button class="plus tick'+(v?' used':'')+'" data-qd="'+h.id+'"'+(v?' aria-disabled="true"':'')+' aria-label="تسجيل '+esc(h.t)+'">'+CHECK+'</button>';
  } else {
    const keys=h.k==='wk'?weekDays(k):cycle().days,c=cnt(h,keys),t=Math.max(1,per(h));on=c>=t;fill=Math.min(1,c/t);
    sub=(h.k==='wk'?'هذا الأسبوع ':'هذا الشهر ')+'<span class="num">'+c+' من '+t+'</span>';
    btn='<button class="plus'+(v?' used':'')+'" data-qd="'+h.id+'"'+(v?' aria-disabled="true"':'')+' aria-label="تسجيل '+esc(h.t)+'">'+(v?CHECK:'<bdi dir="ltr">+1</bdi><small class="pu">'+L('مرة','time')+'</small>')+'</button>';
  }
  right=tmBtn(h,k);
  return '<div class="item split'+(on?' on':'')+(isOpt(h,k)?' opt':'')+'" data-k="'+h.id+'" style="--p:'+Math.round(fill*100)+'%"><button class="itx" data-h="'+h.id+'"><span class="t"><span class="lbl">'+esc(h.t)+(noTag?'':otag(h,k))+'</span>'+(nTag(k,h)||sub?'<span class="sub">'+nTag(k,h)+sub+'</span>':'')+'</span></button>'+right+btn+'</div>';
}
function sumPages(){return Object.values(S.days).reduce((a,d)=>a+(d.v&&+d.v.g1||0),0)}
let cat=-1,remOpen=false,stripOpen=false,lastRem=[];
function themeSeg(){const th=themePref();return '<div class="field"><label>المظهر</label><div class="seg" role="radiogroup" aria-label="المظهر">'+[['auto','تلقائي'],['light','فاتح'],['dark','داكن']].map(([v,t])=>'<button role="radio" data-theme-set="'+v+'" aria-checked="'+(th===v)+'">'+(v==='auto'?'<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg>':icon(v==='light'?'sun':'moon'))+t+'</button>').join('')+'</div><span class="small muted">تلقائي يتبع إعداد جوالك.</span></div>'}
function themePref(){try{return localStorage.getItem('gp-theme')||'auto'}catch(e){return 'auto'}}
function applyTheme(v){const r=document.documentElement;if(v==='auto')r.removeAttribute('data-theme');else r.setAttribute('data-theme',v)}
// the lotus card is drawn with explicit colours for the theme in effect, and redrawn when it changes
function lpDark(){const t=document.documentElement.getAttribute('data-theme');if(t)return t==='dark';try{return matchMedia('(prefers-color-scheme: dark)').matches}catch(e){return false}}
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(themePref()==='auto'&&inApp())render()})}catch(e){}
const IC={
 check:'M5 12.5l4.5 4.5L19 7.5',
 user:'M12 4.4a3.6 3.6 0 1 0 0 7.2a3.6 3.6 0 1 0 0-7.2zM5 20c1-4 4-6 7-6s6 2 7 6',
 globe:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z',
 drop:'M12 2.7c3.3 4 6 7.3 6 10.8a6 6 0 0 1-12 0c0-3.5 2.7-6.8 6-10.8z',
 steps:'M4 16v-2.4C4 11.5 3 10.5 3 8c0-2.7 1.5-6 4.5-6C9.4 2 10 3.8 10 5.5c0 3.1-2 5.7-2 8.7V16a2 2 0 1 1-4 0zM20 20v-2.4c0-2.1 1-3.1 1-5.6 0-2.7-1.5-6-4.5-6C14.6 6 14 7.8 14 9.5c0 3.1 2 5.7 2 8.7V20a2 2 0 1 0 4 0zM16 17h4M4 13h4',
 bell:'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0',
 sun:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
 cal:'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
 medal:'M15.5 12.9 17 22l-5-3-5 3 1.5-9.1M12 14a6 6 0 1 0 0-12 6 6 0 0 0 0 12z',
 star:'M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z',
 cloudoff:'M2 2l20 20M5.8 5.8A7 7 0 0 0 9 19h8a5 5 0 0 0 2.6-.7M22 15a5 5 0 0 0-5-5h-1.3A7 7 0 0 0 10 5.1',
 chev:'M6 9l6 6 6-6',
 plane:'M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z',
 list:'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',
 sunrise:'M12 2v8M4.9 10.9l1.4 1.4M2 18h2M20 18h2M19.1 10.9l-1.4 1.4M22 22H2M8 6l4-4 4 4M16 18a4 4 0 0 0-8 0',
 moon:'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z'
};
const icon=(k,cls)=>'<svg class="i '+(cls||'')+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+IC[k]+'"/></svg>';
const SHORT=['الإيمان','الصحة','الأسرة','العمل','المال','النمو','العطاء','الراحة'];
const SN=i=>variant==='m'&&i===3?'الدراسة':variant==='m'&&i===4?'المصروف':SHORT[i];
function ring(pct,col,size,inner,stroke){const sw=stroke||6,r=(size-sw)/2,c=2*Math.PI*r,p=Math.max(0,Math.min(1,pct));
  return '<span class="ring" style="width:'+size+'px;height:'+size+'px"><svg viewBox="0 0 '+size+' '+size+'" aria-hidden="true"><circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke="var(--line)" stroke-width="'+sw+'"/><circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke="'+col+'" stroke-width="'+sw+'" stroke-linecap="round" stroke-opacity="'+(p>0?1:0)+'" stroke-dasharray="'+(c*p).toFixed(1)+' '+c.toFixed(1)+'" transform="rotate(-90 '+size/2+' '+size/2+')"/></svg><span class="ring-in">'+inner+'</span></span>'}
function trackIcon(i,on){return '<span class="tico'+(on?' on':'')+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+ICONS[i]+'"/></svg></span>'}
// the home hero: an eight-pointed star (khatam), one point per track; each point fills from the centre with that track's progress today
function lotusArt(){let d='',sm='',pt='';
  for(let i=0;i<8;i++){const c=LP[i],c2=LP[(i+1)%8],deg=-i*45;
    d+='<linearGradient id="la'+i+'" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="'+lpMix(c,LP_NAVY,.35)+'"/><stop offset=".55" stop-color="'+c+'"/><stop offset="1" stop-color="'+lpMix(c,'#FFFFFF',.35)+'"/></linearGradient>';
    sm+='<path class="la-s" style="--i:'+i+'" d="'+LP_SPET+'" transform="rotate('+(deg-22.5)+')" fill="'+lpMix(lpMix(c,c2,.5),'#FFFFFF',.45)+'"/>';
    pt+='<path class="la-p" style="--i:'+i+'" d="'+LP_PET+'" transform="rotate('+deg+')" fill="url(#la'+i+')"/>'}
  return '<svg class="khatam lstar lart" viewBox="-110 -110 220 220" aria-hidden="true"><defs>'+d+'</defs>'+sm+pt+'<circle class="la-disc" r="42"/><g transform="translate(-16 -16) scale(1.33)" fill="none" stroke="var(--accent)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 20h10M10 20c5.5-2.5.8-6.4 3-10M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8zM14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/></g></svg>'}
let starMsg='';
// ---------- the home hero: a lotus of eight petals on a night card ----------
// colours are fixed hex values (the card is dark in both themes), so nothing here depends on the page theme
const LP=['#14B8A6','#EF4565','#F5A524','#4F6BF0','#16B38A','#8B5CF6','#C64BD0','#5EA2F2'],LP_NAVY='#0B1030';
const lpHx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function lpMix(a,b,t){const A=lpHx(a),B=lpHx(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')}
const LP_ICON=[
 '<circle fill="$M" cx="12" cy="3.4" r="1.1"/><rect fill="$M" x="11.55" y="4.3" width=".9" height="2.3"/><path fill="$M" d="M6.2 12.6C6.2 9.3 8.8 6.9 12 6.4c3.2.5 5.8 2.9 5.8 6.2z"/><rect fill="$M" x="5.2" y="12.6" width="13.6" height="8.4" rx=".6"/><path fill="$D" d="M10.4 21v-3.2a1.6 1.6 0 0 1 3.2 0V21z"/><rect fill="$M" x="1.9" y="9.6" width="2.3" height="11.4" rx=".4"/><path fill="$M" d="M1.9 9.7l1.15-3.2 1.15 3.2z"/><rect fill="$M" x="19.8" y="9.6" width="2.3" height="11.4" rx=".4"/><path fill="$M" d="M19.8 9.7l1.15-3.2 1.15 3.2z"/><rect fill="$D" x="7.1" y="14.4" width="1.8" height="2.6" rx=".9"/><rect fill="$D" x="15.1" y="14.4" width="1.8" height="2.6" rx=".9"/>',
 '<path fill="$M" d="M12 20.8S3.6 15.6 3.6 9.6A4.5 4.5 0 0 1 12 7.3a4.5 4.5 0 0 1 8.4 2.3c0 6-8.4 11.2-8.4 11.2z"/><ellipse fill="#FFFFFF" fill-opacity=".5" cx="7.9" cy="9.7" rx="1.9" ry="1.2" transform="rotate(-35 7.9 9.7)"/>',
 '<path fill="$M" d="M12 3.2 2.6 11.1a.8.8 0 0 0 1 1.2L5 11.1V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8.9l1.4 1.2a.8.8 0 0 0 1-1.2z"/><path fill="$D" d="M9.8 21v-4.6a2.2 2.2 0 0 1 4.4 0V21z"/>',
 '<path fill="$M" d="M9 6.5V5a1.6 1.6 0 0 1 1.6-1.6h2.8A1.6 1.6 0 0 1 15 5v1.5h-1.7V5.1h-2.6v1.4z"/><rect fill="$M" x="2.8" y="6.5" width="18.4" height="13.6" rx="2.4"/><rect fill="$D" x="2.8" y="11.6" width="18.4" height="1.8"/><rect fill="$M" stroke="$D" stroke-width=".9" x="10.3" y="10.4" width="3.4" height="4.2" rx=".8"/>',
 '<path fill="$D" d="M5 16.6v2c0 1.3 3.1 2.4 7 2.4s7-1.1 7-2.4v-2z"/><ellipse fill="$M" cx="12" cy="16.6" rx="7" ry="2.4"/><path fill="$D" d="M5 12.4v2c0 1.3 3.1 2.4 7 2.4s7-1.1 7-2.4v-2z"/><ellipse fill="$M" cx="12" cy="12.4" rx="7" ry="2.4"/><path fill="$D" d="M5 8.2v2c0 1.3 3.1 2.4 7 2.4s7-1.1 7-2.4v-2z"/><ellipse fill="$M" cx="12" cy="8.2" rx="7" ry="2.4"/><ellipse fill="#FFFFFF" fill-opacity=".45" cx="10" cy="7.7" rx="2.6" ry=".7"/>',
 '<rect fill="$M" x="3" y="3" width="18" height="18" rx="3"/><rect fill="$D" x="6.3" y="13.5" width="2.6" height="4.6" rx=".5"/><rect fill="$D" x="10.7" y="10.6" width="2.6" height="7.5" rx=".5"/><rect fill="$D" x="15.1" y="7.6" width="2.6" height="10.5" rx=".5"/><path fill="none" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" d="M5.8 11.2 10 7.6l3 2.2 4.6-4.4M15 5.4h2.6V8"/>',
 '<rect fill="$M" x="3.6" y="11" width="16.8" height="10" rx="1.4"/><rect fill="$M" x="2.6" y="7.4" width="18.8" height="4.4" rx="1.1"/><rect fill="$D" x="10.9" y="7.4" width="2.2" height="13.6"/><path fill="$M" d="M12 7.4C10.8 4.2 6.4 3.4 6.4 5.6c0 1.6 3 1.8 5.6 1.8zm0 0c1.2-3.2 5.6-4 5.6-1.8 0 1.6-3 1.8-5.6 1.8z"/>',
 '<circle fill="$M" cx="12" cy="12" r="4.6"/><path fill="none" stroke="$M" stroke-width="1.9" stroke-linecap="round" d="M12 2.4v2.2M12 19.4v2.2M2.4 12h2.2M19.4 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M5.2 18.8l1.6-1.6M17.2 6.8l1.6-1.6"/>'];
// study track (under 18) gets a graduation cap instead of the briefcase
const LP_CAP='<path fill="$M" d="M12 4 1.5 9 12 14l8.5-4v5.2h1.7V9z"/><path fill="$D" d="M5.5 12.2V16c0 1.7 2.9 3.4 6.5 3.4s6.5-1.7 6.5-3.4v-3.8L12 15.3z"/>';
function lpIcon(ti,lit,dk){const c=LP[ti]||'#8899CC',M=dk?lpMix(c,'#FFFFFF',lit?.6:.38):lit?lpMix(c,'#FFFFFF',.72):lpMix(c,LP_NAVY,.08),D=dk||lit?lpMix(c,LP_NAVY,.3):lpMix(c,'#FFFFFF',.6);
  const g=(variant==='m'&&ti===3?LP_CAP:LP_ICON[ti]||LP_ICON[0]).replace(/\$M/g,M).replace(/\$D/g,D);
  return '<span class="tico'+(lit?' on':'')+'" style="--ic:'+c+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+g+'</svg></span>'}
// starfield and golden shooting stars behind the flower (computed once)
const LP_BGS={};function lpBg(dk){if(LP_BGS[dk])return LP_BGS[dk];LP_BGS[dk]=(()=>{let s='',seed=11;const DOT=dk?'#FFFFFF':'#7C88B0',GLD=dk?'#F6D27A':'#D4A23A',CM=dk?'#F6D27A':'#D9A53A',CH=dk?'#FFE3A0':'#E8B54A',CC=dk?'#FFF4D2':'#F2C14E';const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,f=v=>v.toFixed(1);
  for(let i=0;i<54;i++){const x=(rnd()*2-1)*118,y=(rnd()*2-1)*128;s+='<circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+(0.3+rnd()*0.75).toFixed(2)+'" fill="'+(rnd()<.3?GLD:DOT)+'" fill-opacity="'+(0.2+rnd()*0.6).toFixed(2)+'"/>'}
  [[-118,-64,124,1],[200,236,116,1.1],[96,128,120,.9]].forEach(([a0,a1,r,w],j)=>{const P=a=>[Math.cos((a-90)*Math.PI/180)*r,Math.sin((a-90)*Math.PI/180)*r],[x0,y0]=P(a0),[x1,y1]=P(a1);
    s+='<linearGradient id="lpcm'+j+'" gradientUnits="userSpaceOnUse" x1="'+f(x0)+'" y1="'+f(y0)+'" x2="'+f(x1)+'" y2="'+f(y1)+'"><stop offset="0" stop-color="'+CM+'" stop-opacity="0"/><stop offset="1" stop-color="'+CH+'" stop-opacity=".95"/></linearGradient>'+
      '<path d="M'+f(x0)+' '+f(y0)+'A'+r+' '+r+' 0 0 1 '+f(x1)+' '+f(y1)+'" fill="none" stroke="url(#lpcm'+j+')" stroke-width="'+w+'" stroke-linecap="round"/><circle cx="'+f(x1)+'" cy="'+f(y1)+'" r="3.2" fill="'+CH+'" fill-opacity=".25"/><circle cx="'+f(x1)+'" cy="'+f(y1)+'" r="1.4" fill="'+CC+'"/>'});
  return s})();return LP_BGS[dk]}
const LP_PET='M0 -108C2.6 -101 11.5 -94 16.7 -87C22.9 -80 24.6 -71 21.1 -63C16.7 -54 7.9 -48 0 -43C-7.9 -48 -16.7 -54 -21.1 -63C-24.6 -71 -22.9 -80 -16.7 -87C-11.5 -94 -2.6 -101 0 -108Z';
const LP_SPET='M0 -86C5 -79 17 -70 17 -60C17 -51 8 -45 0 -41C-8 -45 -17 -51 -17 -60C-17 -70 -5 -79 0 -86Z';
function starHub(pct,st){const dd=st==='ok',dk=lpDark(),W='#FFFFFF';
  const ids=TRK(),N=ids.length||1,dir=LANG!=='en'?-1:1,step=360/N,r0=43;
  let defs='<radialGradient id="lpHalo"><stop offset="0" stop-color="#3FE0D0" stop-opacity="'+(dk?.34:.22)+'"/><stop offset=".55" stop-color="#3B5BDB" stop-opacity="'+(dk?.12:.06)+'"/><stop offset="1" stop-color="#3B5BDB" stop-opacity="0"/></radialGradient>'+
    '<radialGradient id="lpDisc"><stop offset="0" stop-color="'+(dk?'#1B2A63':'#FFFFFF')+'"/><stop offset="1" stop-color="'+(dk?'#0B1233':'#EDF1FA')+'"/></radialGradient>'+
    '<linearGradient id="lpGC" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5EEAD4"/><stop offset="1" stop-color="#22C55E"/></linearGradient>'+
    '<linearGradient id="lpGG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FDE68A"/><stop offset="1" stop-color="#F59E0B"/></linearGradient>'+
    '<linearGradient id="lpGD" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#86EFAC"/><stop offset="1" stop-color="#14B8A6"/></linearGradient>'+
    '<filter id="lpBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4"/></filter>';
  let small='',glow='',petals='',tiles='';const P=[];
  ids.forEach((ti,k)=>{const pg=catProgress(ti,cur),lvl=catLevel(ti,cur);P[k]=lvl?1:pg.n?Math.min(1,pg.d/pg.n):0});
  ids.forEach((ti,k)=>{const deg=dir*k*step,L=catLevels(ti,cur),lvl=catLevel(ti,cur),p=P[k],full=lvl||p>=1,c=LP[ti]||'#8899CC';
    const rot=' transform="rotate('+deg.toFixed(1)+')"';
    // gradients run from the base (bbox y=1, near the centre) to the tip (y=0)
    defs+='<linearGradient id="lpb'+k+'" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="'+lpMix(c,LP_NAVY,.4)+'"/><stop offset=".55" stop-color="'+c+'"/><stop offset="1" stop-color="'+lpMix(c,'#FFFFFF',.32)+'"/></linearGradient>'+
      '<linearGradient id="lpd'+k+'" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="'+(dk?lpMix(c,LP_NAVY,.8):lpMix(c,W,.84))+'"/><stop offset="1" stop-color="'+(dk?lpMix(c,LP_NAVY,.48):lpMix(c,W,.64))+'"/></linearGradient>'+
      '<clipPath id="kc'+k+'"><circle r="'+(full?110:p>0?54+Math.max(.14,p)*54:r0).toFixed(1)+'"/></clipPath>';
    // the small inner petal between this track and the next blends both colours
    const k2=(k+1)%N,c2=LP[ids[k2]]||c,a=dir>0?c:c2,b=dir>0?c2:c,sp=(P[k]+P[k2])/2;
    defs+='<linearGradient id="lps'+k+'" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="'+(dk?lpMix(a,LP_NAVY,.3):lpMix(a,W,.5))+'"/><stop offset="1" stop-color="'+(dk?lpMix(b,LP_NAVY,.3):lpMix(b,W,.5))+'"/></linearGradient>';
    if(N>2)small+='<path class="lp-s" d="'+LP_SPET+'" transform="rotate('+(deg+dir*step/2).toFixed(1)+')" fill="url(#lps'+k+')" fill-opacity="'+(dk?0.5+0.45*sp:0.6+0.4*sp).toFixed(2)+'" stroke="'+(dk?lpMix(a,W,.35):lpMix(a,LP_NAVY,.1))+'" stroke-opacity="'+(dk?.35:.3)+'" stroke-width=".7"/>';
    glow+='<path d="'+LP_PET+'"'+rot+' fill="none" stroke="'+c+'" stroke-width="'+(full?4:3)+'" stroke-opacity="'+(dk?(full?.95:0.18+0.6*p):(full?.6:0.08+0.4*p)).toFixed(2)+'"/>';
    petals+='<path class="lp-b" d="'+LP_PET+'"'+rot+' fill="url(#lpd'+k+')"/>'+
      (p>0?'<path class="lp-f" d="'+LP_PET+'"'+rot+' fill="url(#lpb'+k+')" clip-path="url(#kc'+k+')"/>':'')+
      '<path class="lp-e" d="'+LP_PET+'"'+rot+' fill="none" stroke="'+(dk||full?lpMix(c,W,full?.6:.4):c)+'" stroke-width="'+(full?1.3:1)+'" stroke-opacity="'+(full?.95:dk?0.4+0.4*p:0.45+0.4*p).toFixed(2)+'"/>';
    const stk=catStreak(ti);
    const icOn=dk?p>0:full||p>=.45,labOn=dk||full||p>=.72;
    tiles+='<button class="tile'+(lvl?' done':'')+(labOn?' lab-on':'')+(cur===TODAY&&potd(cur)===ti?' potd':'')+'" data-cat="'+ti+'" style="--tc:'+c+';--a:'+deg+'deg;--k:'+k+'" aria-label="'+TRACKS[ti]+' '+Math.round(p*100)+'%">'+lpIcon(ti,icOn,dk)+'<span class="nm">'+SN(ti)+'</span>'+(stk>1?'<span class="tstreak">'+FLAME+stk+'</span>':'')+'<span class="lv3">'+lvIcons(L)+'</span></button>';
  });
  const core=ring(dd?1:pct,dd?'url(#lpGD)':st==='gold'?'url(#lpGG)':'url(#lpGC)',100,(dd?icon(pct>=1?'star':'check'):'')+'<b class="num">'+(pct>0?Math.max(1,Math.round(pct*100)):0)+'%</b><small class="cmsg" aria-hidden="true">'+starMsg+'</small>',8);
  return '<div class="grid g4 star lotus'+(dd?' lp-done':'')+'" style="--n:'+N+'"><svg class="khatam" viewBox="-108 -108 216 216" aria-hidden="true"><defs>'+defs+'</defs>'+
    '<circle r="108" fill="url(#lpHalo)"/><g class="lp-bg">'+lpBg(dk)+'</g><circle class="lp-orbit" r="103"/>'+small+
    '<g class="lp-glow" filter="url(#lpBlur)">'+glow+'</g>'+petals+
    lvExtra(dk)+'<circle class="lp-ring" r="46"/><circle class="lp-disc" r="44" fill="url(#lpDisc)"/></svg><div class="core" data-fun="harvest" role="button" tabindex="0" aria-label="حصاد اليوم">'+core+'</div>'+tiles+'</div>';
}
function lvIcons(L){return [['d','sun','اليوم'],['w','cal','الأسبوع'],['m','medal','الشهر']].map(([k,ic,t])=>L[k]===null?'':'<span class="lvi'+(L[k]?' on':'')+'" title="'+t+'" aria-label="'+t+(L[k]?' مكتمل':'')+'">'+icon(ic)+'</span>').join('')}
// fallback: approximate Doha prayer times per month (hours, local), used only if the calculation library is unavailable
const PRAY_M=[[4.97,11.72,14.82,17.18,18.68],[4.83,11.78,15.07,17.52,19.02],[4.45,11.73,15.17,17.75,19.25],[3.97,11.62,15.15,17.95,19.45],[3.58,11.57,15.08,18.17,19.67],[3.4,11.62,15.03,18.37,19.87],[3.55,11.68,15.13,18.4,19.9],[3.83,11.67,15.17,18.15,19.65],[4.07,11.53,15,17.72,19.22],[4.25,11.38,14.7,17.27,18.77],[4.5,11.37,14.48,16.93,18.43],[4.78,11.53,14.57,16.98,18.48]];
// cities, with each country's official calculation method; times are computed on the device for the chosen city
const CITIES=[['qa','الدوحة','Doha',25.2854,51.531],['qa','الخور','Al Khor',25.684,51.505],['qa','الوكرة','Al Wakrah',25.171,51.603],
 ['sa','الرياض','Riyadh',24.7136,46.6753],['sa','جدة','Jeddah',21.4858,39.1925],['sa','مكة المكرمة','Makkah',21.3891,39.8579],['sa','المدينة المنورة','Madinah',24.5247,39.5692],['sa','الدمام','Dammam',26.4207,50.0888],['sa','الطائف','Taif',21.2703,40.4158],['sa','الأحساء','Al-Ahsa',25.38,49.586],['sa','الجبيل','Jubail',27.0046,49.646],['sa','بريدة','Buraydah',26.326,43.975],['sa','حائل','Hail',27.5114,41.7208],['sa','تبوك','Tabuk',28.3838,36.555],['sa','ينبع','Yanbu',24.0895,38.0618],['sa','أبها','Abha',18.2164,42.5053],['sa','جازان','Jazan',16.8892,42.5511],['sa','نجران','Najran',17.5656,44.2289],
 ['ae','دبي','Dubai',25.2048,55.2708],['ae','أبوظبي','Abu Dhabi',24.4539,54.3773],['ae','الشارقة','Sharjah',25.3463,55.4209],['ae','العين','Al Ain',24.2075,55.7447],['ae','عجمان','Ajman',25.4052,55.5136],['ae','رأس الخيمة','Ras Al Khaimah',25.7895,55.9432],['ae','الفجيرة','Fujairah',25.1288,56.3265],
 ['kw','الكويت','Kuwait City',29.3759,47.9774],['bh','المنامة','Manama',26.2285,50.586],['om','مسقط','Muscat',23.588,58.3829],
 ['eg','القاهرة','Cairo',30.0444,31.2357],['eg','الإسكندرية','Alexandria',31.2001,29.9187],['eg','الجيزة','Giza',30.0131,31.2089],['eg','طنطا','Tanta',30.7865,31.0004],['eg','المنصورة','Mansoura',31.0409,31.3785],['eg','بورسعيد','Port Said',31.2653,32.3019],['eg','أسيوط','Assiut',27.1783,31.1859],['eg','الأقصر','Luxor',25.6872,32.6396],['eg','أسوان','Aswan',24.0889,32.8998],['jo','عمّان','Amman',31.9539,35.9106],['jo','إربد','Irbid',32.5556,35.85],['jo','الزرقاء','Zarqa',32.0728,36.088],['jo','العقبة','Aqaba',29.5321,35.0063],
 // outside the list: no prayer times are shown or used, because times for the wrong city are worse than none
 ['xx','مدينة أخرى (بلا مواقيت)','Another city (no prayer times)',0,0]];
const COUNTRY={qa:'قطر',sa:'السعودية',ae:'الإمارات',kw:'الكويت',bh:'البحرين',om:'عُمان',eg:'مصر',jo:'الأردن',xx:'خارج القائمة'};
const TZ_CITY={'Asia/Qatar':'الدوحة','Asia/Riyadh':'الرياض','Asia/Dubai':'دبي','Asia/Kuwait':'الكويت','Asia/Bahrain':'المنامة','Asia/Muscat':'مسقط','Africa/Cairo':'القاهرة','Asia/Amman':'عمّان'};
const OTHER=CITIES[CITIES.length-1][1];
function guessCity(){try{return TZ_CITY[Intl.DateTimeFormat().resolvedOptions().timeZone]||OTHER}catch(e){return OTHER}}
function cityRow(name){return CITIES.find(c=>c[1]===name)||CITIES[0]}
function cityNow(){const p=P();return (p&&p.city)||(onb&&onb.city)||(S._held&&S._held.city)||guessCity()}
// Umm al-Qura sets Isha 120 minutes after Maghrib in Ramadan instead of 90 (Saudi Arabia only; Qatar's official Ramadan times keep 90)
const isRamadan=d=>{const h=hijri(keyOf(d));return !!h&&h.m===9};
function prayMethod(cc,d){const A=window.adhan;if(!A||cc==='xx')return null;const M=A.CalculationMethod;const m=cc==='qa'?M.Qatar():cc==='sa'?M.UmmAlQura():cc==='ae'?M.Dubai():cc==='kw'?M.Kuwait():cc==='eg'?M.Egyptian():cc==='bh'?M.Other():M.MuslimWorldLeague();if(cc==='sa'&&d&&isRamadan(d))m.ishaInterval=120;if(cc==='om')m.adjustments={fajr:1,sunrise:0,dhuhr:5,asr:6,maghrib:6,isha:5};if(cc==='jo'){m.ishaAngle=18;m.adjustments={fajr:0,sunrise:0,dhuhr:0,asr:0,maghrib:6,isha:0}}
  // Bahrain (2 Dec 2026): Ministry of Justice and Islamic Affairs angles (Fajr 18.5°, Isha 18°) with small safety minutes; matches the
  // timetable published as the ministry's (tawkit.net, Muharraq) to the minute on 2 Dec and 29 Jun, Fajr at most 1 minute later.
  if(cc==='bh'){m.fajrAngle=18.5;m.ishaAngle=18;m.adjustments={fajr:3,sunrise:0,dhuhr:0,asr:1,maghrib:1,isha:0}}return m}
const CTZ={qa:'Asia/Qatar',sa:'Asia/Riyadh',ae:'Asia/Dubai',kw:'Asia/Kuwait',bh:'Asia/Bahrain',om:'Asia/Muscat',eg:'Africa/Cairo',jo:'Asia/Amman'};
function hIn(dt,tz){try{const p=new Intl.DateTimeFormat('en-GB',{timeZone:tz,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(dt);const g=t=>+p.find(x=>x.type===t).value;return (g('hour')%24)+g('minute')/60}catch(e){return dt.getHours()+dt.getMinutes()/60}}
// outside the listed cities CTZ has no entry, so the phone's own clock is used
const nowH=()=>hIn(new Date(),CTZ[cityRow(cityNow())[0]]);
const PRAY_C={};
function PRAY_H(day){const d=day?new Date(day+'T12:00:00'):new Date(),key=cityNow()+hjAdj()+'|'+d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate();if(PRAY_C[key])return PRAY_C[key];
  const c=cityRow(cityNow()),m=prayMethod(c[0],d),tz=CTZ[c[0]];let h=c[0]==='qa'?PRAY_M[d.getMonth()]:null;
  if(m){try{const t=new window.adhan.PrayerTimes(new window.adhan.Coordinates(c[3],c[4]),d,m);h=['fajr','dhuhr','asr','maghrib','isha'].map(k=>hIn(t[k],tz))}catch(e){}}
  if(!h)return null;
  return PRAY_C[key]=h}
function cityField(){const cur=(onb&&onb.city)||(S._held&&S._held.city)||guessCity();
  return '<div class="field"><label for="obCity">مدينتك <span class="small muted">(لمواقيت الصلاة)</span></label><select class="inp" id="obCity">'+cityOpts(cur)+'</select></div>'}
const PRAY_IC=[
 '<path d="M2 18h20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M6.5 18a5.5 5.5 0 0 1 11 0z" fill="currentColor"/><path d="M12 7.5v2M6.3 10l1.2 1.4M17.7 10l-1.2 1.4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M19 3.5l.5 1.2 1.2.5-1.2.5-.5 1.2-.5-1.2-1.2-.5 1.2-.5z" fill="currentColor"/>',
 '<circle cx="12" cy="12" r="4.5" fill="currentColor"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
 '<circle cx="9" cy="9" r="4" fill="currentColor"/><path d="M9 2.5v1.5M2.5 9H4M4.4 4.4l1.1 1.1M13.6 4.4l-1.1 1.1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M8 20h10a3.5 3.5 0 0 0 .4-7 5 5 0 0 0-9.6 1.2A3 3 0 0 0 8 20z" fill="currentColor" fill-opacity=".45"/>',
 '<path d="M2 17h20M5 21h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M6.5 17a5.5 5.5 0 0 1 11 0z" fill="currentColor"/><path d="M12 3v5M9.5 5.8 12 8.3l2.5-2.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
 '<path d="M14.5 3.5a8 8 0 1 0 6 12.5A7 7 0 0 1 14.5 3.5z" fill="currentColor"/><path d="M18.5 4l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6zM21 10l.4.9.9.4-.9.4-.4.9-.4-.9-.9-.4.9-.4z" fill="currentColor"/>'];
const PRAY_COL=['#7C6CF2','#E9A400','#EE7B1A','#E0485F','#3B5BDB'];
function glass(f){const h=Math.max(0,Math.min(1,f)),y=20.5-15.5*h;
  return '<svg class="qico" viewBox="0 0 24 24" aria-hidden="true"><defs><clipPath id="gl"><path d="M5.5 3h13l-1.6 17.2a1.6 1.6 0 0 1-1.6 1.3H8.7a1.6 1.6 0 0 1-1.6-1.3z"/></clipPath></defs><g clip-path="url(#gl)"><rect x="0" y="'+y.toFixed(1)+'" width="24" height="24" fill="currentColor" fill-opacity=".85"/><path d="M0 '+y.toFixed(1)+'q3 -1.6 6 0t6 0t6 0t6 0v2H0z" fill="currentColor"/></g><path d="M5.5 3h13l-1.6 17.2a1.6 1.6 0 0 1-1.6 1.3H8.7a1.6 1.6 0 0 1-1.6-1.3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>'}
const SHOE='<svg class="qico" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 15.6c0-1.4 1.1-2.6 2.5-2.6h.9l2.7-5.3a1 1 0 0 1 1.5-.3l1.8 1.4-.9 1.4 1.2.8.9-1.3 1.7 1.2c.6.4 1.3.7 2 .8l2.2.4A3 3 0 0 1 22 15v1.4a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1z" fill="currentColor"/><path d="M2.5 20h19" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
function quickWidget(){
  const w=V(cur,'s3')||0,wt=tgt(HB.s3),st=V(cur,'s2')||0;if(!ON(HB.s3)&&!ON(HB.s2)&&!ON(HB.f1))return '';
  const sp=Math.min(1,st/Math.max(1,tgt(HB.s2)));
  return '<div class="card quick">'+(!ON(HB.f1)?'':excused(cur)?uzCard(cur,true):skyCard(cur))+
   '<div class="qrow">'+(ON(HB.s3)?'<button class="qbig water'+(w>=wt?' full':'')+'" data-inc="s3" aria-label="أضف كوب ماء">'+glass(w/Math.max(1,wt))+'<span class="qtx"><span class="qv num">'+fmtN(w)+'<small>/'+fmtN(wt)+'</small></span><span class="ql">كوب</span></span><span class="qp"><bdi dir="ltr">+1</bdi><small>كوب</small></span></button>':'')+
   (ON(HB.s2)?'<button class="qbig walk'+(sp>=1?' full':'')+'" data-inc="s2" aria-label="أضف 1000 خطوة">'+SHOE+'<span class="qtx"><span class="qv num">'+(st>=1000?fmtN(st/1000)+'k':fmtN(st))+'</span><span class="qbar"><i style="width:'+Math.round(sp*100)+'%"></i></span></span><span class="qp"><bdi dir="ltr">+1000</bdi><small>خطوة</small></span></button>':'')+'</div></div>';
}
function remindersCard(){
  const d=new Date(),h=d.getHours()+d.getMinutes()/60,items=[];
  const pv=V(cur,'f1')||[];
  const PH=PRAY_H(),hc=nowH();if(ON(HB.f1)&&PH&&!excused(cur)){const miss=HB.f1.parts.filter((p,i)=>hc>=PH[i]+0.25&&!pv[i]);if(miss.length>=3||(miss.length&&backDay()))items.push({t:'سجّل صلوات اليوم',cat:0});else miss.forEach(p=>{const i=HB.f1.parts.indexOf(p);items.push({t:isJum(i,cur)?L('لم تسجل صلاة الجمعة بعد','Jumuah is not logged yet'):'لم تسجل صلاة '+p+' بعد',cat:0})})}tdDue(hc).forEach(x=>items.push(x));
  const slotNow=h<11?['am']:h<18?['am','day']:['am','day','pm'];
  const dow=d.getDay();
  const wk=S.weeks[weekStart(TODAY)];
  if((dow===5||dow===6)&&!(wk&&wk.rev))items.unshift({t:'حان وقت المراجعة الأسبوعية (20 دقيقة)',review:true});
  if(isWork(cur)&&dow===P().work[0]&&!(wk&&wk.pri&&wk.pri.some(Boolean)))items.unshift({t:'حدد أهم 3 أولويات في '+WORK()+' لهذا الأسبوع',goto:'week'});
  lastRem=items;
  if(!items.length)return '<div class="card remind ok"><div class="rhead">'+icon('bell')+'<span>لا تذكيرات الآن</span></div></div>';
  const btn=x=>'<button class="ritem" '+(x.review?'data-act="review"':x.goto?'data-goto="'+x.goto+'"':'data-cat="'+x.cat+'"')+'><span class="rdot" style="background:'+(x.cat!=null?tc(x.cat):'var(--gold)')+'"></span><span>'+esc(x.t)+'</span></button>';
  return '<div class="card remind"><button class="rhead" data-act="remToggle" aria-expanded="'+remOpen+'">'+icon('bell')+'<span class="rtitle">'+(remOpen?'تذكيرات الآن':esc(items[0].t))+'</span><span class="pill off num">'+items.length+'</span>'+icon('chev','chev'+(remOpen?' up':''))+'</button>'+(remOpen?'<div class="rlist">'+items.slice(0,8).map(btn).join('')+'</div>':'')+'</div>';
}
let xoptOpen=false,catF='all';
// encouraging centre messages in simple fusha; the wording changes from day to day, never within a day
const CHEER=[['ابدأ بخطوة صغيرة','خطوة واحدة تكفي للبداية','ابدأ بما تستطيع اليوم'],
 ['بداية جيدة، استمر','أحسنت البداية','خطوة بعد خطوة'],
 ['اقتربت من يوم مكتمل','تقدم رائع، واصل','أنت على الطريق الصحيح'],
 ['يوم مكتمل، أحسنت','ما شاء الله، أحسنت','بارك الله في سعيك'],
 ['يوم كامل، ما شاء الله','يوم كامل، بارك الله فيك','أتممت يومك كله، أحسنت']];
function cheer(b){const n=+String(cur).replace(/-/g,'')||0;const a=CHEER[b];return a[(n+b)%a.length]}
function viewToday(){
  let html='';
  if(note)html+='<div class="banner">'+esc(note)+'</div>';
  if(cat<0){
    html+=openCard()+(cur===TODAY?awayCard():'');const l=dailyReq(cur),opt=dailyOpt(cur).filter(h=>!h.rm),pct=dayRatio(cur);
    lastRem=[];const remH=(cur===TODAY&&!(P()&&(P().first||P().start)===TODAY))?remindersCard():'';
    if(cur===TODAY&&diff(cycle().s,TODAY)>=CYCLE)html+='<button class="banner endm" data-act="goNext">'+icon('star')+'<span><b>انتهى شهرك '+(ORD[(P().month||1)-1]||'')+'.</b> راجع اقتراحات أهدافك وابدأ الشهر '+(ORD[(P().month||1)]||'التالي')+'.</span></button>';
    const th=dayTh()/100,pa=prayersAll(cur),reached=l.length&&pct>=th-1e-9,dd=dayDone(cur),dn=l.filter(h=>done(h,cur)).length;
    const msg=!l.length?'لا بنود يومية':reached&&!pa&&!dd?'أكمل صلواتك ليكتمل يومك':cheer(dd&&pct>=1?4:dd?3:pct===0?0:pct<.5?1:2);
    starMsg=msg;
    html+='<section class="sumbar hero '+(lpDark()?'lp-d':'lp-l')+(dd?' full':'')+(reached&&!dd?' near':'')+(pct>=1&&dd?' perfect':'')+'" aria-label="ملخص اليوم">'+starHub(pct,dd?'ok':reached?'gold':'')+
      '<div class="sb-row"><button class="hs fl" data-act="streakInfo" aria-label="السلسلة '+totalStreak()+'">'+FLAME+'<span class="hl">السلسلة</span><b class="num">'+totalStreak()+'</b></button><div class="sb-t"><div class="sb-h">'+msg+'</div><div class="sb-m num">'+dn+' من '+coreW(l.length)+(dd?'':' · يكتمل عند '+Math.round(th*100)+'% مع الصلوات الخمس')+'</div></div><button class="hs st" data-act="levelInfo" aria-label="المستوى '+(lvNow()+1)+'">'+icon('star')+'<span class="hl">المستوى</span><b class="num">'+(lvNow()+1)+'</b></button></div></section>';
    if(cur===TODAY)html+=quickWidget();else if(excused(cur))html+=uzCard(cur,true);
    html+=ramCard(cur);
    // what is still needed for today's target; weekly and monthly items live in their tracks and the week tab
    const inQuick=cur===TODAY?['f1','s2','s3']:[];const left=l.filter(h=>!done(h,cur)&&!inQuick.includes(h.id));const qLeft=l.filter(h=>!done(h,cur)&&inQuick.includes(h.id)).length;
    if(l.length)html+='<h2 class="slot todoh">'+icon('list')+(dd?'المتبقي ليوم كامل (اختياري)':cur===TODAY?'المتبقي لهدف اليوم':'المتبقي لهدف ذلك اليوم')+'</h2>'+(left.length?'<div class="list todo">'+left.map(h=>'<div class="tw" style="--tc:'+tc(h.tr)+'">'+rowFor(h,cur)+'</div>').join('')+'</div>':'<div class="card alldone">'+icon('star')+'<span>'+(qLeft?'باقي الماء أو الخطوات أو الصلوات في الأعلى':'أنجزت كل بنود اليوم، أحسنت')+'</span></div>');
    if(cur===TODAY||V(cur,'_ch'))html+=chalRow(cur);
    if(opt.length){const od=opt.filter(h=>prog(h,cur)>=1).length;
      html+='<div class="card xopt"><button class="xoh" data-act="xopt" aria-expanded="'+xoptOpen+'">'+icon('star')+'<span>إضافات اليوم (اختيارية)</span><span class="pill off num">'+od+'/'+opt.length+'</span>'+icon('chev','chev'+(xoptOpen?' up':''))+'</button>'+
        (xoptOpen?'<div class="small muted">ترفع نسبة يومك ونقاطك، ولا تُنقص منها إن لم تُنجزها.</div><div class="list">'+opt.map(h=>'<div class="tw" style="--tc:'+tc(h.tr)+'">'+rowFor(h,cur,true)+'</div>').join('')+'</div>':'')+'</div>';}
    return html;
  }
  const i=cat,Lv=catLevels(i,cur),pg=catProgress(i,cur);
  html+='<div class="cats tnav" role="tablist" aria-label="المسارات" style="grid-template-columns:repeat('+TRK().length+',minmax(0,1fr))">'+TRK().map(j=>{const n=TRACKS[j];return '<button class="cat'+(cat===j?' sel':'')+'" role="tab" data-cat="'+j+'" aria-selected="'+(cat===j)+'" aria-label="'+n+'" style="--tc:'+tc(j)+'">'+trackIcon(j,catLevel(j,cur)>0)+'</button>'}).join('')+'</div>';
  html+='<div style="--tc:'+tc(i)+'"><div class="chead"><button class="back" data-cat="-1" aria-label="كل المسارات"><svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>'+ring(pg.n?pg.d/pg.n:0,'var(--tc)',72,trackIcon(i,catLevel(i,cur)>0),7)+'<div><h1>'+TRACKS[i]+'</h1><div class="small muted">'+GOALS[i]+'</div></div></div>';
  const all=HLK(cur).filter(h=>h.tr===i&&!(excused(cur)&&(h.id==='f1'||h.id==='rf'))&&!(h.id==='x5'&&ramK(cur))).sort((a,b)=>(b.k==='multi')-(a.k==='multi')||!!b.rm-!!a.rm||isOpt(a,cur)-isOpt(b,cur));
  const G={d:all.filter(isDaily),w:all.filter(h=>h.k==='wk'),m:all.filter(h=>h.k==='mo'||h.k==='sv')},pj=PL().filter(p=>p.tr===i);
  const has={all:1,d:G.d.length,w:G.w.length,m:G.m.length||pj.length};if(!has[catF])catF='all';
  html+='<div class="levels ftabs" role="tablist" aria-label="التكرار">'+[['all','list','الكل',null],['d','sun','اليوم','d'],['w','cal','الأسبوع','w'],['m','medal','الشهر','m']].filter(([f])=>has[f]).map(([f,ic,t,lk])=>'<button class="lv'+(catF===f?' sel':'')+(lk&&Lv[lk]?' on':'')+'" role="tab" aria-selected="'+(catF===f)+'" data-catf="'+f+'">'+icon(ic)+'<span>'+t+'</span></button>').join('')+'</div>';
  if(i===0&&P().sex==='f'&&ON(HB.f1)&&(excused(cur)||cur===TODAY))html+=excused(cur)?uzCard(cur):'';
  const sec=(f,ic,t)=>{if(!(catF==='all'||catF===f))return;let g=G[f];let h='';
    if(f==='d'){const now=g.filter(x=>sched(x,cur)),later=g.filter(x=>!sched(x,cur)&&live(x,cur));if(now.length)h+='<h2 class="slot">'+icon(ic)+t+'</h2><div class="list">'+now.map(x=>rowFor(x,cur)).join('')+'</div>';if(later.length)h+='<h2 class="slot">'+icon('cal')+(isWork(cur)?'بنود العطلة':'بنود أيام '+WORK())+'</h2><div class="list offday">'+later.map(x=>rowFor(x,cur)).join('')+'</div>'}
    else if(g.length)h+='<h2 class="slot">'+icon(ic)+t+'</h2><div class="list">'+g.map(x=>rowFor(x,cur)).join('')+'</div>';
    html+=h};
  sec('d','sun','يومي');sec('w','cal','أسبوعي');sec('m','medal','شهري');
  if(catF==='all'||catF==='m'){
    if(i===4&&ON(HB.m1))html+=moneyCard(cur);
    pj.forEach(p=>{
      html+='<div class="card"><div class="row spread"><b>'+esc(p.t)+'</b><span class="tag">الأسبوع '+p.week+'</span></div><div>';
      p.steps.forEach((st,j)=>{const k=stepKey(p,j),on=!!S.proj[k];html+='<button class="task'+(on?' on':'')+'" data-step="'+k+'"><span class="box">'+CHECK+'</span><span class="lbl">'+esc(st)+'</span></button>'});
      html+='</div>'+(p.tips?'<div class="why">فحوص مقترحة لفئتك العمرية، والقرار النهائي لطبيبك: '+esc(checkupTips(P()).join('، '))+'.</div>':'')+'</div>';
    });
  }
  if(i===0&&P().sex==='f'&&ON(HB.f1)&&cur===TODAY&&!excused(cur))html+=uzCard(cur)+'<div class="small muted uzn">'+L('لا تُطلب الصلوات في هذه الأيام، ولا ينقص يومك ولا سلسلتك. ويبقى هذا على جوالك وفي نسختك الاحتياطية فقط.','Prayers are not asked for on these days, and your day and streak are not affected. This stays on your phone and in your own backup.')+'</div>';
  return html+'</div>';
}
const stepKey=(p,i)=>p.id+'_'+i;
function projDone(p){return p.steps.every((s,i)=>S.proj[stepKey(p,i)])}
