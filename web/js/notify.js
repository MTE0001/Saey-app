// ---------- phone notifications: prayer times and task reminders (native app only) ----------
// native.js defines window.saeyNative.notify only inside the Android/iOS app; the web version never asks or schedules.
// Everything is computed and scheduled on the device: nothing about the notifications leaves the phone.
// gp-notif: '' = not asked yet, 'on', 'off'.  gp-notif-pr / gp-notif-td: '0' turns prayers / tasks off.
// The pending list is rebuilt for the next NT_DAYS days whenever it would change (signature check), so it follows
// the city, the plan, task edits, ticks and the language, and stays under iOS's 64 pending notifications.
// ten days ahead, so prayer reminders go on for someone who logs nothing for a week (the 60 nearest are kept)
const NT_KEY='gp-notif',NT_DAYS=10,NT_PRN=[['الفجر','Fajr'],['الظهر','Dhuhr'],['العصر','Asr'],['المغرب','Maghrib'],['العشاء','Isha']];
const ntCan=()=>!!(window.saeyNative&&window.saeyNative.notify);
function ntGet(k){try{return localStorage.getItem(k)||''}catch(e){return ''}}
function ntSet(k,v){try{localStorage.setItem(k,v)}catch(e){}}
const ntOn=()=>ntGet(NT_KEY)==='on',ntPr=()=>ntGet('gp-notif-pr')!=='0',ntTd=()=>ntGet('gp-notif-td')!=='0';
// asked in a later session than the usage notice, so two notices never follow each other
const NT_LOADED_UA=(()=>{try{return localStorage.getItem('gp-usage-auto')||''}catch(e){return ''}})();
// exact prayer instants for a day, from the same city and method the app shows
const ntPC={};
function ntPrayers(k){const c=cityRow(cityNow()),ck=c[1]+k+hjAdj();if(ntPC[ck])return ntPC[ck];const d=new Date(k+'T12:00:00'),m=prayMethod(c[0],d);if(!m||!window.adhan)return [];
  try{const t=new window.adhan.PrayerTimes(new window.adhan.Coordinates(c[3],c[4]),d,m);return ntPC[ck]=['fajr','dhuhr','asr','maghrib','isha'].map(x=>t[x])}catch(e){return []}}
function ntList(){const out=[],now=Date.now();if(!ntOn()||!inApp())return out;
  const prOn=ntPr()&&trOn(0)&&!(P().off&&P().off.f1);
  {const t=typeof tmGet==='function'&&tmGet(),at=t&&t.run?Math.round(t.at+(t.dur-t.acc)*1000):0;if(at>now)out.push({id:300001,at,title:L('انتهى الوقت: ','Time is up: ')+HB[t.id].t,body:L('سُجّلت الدقائق في «سعي».','The minutes are logged in Saey.')})}
  for(let i=0;i<NT_DAYS;i++){const k=addDays(TODAY,i);
    const rk=ramK(k)&&!excused(k);
    if(prOn&&!excused(k))ntPrayers(k).forEach((dt,j)=>{const at=dt&&dt.getTime(),jm=isJum(j,k),ift=rk&&j===3;if(at>now)out.push({id:100000+i*10+j,at,title:ift?L('حان وقت الإفطار وصلاة المغرب','It\'s time for iftar and Maghrib'):jm?L('حان وقت صلاة الجمعة','It\'s time for Jumuah'):L('حان وقت صلاة '+NT_PRN[j][0],'It\'s time for '+NT_PRN[j][1]),body:ift?L('تقبّل الله صيامك.','May Allah accept your fast.'):L('سجّلها في «سعي» حين تصليها.','Log it in Saey once you pray.')})});
    if(rk&&P().suh&&trOn(0)){const f=ntPrayers(k)[0],at=f&&f.getTime()-P().suh*60000;if(at>now)out.push({id:400000+i,at,title:L('وقت السحور','Suhoor time'),body:L('الفجر بعد '+un(P().suh,'دقيقة')+'.','Fajr is in '+P().suh+' minutes.')})}
    if(ntTd())tdFor(k).forEach((x,n)=>{const t=x.t;if(x.done||!hasTm(t)||t.rem==null)return;const at=new Date(k+'T'+t.tm+':00').getTime()-t.rem*60000;
      if(at>now&&n<20)out.push({id:200000+i*100+n,at,title:t.t,body:t.rem?L('بعد '+un(t.rem,'دقيقة')+' · '+t.tm,'In '+t.rem+' min · '+t.tm):L('حان وقتها · '+t.tm,'Now · '+t.tm)})})}
  return out.sort((a,b)=>a.at-b.at).slice(0,60)}
