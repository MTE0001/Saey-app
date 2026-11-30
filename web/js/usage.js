// ---------- anonymous usage report: kept on the device, shared only when the user chooses ----------
// gp-usage = {v, id, first, days:[YYYY-MM-DD], f:{key:[uses, firstDay, lastDay, daysUsed]}}
// only the days the app was opened and how often each feature was used: no names, tasks, notes, targets or logged values
const U_KEY='gp-usage';
const U_VER=()=>APP_VER; // the report carries the app version, so a tester's report shows which build it came from
function uLoad(){try{const u=JSON.parse(localStorage.getItem(U_KEY)||'null');if(u&&u.v===1&&u.f&&Array.isArray(u.days))return u}catch(e){}return{v:1,id:Math.random().toString(36).slice(2,10),first:TODAY,days:[],f:{}}}
function uSave(u){try{localStorage.setItem(U_KEY,JSON.stringify(u))}catch(e){}}
function uDay(){if(!inApp())return;const u=uLoad();if(u.days[u.days.length-1]===TODAY)return;if(!u.days.includes(TODAY))u.days=u.days.concat(TODAY).sort().slice(-400);if(!u.first||u.first>TODAY)u.first=TODAY;uSave(u)}
function uRec(k){if(!k||!/^[a-zA-Z0-9:_-]{1,40}$/.test(k))return;const u=uLoad(),a=u.f[k]||[0,TODAY,TODAY,0];a[0]++;if(a[3]===0||a[2]!==TODAY)a[3]++;a[2]=TODAY;u.f[k]=a;if(!u.days.includes(TODAY))u.days=u.days.concat(TODAY).sort().slice(-400);uSave(u)}
// one feature key per tap, from the element's role (never from its text)
const U_ATTR=[['td','task:done'],['inc','log:inc'],['pr','log:prayer'],['h','log:item'],['step','week:step'],['pri','week:priority'],['cat','track:open'],['tab','tab:'],['fun','fun:'],['act','act:'],['s','sheet:'],['goto','goto:'],['rv','review:'],['tour','intro:'],['ob','plan:'],['langSet','lang:']];
document.addEventListener('click',e=>{try{if(!inApp()||!e.target.closest)return;for(const[a,p]of U_ATTR){const el=e.target.closest('[data-'+a.replace(/[A-Z]/g,m=>'-'+m.toLowerCase())+']');if(!el)continue;let k=p;if(p.endsWith(':'))k=p+String(el.dataset[a]||'').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,24);if(a==='cat'&&el.dataset.cat==='-1')k='track:all';uRec(k);return}}catch(er){}},true);
// which sheets open (the long-press menus among them)
const _uOpenSheet=openSheet;openSheet=function(h,c){try{if(c&&c.type)uRec('open:'+String(c.type).slice(0,20))}catch(e){}return _uOpenSheet(h,c)};
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-act="wipeYes"]'))try{localStorage.removeItem(U_KEY)}catch(er){}},true);
function uReport(){const u=uLoad(),f0=u.first||TODAY,off=k=>diff(f0,k);
  return{app:'saey',format:1,version:U_VER(),rid:u.id,lang:LANG,generated:TODAY,spanDays:off(TODAY)+1,openDays:u.days.filter(k=>k>=f0).map(off),features:Object.fromEntries(Object.entries(u.f).map(([k,a])=>[k,{uses:a[0],days:a[3],firstDay:off(a[1]),lastDay:off(a[2])}]))}}
function uSheet(){const r=uReport(),span=Math.min(14,r.spanDays),op=r.openDays.filter(d=>d>r.spanDays-1-span).length,nf=Object.keys(r.features).length;
  openSheet('<h3>'+L('تقرير الاستخدام','Usage report')+'</h3><div class="small">'+L('يساعد على تحسين التطبيق. فيه فقط: الأيام التي فتحت فيها التطبيق (بالترتيب لا بالتاريخ)، وعدد مرات استعمال كل ميزة.','It helps improve the app. It holds only the days you opened the app (by order, not by date) and how often you used each feature.')+'</div><div class="small muted" style="margin-top:6px">'+L('لا يحتوي اسمك ولا مهامك ولا ملاحظاتك ولا أي رقم سجّلته. ويبقى على جهازك حتى تحفظه وترسله بنفسك.','It has no name, tasks, notes or any number you logged. It stays on your device until you save and send it yourself.')+'</div>'+
    '<div class="istats hv"><div><b class="num">'+op+L(' من ',' of ')+span+'</b><span>'+L('أيام فتح التطبيق مؤخرًا','recent days you opened the app')+'</span></div><div><b class="num">'+nf+'</b><span>'+L('ميزة استعملتها','features you used')+'</span></div></div>'+
    '<div class="row wrap"><button class="btn ghost" style="flex:1" data-fun="uCopy">'+L('نسخ','Copy')+'</button><button class="btn" style="flex:1" data-fun="uSave">'+L('حفظ التقرير','Save report')+'</button></div>',{type:'usage'})}
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-fun]');if(!b||!inApp())return;const f=b.dataset.fun;
  if(f==='usage'){uSheet();return}
  if(f==='uCopy'){try{await navigator.clipboard.writeText(JSON.stringify(uReport()));toast(L('نُسخ التقرير. ألصقه في رسالة','Report copied. Paste it in a message'))}catch(er){toast(L('تعذّر النسخ. استعمل «حفظ التقرير»','Could not copy. Use Save report'))}return}
  if(f==='uSave'){const name='saey-usage-'+TODAY+'.json',data=JSON.stringify(uReport(),null,1);
    try{const dl=window.claude&&window.claude.use?await window.claude.use('downloads'):null;if(dl){await dl.save({filename:name,data});toast(L('حُفظ التقرير','Report saved'));return}}catch(er){if(er&&er.code==='declined'){toast(L('أُلغي الحفظ','Save cancelled'));return}}
    try{const u=URL.createObjectURL(new Blob([data],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast(L('حُفظ التقرير','Report saved'))}catch(er){toast(L('تعذّر الحفظ. استعمل «نسخ»','Could not save. Use Copy'))}return}
});
