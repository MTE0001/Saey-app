// ---------- the day's sky: prayer times on the path of the sun, the Hijri date, Ramadan, excused days, travel (1.7.0) ----------

// Hijri date from the Umm al-Qura calendar; profile.hjAdj (-1, 0, 1) follows a country that announced the month on another day
const HJ_AR=['محرم','صفر','ربيع الأول','ربيع الآخر','جمادى الأولى','جمادى الآخرة','رجب','شعبان','رمضان','شوال','ذو القعدة','ذو الحجة'],
  HJ_EN=['Muharram','Safar','Rabi I','Rabi II','Jumada I','Jumada II','Rajab','Shaban','Ramadan','Shawwal','Dhul Qadah','Dhul Hijjah'];
const hjAdj=()=>{const p=P()||S._held;return p&&p.hjAdj||0};
const hjC={};let hjF=null;
function hijri(k){const a=hjAdj(),ck=k+a;if(hjC[ck]!==undefined)return hjC[ck];let r=null;
  try{hjF=hjF||new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{day:'numeric',month:'numeric',year:'numeric',timeZone:'UTC'});
    const g={};hjF.formatToParts(new Date((a?addDays(k,a):k)+'T12:00:00Z')).forEach(x=>g[x.type]=parseInt(x.value,10));
    if(g.month>=1&&g.month<=12&&g.day>=1&&g.day<=30&&g.year>1300&&g.year<1700)r={d:g.day,m:g.month,y:g.year}}catch(e){}
  return hjC[ck]=r}
const hjTx=(k,yr)=>{const h=hijri(k);return h?h.d+' '+(LANG==='en'?HJ_EN:HJ_AR)[h.m-1]+(yr?' '+h.y:''):''};

// Ramadan mode: automatic from the Hijri month, unless turned off in the profile
const ramK=k=>{const p=P()||S._held;if(!p||p.ram==='off')return false;const h=hijri(k);return !!h&&h.m===9};
// parts of the Quran logged this Ramadan, up to day k
function khatma(k){const h=hijri(k);if(!h)return 0;let n=0;for(let i=0;i<30;i++){const d=addDays(k,-(h.d-1)+i),x=hijri(d);if(d>TODAY||!x||x.m!==9||x.y!==h.y)continue;n+=+V(d,'rq')||0}return Math.min(30,Math.round(n*2)/2)}

// excused days (women): the five prayers are not asked for, the day can still be complete, and nothing false is logged.
// profile.uz: [[from, to|null], ...]
const uzNow=k=>((P()||{}).uz||[]).find(([a,b])=>k>=a&&(!b||k<=b));
const excused=k=>!!uzNow(k);
function uzCard(k,home){const z=uzNow(k);if(!z)return home?'':'<button class="btn ghost full uzb" data-fun="uzOn">'+L('أيام العذر: أوقفي الصلوات مؤقتًا','Excused days: pause the prayers')+'</button>';
  return '<div class="card uz"><div class="row spread"><span class="t"><b>'+L('أيام العذر','Excused days')+'</b><span class="small muted">'+L('الصلوات متوقفة منذ ','Prayers are paused since ')+esc(fmt(z[0],{day:'numeric',month:'long'}))+L('، ولا تنقص يومك ولا سلسلتك.','. Your day and streak are not affected.')+'</span></span>'+(z[1]?'':'<button class="btn" data-fun="uzOff">'+L('انتهت','Ended')+'</button>')+'</div></div>'}
function uzSet(on){const p=Object.assign({},P()),l=(p.uz||[]).map(x=>x.slice());
  if(on){if(!excused(cur))l.push([cur,null])}
  else{const i=l.findIndex(x=>!x[1]);if(i<0)return;const to=addDays(TODAY,-1);if(to<l[i][0])l.splice(i,1);else l[i][1]=to}
  p.uz=l;setProfile(p);render();toast(on?L('أُوقفت الصلوات حتى تعودي','Prayers are paused until you return'):L('عادت الصلوات من اليوم','Prayers are back from today'),null,2600)}

// ---------- prayer strip ----------
const clk=h=>{const t=Math.round((((h%24)+24)%24)*60),H=Math.floor(t/60)%24;return ((H%12)||12)+':'+String(t%60).padStart(2,'0')};
const isJum=(i,k)=>i===1&&parse(k).getDay()===5&&(P()||{}).sex!=='f';
const prN=(i,k)=>isJum(i,k)?L('الجمعة','Jumuah'):L(HB.f1.parts[i],NT_PRN[i][1]);
const durTx=m=>{const H=Math.floor(m/60),M=m%60;return LANG==='en'?(H?H+' h'+(M?' '+M+' min':''):M+' min'):(H?H+' س'+(M?' '+M+' د':''):un(M,'دقيقة'))};
// the next prayer: index, time, minutes left
function nextPray(){const PH=PRAY_H();if(!PH)return null;const h=nowH(),i=PH.findIndex(t=>t>h+1/120);
  if(i>=0)return{i,k:TODAY,at:PH[i],m:Math.max(1,Math.round((PH[i]-h)*60))};
  const k=addDays(TODAY,1),n=PRAY_H(k);return n?{i:0,k,at:n[0],m:Math.max(1,Math.round((24-h+n[0])*60))}:null}