let ntSig=null,ntT=null,ntAskT=null,ntAskN=0;
// called on every render (funSync); cheap, and the native call happens only when the list changed
function nSync(){if(!ntCan()||!inApp())return;if(!ntGet(NT_KEY)){ntAsk();return}clearTimeout(ntT);ntT=setTimeout(()=>{
  const list=ntList(),sig=JSON.stringify(list);if(sig===ntSig)return;ntSig=sig;Promise.resolve().then(()=>window.saeyNative.notify.set(list)).catch(()=>{ntSig=null})},400)}
function ntAsk(){if(ntAskT||!NT_LOADED_UA)return;ntAskT=setTimeout(()=>{ntAskT=null;if(!ntCan()||ntGet(NT_KEY)||!inApp())return;
  const busy=sheetCtx||!$('#cele').hidden||$('#intro')||$('#coach')||tab!=='today';if(busy){if(ntAskN++<80)ntAsk();return}
  openSheet('<h3>'+L('تذكير بالصلوات والمهام','Prayer and task reminders')+'</h3><div class="small">'+L('ينبّهك «سعي» عند دخول وقت كل صلاة حسب مدينتك، وعند موعد كل مهمة اخترت لها تذكيرًا، حتى والتطبيق مغلق.','Saey can alert you when each prayer time begins in your city, and when a task you set a reminder for is due, even when the app is closed.')+'</div><div class="small muted" style="margin-top:6px">'+L('تُجهَّز التذكيرات على جهازك فقط، ولا يخرج منها شيء. وتغيّرها متى شئت من الملف.','Reminders are prepared on your phone only; nothing leaves it. Change them any time from your profile.')+'</div>'+
    '<div class="row wrap" style="margin-top:12px"><button class="btn ghost" style="flex:1" data-fun="ntOff">'+L('ليس الآن','Not now')+'</button><button class="btn" style="flex:1" data-fun="ntOn">'+L('شغّل التذكير','Turn on')+'</button></div>',{type:'ntask'})},1500)}
async function ntEnable(){const ok=await Promise.resolve().then(()=>window.saeyNative.notify.ask()).catch(()=>false);
  ntSet(NT_KEY,ok?'on':'off');ntSig=null;render();
  toast(ok?L('شُغّل التذكير','Reminders are on'):L('لم يُسمح بالتنبيهات. فعّلها من إعدادات الهاتف ثم من الملف هنا.','Notifications were not allowed. Allow them in phone settings, then turn them on here from your profile.'),null,ok?1400:4200)}
// profile: shown only in the native app
function ntSeg(){if(!ntCan())return '';const on=ntOn();
  return '<div class="field"><label>'+L('التذكير على الهاتف','Phone reminders')+'</label><div class="seg two" role="radiogroup" aria-label="'+L('التذكير على الهاتف','Phone reminders')+'"><button role="radio" data-fun="ntOn" aria-checked="'+on+'">'+L('تشغيل','On')+'</button><button role="radio" data-fun="ntOff" aria-checked="'+!on+'">'+L('إيقاف','Off')+'</button></div>'+
  (on?'<div class="seg two" role="group" style="margin-top:8px"><button role="switch" data-fun="ntPr" aria-checked="'+ntPr()+'">'+L('الصلوات','Prayers')+'</button><button role="switch" data-fun="ntTd" aria-checked="'+ntTd()+'">'+L('المهام','Tasks')+'</button></div>':'')+
  '<span class="small muted">'+L('عند دخول وقت كل صلاة، وعند موعد المهام التي لها تذكير.','When each prayer time begins, and when tasks with a reminder are due.')+'</span></div>'}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-fun]');if(!b||!ntCan())return;const f=b.dataset.fun;
  if(f==='ntOn'){if(sheetCtx)closeSheet();ntEnable();return}
  if(f==='ntOff'){if(sheetCtx)closeSheet();ntSet(NT_KEY,'off');ntSig=null;Promise.resolve().then(()=>window.saeyNative.notify.set([])).catch(()=>{});render();toast(L('أُوقف التذكير. تشغّله متى شئت من الملف','Reminders are off. Turn them on any time from your profile'),null,2600);return}
  if(f==='ntPr'||f==='ntTd'){const k=f==='ntPr'?'gp-notif-pr':'gp-notif-td';ntSet(k,ntGet(k)==='0'?'1':'0');ntSig=null;render();return}});
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-act="wipeYes"]'))try{['gp-notif','gp-notif-pr','gp-notif-td'].forEach(k=>localStorage.removeItem(k));if(ntCan())window.saeyNative.notify.set([])}catch(er){}},true);
