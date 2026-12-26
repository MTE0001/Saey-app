// ---------- anonymous usage report: kept on the device, shared only when the user chooses ----------
// gp-usage = {v, id, first, days:[YYYY-MM-DD], f:{key:[uses, firstDay, lastDay, daysUsed]}}
// only the days the app was opened and how often each feature was used: no names, tasks, notes, targets or logged values
const U_KEY='gp-usage';
const U_VER=()=>APP_VER; // the report carries the app version, so a tester's report shows which build it came from
function uLoad(){try{const u=JSON.parse(localStorage.getItem(U_KEY)||'null');if(u&&u.v===1&&u.f&&Array.isArray(u.days))return u}catch(e){}return{v:1,id:Math.random().toString(36).slice(2,10),first:TODAY,days:[],f:{}}}
function uSave(u){try{localStorage.setItem(U_KEY,JSON.stringify(u))}catch(e){}}
function uDay(){if(!inApp())return;const u=uLoad();if(u.days[u.days.length-1]===TODAY)return;if(!u.days.includes(TODAY))u.days=u.days.concat(TODAY).sort().slice(-400);if(!u.first||u.first>TODAY)u.first=TODAY;uSave(u)}
// excused days are private: their buttons are never counted, not even as a tap
function uRec(k){if(!k||!/^[a-zA-Z0-9:_-]{1,40}$/.test(k)||k.startsWith('fun:uz'))return;const u=uLoad(),a=u.f[k]||[0,TODAY,TODAY,0];a[0]++;if(a[3]===0||a[2]!==TODAY)a[3]++;a[2]=TODAY;u.f[k]=a;if(!u.days.includes(TODAY))u.days=u.days.concat(TODAY).sort().slice(-400);uSave(u)}
// one feature key per tap, from the element's role (never from its text)
const U_ATTR=[['td','task:done'],['inc','log:inc'],['pr','log:prayer'],['h','log:item'],['step','week:step'],['pri','week:priority'],['cat','track:open'],['tab','tab:'],['fun','fun:'],['act','act:'],['s','sheet:'],['goto','goto:'],['rv','review:'],['tour','intro:'],['ob','plan:'],['langSet','lang:']];
document.addEventListener('click',e=>{try{if(!inApp()||!e.target.closest)return;for(const[a,p]of U_ATTR){const el=e.target.closest('[data-'+a.replace(/[A-Z]/g,m=>'-'+m.toLowerCase())+']');if(!el)continue;let k=p;if(p.endsWith(':'))k=p+String(el.dataset[a]||'').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,24);if(a==='cat'&&el.dataset.cat==='-1')k='track:all';uRec(k);return}}catch(er){}},true);
// which sheets open (the long-press menus among them)
const _uOpenSheet=openSheet;openSheet=function(h,c){try{if(c&&c.type)uRec('open:'+String(c.type).slice(0,20))}catch(e){}return _uOpenSheet(h,c)};
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-act="wipeYes"]'))try{localStorage.removeItem(U_KEY);localStorage.removeItem('gp-usage-auto');localStorage.removeItem('gp-usage-sent')}catch(er){}},true);
// ---------- automatic sending: only in the Android/iOS app ----------
// native.js defines window.saeyNative.sendUsage only inside the native app, and only once a collection URL is set,
// so the web version never sends anything. Nothing is sent before the user has seen the notice and agreed
// (gp-usage-auto: '' = not asked yet, 'on', 'off'); then at most one report a day, the same anonymous report as above.
const UA_KEY='gp-usage-auto',UA_SENT='gp-usage-sent';
const uaCan=()=>!!(window.saeyNative&&window.saeyNative.sendUsage);
function uaGet(){try{return localStorage.getItem(UA_KEY)||''}catch(e){return ''}}
function uaSet(v){try{localStorage.setItem(UA_KEY,v)}catch(e){}}
let uaBusy=false,uaAskT=null,uaAskN=0;
function uAuto(){if(!uaCan()||!inApp())return;const st=uaGet();if(!st){uAsk();return}if(st!=='on'||uaBusy)return;
  let last='';try{last=localStorage.getItem(UA_SENT)||''}catch(e){}if(last===TODAY)return;
  uaBusy=true;Promise.resolve().then(()=>window.saeyNative.sendUsage(JSON.stringify(uReport()))).then(ok=>{if(ok!==false)try{localStorage.setItem(UA_SENT,TODAY)}catch(e){}}).catch(()=>{}).then(()=>{uaBusy=false})}
// the notice waits for a quiet moment on the home screen: no sheet, intro, tour or celebration open
function uAsk(){if(uaAskT)return;uaAskT=setTimeout(()=>{uaAskT=null;if(!uaCan()||uaGet()||!inApp())return;
  const busy=sheetCtx||!$('#cele').hidden||$('#intro')||$('#coach')||tab!=='today';if(busy){if(uaAskN++<80)uAsk();return}
  openSheet('<h3>'+L('ساعدنا في تحسين «سعي»','Help us improve Saey')+'</h3><div class="small">'+L('يرسل التطبيق مرة في اليوم تقريرًا مجهولًا: الأيام التي فتحته فيها (بالترتيب لا بالتاريخ)، وعدد مرات استعمال كل ميزة.','Once a day the app sends an anonymous report: the days you opened it (by order, not by date) and how often you used each feature.')+'</div><div class="small muted" style="margin-top:6px">'+L('لا يحتوي اسمك ولا مهامك ولا ملاحظاتك ولا أي رقم سجّلته. وتوقفه متى شئت من الملف ← تقرير الاستخدام.','It has no name, tasks, notes or any number you logged. You can turn it off any time from Profile → Usage report.')+'</div>'+
    '<div class="row wrap" style="margin-top:12px"><button class="btn ghost" style="flex:1" data-fun="uaOff">'+L('لا، شكرًا','No, thanks')+'</button><button class="btn" style="flex:1" data-fun="uaOn">'+L('موافق','OK')+'</button></div>',{type:'uask'})},1500)}