// place on the strip (0 to 1): each prayer is the middle of its fifth, and the light moves between them by the clock
function skyX(PH,h){if(h<PH[0])return .1*h/PH[0];for(let i=0;i<4;i++)if(h<PH[i+1])return (i+.5+(h-PH[i])/(PH[i+1]-PH[i]))/5;return .9+.1*(h-PH[4])/(24-PH[4])}
// height of the sun (highest at Dhuhr, on the horizon at Maghrib) or of the moon at night, 0 to 1
const skyY=x=>{const s=(a)=>Math.sin(a*Math.PI/2);return x<.1?.75*(1-x/.1):x<.3?s((x-.1)/.2):x<=.7?s(1-(x-.3)/.4):.75*s((x-.7)/.3)};
const SKY_ARC=(()=>{let a='';for(let i=0;i<=30;i++){const x=.1+.6*i/30;a+=(i?'L':'M')+(x*100).toFixed(1)+' '+(40-36*skyY(x)).toFixed(1)}return a})();
function skyNow(){const PH=PRAY_H();if(!PH)return null;const h=nowH(),x=skyX(PH,h),y=skyY(x),n=nextPray();
  // the sky behind the arches is the sky outside now: night, dawn, day, the hour before sunset, dusk
  const ph=h<PH[0]-.3||h>=PH[3]+1?'sk-nt':h<PH[0]+1.4?'sk-dw':h>=PH[3]-.25?'sk-dk':h>=PH[3]-1.25?'sk-gd':'sk-dy';
  return{x,y,ph,sun:h>=PH[0]&&h<PH[3],tx:n?prN(n.i,n.k)+' '+L('بعد ','in ')+durTx(n.m):'',end:x<.5}}
// the prayer whose time is now: the last one that has begun today
const nowPr=()=>{const PH=PRAY_H();if(!PH)return -1;const h=nowH();let i=-1;PH.forEach((t,j)=>{if(h>=t)i=j});return i};
function skyCard(k){const v=V(k,'f1')||[],live=k===TODAY,s=live?skyNow():null,PH=PRAY_H(k),np=live?nowPr():-1;
  const band=s?'<div class="skb"><svg class="skp" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="'+SKY_ARC+'"/></svg><i class="sks'+(s.sun?'':' mn')+'" style="'+skyPos(s)+'" aria-hidden="true"></i><span class="skc'+(s.end?' e':'')+'"><bdi>'+esc(s.tx)+'</bdi></span></div>':'';
  return '<div class="sky'+(s?' live '+s.ph+(lpDark()?' sk-dark':''):'')+'"'+(s?' data-np="'+np+'"':'')+'>'+band+'<div class="prays p5">'+HB.f1.parts.map((p,i)=>prayBtn(p,i,v[i],k,PH&&PH[i],i===np&&!v[i])).join('')+'</div></div>'}
const skyPos=s=>'inset-inline-start:'+(s.x*100).toFixed(1)+'%;--y:'+s.y.toFixed(3);
// keeps the light, the time left and the current prayer right while the screen stays open
function skyTick(){const el=document.querySelector('#view .sky.live');if(!el||document.hidden)return;const s=skyNow();if(!s)return;
  if((+el.dataset.np!==nowPr()||!el.classList.contains(s.ph))&&!sheetCtx){render();return}
  const i=el.querySelector('.sks'),c=el.querySelector('.skc');i.setAttribute('style',skyPos(s));i.classList.toggle('mn',!s.sun);c.classList.toggle('e',s.end);const b=c.querySelector('bdi');if(b.textContent!==s.tx)b.textContent=s.tx;
  const r=document.querySelector('#view .ram .rm-c'),t=ramLeft();if(r&&t&&r.textContent!==t.tx)r.textContent=t.tx}
setInterval(skyTick,20000);

// ---------- Ramadan card ----------
// the moon as it looks on day d of the lunar month
function moonSvg(d){const p=Math.min(.999,Math.max(.03,(d-.3)/29.53)),wan=p>.5,q=wan?1-p:p,k=Math.cos(2*Math.PI*q),r=10;
  return '<svg class="moon" viewBox="-12 -12 24 24" aria-hidden="true"><circle r="'+r+'" class="md"/><path class="ml" d="M0 -'+r+'A'+r+' '+r+' 0 0 1 0 '+r+'A'+Math.abs(k*r).toFixed(2)+' '+r+' 0 0 '+(k>0?0:1)+' 0 -'+r+'Z"'+(wan?' transform="scale(-1 1)"':'')+'/></svg>'}
// between Fajr and Maghrib: time left to iftar; at night: time left to Fajr
function ramLeft(){const PH=PRAY_H();if(!PH)return null;const h=nowH();
  if(h>=PH[0]&&h<PH[3])return{f:(h-PH[0])/(PH[3]-PH[0]),day:true,tx:L('الإفطار ','Iftar ')+clk(PH[3])+L(' · بعد ',' · in ')+durTx(Math.max(1,Math.round((PH[3]-h)*60)))};
  const n=h<PH[0]?PH:PRAY_H(addDays(TODAY,1)),m=h<PH[0]?PH[0]-h:24-h+n[0];return{f:0,tx:L('الإمساك ','Fasting starts ')+clk(n[0])+L(' · بعد ',' · in ')+durTx(Math.max(1,Math.round(m*60)))}}
function ramCard(k){if(!ramK(k)||!trOn(0))return '';const h=hijri(k),t=k===TODAY?ramLeft():null,kh=khatma(k),uz=excused(k);
  const b=(id,tx,sub,act)=>{const x=HB[id];if(!ONK(x,k))return '';const on=done(x,k);return '<button class="rm-b'+(on?' on':'')+'" '+act+'="'+id+'" aria-pressed="'+on+'"><span class="rm-k">'+(id==='rq'&&!on?'<bdi dir="ltr">+1</bdi>':CHECK)+'</span><span>'+tx+'</span><small>'+sub+'</small></button>'};
  return '<section class="ram" aria-label="'+L('رمضان','Ramadan')+'"><div class="rm-h">'+moonSvg(h.d)+'<div><b class="rm-t">'+L('رمضان','Ramadan')+'</b><span class="rm-s">'+L('اليوم '+h.d,'Day '+h.d)+(h.d>=21?L('، العشر الأواخر',', the last ten nights'):'')+'</span></div></div>'+
    (t?'<div class="rm-l"><span class="rm-c">'+esc(t.tx)+'</span>'+(t.day?'<span class="rm-m"><i style="width:'+(t.f*100).toFixed(1)+'%"></i></span>':'')+'</div>':'')+
    '<div class="rm-g">'+(uz?'':b('rf',L('الصيام','Fasting'),V(k,'rf')?L('صمت اليوم','I fasted'):L('سجّله','Log it'),'data-h'))+b('rt',L('التراويح','Taraweeh'),V(k,'rt')?L('صليتها','I prayed it'):L('سجّلها','Log it'),'data-h')+b('rq',L('الختمة','Khatma'),L(fmtN(kh)+' من 30 جزءًا',fmtN(kh)+' of 30 parts'),'data-inc')+'</div>'+
    (k===TODAY&&typeof ntCan==='function'&&ntCan()&&ntOn()&&!uz?'<button class="rm-n" role="switch" data-fun="ramSuh" aria-checked="'+!!P().suh+'"><i></i><span>'+L('ذكّرني بالسحور قبل الفجر بـ45 دقيقة','Remind me of suhoor 45 minutes before Fajr')+'</span></button>':'')+'</section>'}
// a line for the opening card on the days people greet each other
function hjGreet(){const h=hijri(TODAY),nk=((P()||{}).nick||'').trim();if(!h)return '';const n=nk?L(' يا ',', ')+nk:'';
  if(h.m===9&&h.d===1)return L('رمضان مبارك','Ramadan Mubarak')+n;if(h.m===10&&h.d<=3)return L('عيد مبارك','Eid Mubarak')+n;if(h.m===12&&h.d>=10&&h.d<=13)return L('عيد أضحى مبارك','Eid al-Adha Mubarak')+n;return ''}