function uReport(){const u=uLoad(),f0=u.first||TODAY,off=k=>diff(f0,k);
  return{app:'saey',format:1,version:U_VER(),rid:u.id,lang:LANG,generated:TODAY,spanDays:off(TODAY)+1,openDays:u.days.filter(k=>k>=f0).map(off),features:Object.fromEntries(Object.entries(u.f).map(([k,a])=>[k,{uses:a[0],days:a[3],firstDay:off(a[1]),lastDay:off(a[2])}]))}}
function uSheet(){const r=uReport(),span=Math.min(14,r.spanDays),op=r.openDays.filter(d=>d>r.spanDays-1-span).length,nf=Object.keys(r.features).length;
  openSheet('<h3>'+L('تقرير الاستخدام','Usage report')+'</h3><div class="small">'+L('يساعد على تحسين التطبيق. فيه فقط: الأيام التي فتحت فيها التطبيق (بالترتيب لا بالتاريخ)، وعدد مرات استعمال كل ميزة.','It helps improve the app. It holds only the days you opened the app (by order, not by date) and how often you used each feature.')+'</div><div class="small muted" style="margin-top:6px">'+L('لا يحتوي اسمك ولا مهامك ولا ملاحظاتك ولا أي رقم سجّلته.','It has no name, tasks, notes or any number you logged.')+(uaCan()&&uaGet()==='on'?'':' '+L('ويبقى على جهازك حتى تحفظه وترسله بنفسك.','It stays on your device until you save and send it yourself.'))+'</div>'+
    '<div class="istats hv"><div><b class="num">'+op+L(' من ',' of ')+span+'</b><span>'+L('أيام فتح التطبيق مؤخرًا','recent days you opened the app')+'</span></div><div><b class="num">'+nf+'</b><span>'+L('ميزة استعملتها','features you used')+'</span></div></div>'+
    (uaCan()?'<div class="small" style="margin:10px 0 4px">'+(uaGet()==='on'?L('الإرسال التلقائي مفعّل: تقرير مجهول مرة في اليوم.','Automatic sending is on: one anonymous report a day.'):L('الإرسال التلقائي متوقف.','Automatic sending is off.'))+' <span class="muted">'+L('رقم تقريرك','Your report ID')+': <bdi class="num">'+esc(r.rid)+'</bdi></span></div><button class="btn ghost full" data-fun="uaToggle">'+(uaGet()==='on'?L('إيقاف الإرسال التلقائي','Turn off automatic sending'):L('تشغيل الإرسال التلقائي','Turn on automatic sending'))+'</button>':'')+
    '<div class="row wrap"><button class="btn ghost" style="flex:1" data-fun="uCopy">'+L('نسخ','Copy')+'</button><button class="btn" style="flex:1" data-fun="uSave">'+L('حفظ التقرير','Save report')+'</button></div>',{type:'usage'})}
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-fun]');if(!b||!inApp())return;const f=b.dataset.fun;
  if(f==='usage'){uSheet();return}
  if(f==='uaOn'){uaSet('on');closeSheet();toast(L('شكرًا لك','Thank you'));setTimeout(uAuto,0);return}
  if(f==='uaOff'){uaSet('off');closeSheet();toast(L('لن يُرسل شيء. تشغّله متى شئت من الملف ← تقرير الاستخدام','Nothing will be sent. Turn it on any time from Profile → Usage report'),null,3600);return}
  if(f==='uaToggle'){const on=uaGet()==='on';uaSet(on?'off':'on');closeSheet();toast(on?L('أُوقف الإرسال التلقائي','Automatic sending turned off'):L('شُغّل الإرسال التلقائي','Automatic sending turned on'));if(!on)setTimeout(uAuto,0);return}
  if(f==='uCopy'){try{await navigator.clipboard.writeText(JSON.stringify(uReport()));toast(L('نُسخ التقرير. ألصقه في رسالة','Report copied. Paste it in a message'))}catch(er){toast(L('تعذّر النسخ. استعمل «حفظ التقرير»','Could not copy. Use Save report'))}return}
  if(f==='uSave'){const name='saey-usage-'+TODAY+'.json',data=JSON.stringify(uReport(),null,1);
    try{const dl=window.claude&&window.claude.use?await window.claude.use('downloads'):null;if(dl){await dl.save({filename:name,data});toast(L('حُفظ التقرير','Report saved'));return}}catch(er){if(er&&er.code==='declined'){toast(L('أُلغي الحفظ','Save cancelled'));return}}
    try{const u=URL.createObjectURL(new Blob([data],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast(L('حُفظ التقرير','Report saved'))}catch(er){toast(L('تعذّر الحفظ. استعمل «نسخ»','Could not save. Use Copy'))}return}
});