// ---------- travel: the phone's clock no longer matches the chosen city ----------
function away(){const c=cityRow(cityNow()),tz=CTZ[c[0]];if(!tz)return null;let dz='';try{dz=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
  const d=new Date(),df=((d.getHours()+d.getMinutes()/60-hIn(d,tz)+36)%24)-12;if(Math.abs(df)<.4||P().tzOk===dz)return null;return{dz,to:TZ_CITY[dz]||null}}
const cityT=n=>{const c=cityRow(n);return LANG==='en'?c[2]:c[1]};
function awayCard(){const a=away();if(!a)return '';const c=cityT(cityNow());
  return '<div class="card away"><span><b>'+L('هل سافرت؟','Are you travelling?')+'</b> '+L('توقيت جوالك يختلف عن توقيت '+c+'، والمواقيت هنا بتوقيتها.','Your phone\'s clock differs from '+c+', and the prayer times here follow it.')+'</span><div class="row wrap">'+
    (a.to?'<button class="btn" data-fun="tzGo" data-v="'+esc(a.to)+'">'+L('استعمل مواقيت '+cityT(a.to),'Use '+cityT(a.to)+' times')+'</button>':'<button class="btn" data-fun="tzPick">'+L('غيّر المدينة','Change city')+'</button>')+'<button class="btn ghost" data-fun="tzKeep">'+L('أبقِ '+c,'Keep '+c)+'</button></div></div>'}
const cityOpts=sel=>Object.keys(COUNTRY).map(cc=>'<optgroup label="'+COUNTRY[cc]+'">'+CITIES.filter(c=>c[0]===cc).map(c=>'<option value="'+c[1]+'"'+(c[1]===sel?' selected':'')+'>'+(LANG==='en'?c[2]:c[1])+'</option>').join('')+'</optgroup>').join('');
function citySheet(){openSheet('<h3>'+L('مدينة المواقيت','City for prayer times')+'</h3><select class="inp" id="ctPick" aria-label="'+L('المدينة','City')+'">'+cityOpts(cityNow())+'</select><div class="small muted">'+L('تتبعها أوقات الصلاة وتنبيهاتها والعملة.','Prayer times, their alerts and the currency follow it.')+'</div><div class="row"><button class="btn ghost" data-s="closeInfo">'+L('إلغاء','Cancel')+'</button><button class="btn" style="flex:1" data-fun="tzSave">'+L('حفظ','Save')+'</button></div>',{type:'info'})}
function setCity(n){if(!CITIES.some(c=>c[1]===n))return;const p=Object.assign({},P(),{city:n});delete p.tzOk;setProfile(p);if(sheetCtx)closeSheet();render();toast(L('مواقيت '+cityT(n),cityT(n)+' prayer times'))}

// profile: city, calendar and Ramadan
function calSeg(){const a=hjAdj(),r=P().ram!=='off',b=(f,v,t,on)=>'<button role="radio" data-fun="'+f+'" data-v="'+v+'" aria-checked="'+on+'">'+t+'</button>';
  return '<div class="field"><label>'+L('مدينة المواقيت','City for prayer times')+'</label><button class="inp citybtn" data-fun="tzPick"><span>'+esc(cityT(cityNow()))+'</span>'+icon('chev')+'</button></div>'+
   '<div class="field"><label>'+L('التاريخ الهجري: ','Hijri date: ')+'<b>'+esc(hjTx(TODAY,1))+'</b></label><div class="seg" role="radiogroup">'+b('hjAdj',-1,L('أنقص يومًا','1 day less'),a===-1)+b('hjAdj',0,L('أم القرى','Umm al-Qura'),a===0)+b('hjAdj',1,L('زد يومًا','1 day more'),a===1)+'</div><span class="small muted">'+L('عدّله إن أعلن بلدك بداية الشهر في يوم آخر.','Adjust it if your country announced the month on another day.')+'</span></div>'+
   '<div class="field"><label>'+L('وضع رمضان','Ramadan mode')+'</label><div class="seg two" role="radiogroup">'+b('ramSet','on',L('تلقائي','Automatic'),r)+b('ramSet','off',L('إيقاف','Off'),!r)+'</div><span class="small muted">'+L('يظهر وحده في رمضان: الصيام والتراويح والختمة وموعد الإفطار.','It appears by itself in Ramadan: fasting, Taraweeh, Quran completion and iftar time.')+'</span></div>'}

document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-fun]');if(!b||!inApp())return;const f=b.dataset.fun,v=b.dataset.v;
  if(f==='uzOn'||f==='uzOff'){uzSet(f==='uzOn');return}
  if(f==='tzGo'){setCity(v);return}
  if(f==='tzPick'){citySheet();return}
  if(f==='tzSave'){setCity(($('#ctPick')||{}).value);return}
  if(f==='tzKeep'){const a=away();if(a)setProfile(Object.assign({},P(),{tzOk:a.dz}));render();return}
  if(f==='hjAdj'){setProfile(Object.assign({},P(),{hjAdj:+v}));render();toast(hjTx(TODAY,1));return}
  if(f==='ramSet'){const p=Object.assign({},P());if(v==='off')p.ram='off';else delete p.ram;setProfile(p);render();toast(L('تم الحفظ','Saved'));return}
  if(f==='ramSuh'){const p=Object.assign({},P());if(p.suh)delete p.suh;else p.suh=45;setProfile(p);render();toast(p.suh?L('سينبهك «سعي» قبل الفجر بـ45 دقيقة','Saey will alert you 45 minutes before Fajr'):L('أُوقف تنبيه السحور','Suhoor alert is off'),null,2400)}});
