// ---------- backup to the user's own Google Drive (1.5.0, phone app only) ----------
// native.js defines window.saeyNative.gdrive only inside the Android/iOS app, and only once a Google client ID is set,
// so the web version shows nothing. The copy is the same file as "تنزيل النسخة", kept in Drive's hidden app folder:
// only this app can read it, and it never reaches us. Nothing happens until the user turns it on.
// gp-gdrive = {on, email, last (ISO time of the copy in Drive), day (YYYY-MM-DD of the last automatic copy), fail (ms), pend}
// pend: the account is chosen but the user has not yet said what to do with an older copy found in Drive; until then nothing is written there
const GD_KEY='gp-gdrive';
const gdCan=()=>!!(window.saeyNative&&window.saeyNative.gdrive);
function gdGet(){try{const o=JSON.parse(localStorage.getItem(GD_KEY)||'null');if(o&&typeof o==='object')return o}catch(e){}return{}}
function gdPut(o){try{localStorage.setItem(GD_KEY,JSON.stringify(o))}catch(e){}}
const gdWhen=iso=>{try{return new Date(iso).toLocaleString(LANG==='en'?'en-GB':'ar-EG-u-nu-latn',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}catch(e){return iso||''}};
// one request at a time, in order: a tap made while the quiet daily copy is running waits for it instead of being ignored
let gdBusy=0,gdQ=Promise.resolve(),gdTap=false;
const gdRun=(fn,quiet)=>{gdBusy++;const r=gdQ.then(()=>gdDo(fn,quiet)).finally(()=>{gdBusy--});gdQ=r.catch(()=>{});return r};
const gdDo=async(fn,quiet)=>{try{return await fn()}catch(e){if(!quiet&&!/cancel/i.test(String((e&&e.message)||e)))toast(L('تعذّر الاتصال بـ Google Drive. تأكد من الإنترنت وحاول مرة أخرى','Could not reach Google Drive. Check your connection and try again'),null,3200);throw e}};
const gdRefresh=()=>{if(tab==='profile')render()};

// the profile card: off → one button; on → account, time of the last copy, back up now, restore, turn off
function gdSeg(){
  if(!gdCan())return'';
  const st=gdGet();
  if(!st.on)return '<div class="gdseg"><b>'+L('نسخة تلقائية في Google Drive','Automatic copy in Google Drive')+'</b><div class="small muted">'+L('مرة في اليوم، في مجلد مخفي داخل Google Drive الخاص بك. لا يراها غير هذا التطبيق، ولا تصل إلينا. تسترجعها على أي جوال جديد.','Once a day, in a hidden folder in your own Google Drive. Only this app can see it, and it never reaches us. Restore it on any new phone.')+'</div><button class="btn ghost" data-fun="gdOn">'+L('تشغيل بحساب Google','Turn on with Google')+'</button></div>';
  if(st.pend)return '<div class="gdseg"><b>'+L('نسخة تلقائية في Google Drive','Automatic copy in Google Drive')+' <span class="pill off">'+(st.pend==='copy'?L('بانتظار اختيارك','Waiting for your choice'):L('لم يكتمل','Not finished'))+'</span></b><div class="small muted"><bdi>'+esc(st.email||'')+'</bdi> · '+(st.pend==='copy'?L('في هذا الحساب نسخة سابقة. لن نكتب فوقها قبل أن تختار: استرجاعها، أو الاحتفاظ بما على هذا الجوال.','This account has an earlier copy. Nothing is written over it until you choose: restore it, or keep this phone\'s data.'):L('لم نتمكن من قراءة Google Drive بعد، فلم يُنسخ شيء.','Google Drive could not be read yet, so nothing has been copied.'))+'</div>'+
    '<div class="row wrap"><button class="btn" data-fun="gdPend">'+(st.pend==='copy'?L('اختر الآن','Choose now'):L('أكمل التشغيل','Finish turning on'))+'</button><button class="btn ghost" data-fun="gdOffAsk">'+L('إيقاف','Turn off')+'</button></div></div>';
  return '<div class="gdseg"><b>'+L('نسخة تلقائية في Google Drive','Automatic copy in Google Drive')+' <span class="pill">'+L('مفعّلة','On')+'</span></b><div class="small muted"><bdi>'+esc(st.email||'')+'</bdi>'+(st.last?' · '+L('آخر نسخة','Last copy')+': <bdi class="num">'+esc(gdWhen(st.last))+'</bdi>':'')+'</div>'+
    '<div class="row wrap"><button class="btn ghost" data-fun="gdNow">'+L('نسخ الآن','Back up now')+'</button><button class="btn ghost" data-fun="gdRestore">'+L('استرجاع من Drive','Restore from Drive')+'</button><button class="btn ghost" data-fun="gdOffAsk">'+L('إيقاف','Turn off')+'</button></div></div>';
}
async function gdSave(quiet){
  const r=await window.saeyNative.gdrive.save(backupJSON());
  const st=gdGet();st.last=(r&&r.modified)||new Date().toISOString();st.day=TODAY;delete st.fail;delete st.pend;gdPut(st);return st;
}
// a copy is only worth restoring if this device has nothing logged yet, or the user confirms the replacement
const gdHasData=()=>!!(S.profile&&(Object.keys(S.days||{}).length||(S.profile.tasks||[]).length));
async function gdRestoreNow(){
  const txt=await gdRun(()=>window.saeyNative.gdrive.load());
  if(!txt){toast(L('لا توجد نسخة في Google Drive لهذا الحساب','There is no copy in Google Drive for this account'));return false}
  let d=null;try{d=JSON.parse(txt)}catch(e){}
  if(!applyBackup(d,L('تمت استعادة بياناتك من Google Drive','Your data was restored from Google Drive'))){if(!backupOk(d))toast(L('نسخة Drive غير صالحة، وبقيت بياناتك كما هي','The Drive copy is not valid; your data is unchanged'));return false}
  return true;
}
function gdAskRestore(info,first){
  openSheet('<h3>'+L('نسخة في Google Drive','A copy in Google Drive')+'</h3><div class="small">'+L('وجدنا نسخة محفوظة بتاريخ','We found a copy saved on')+' <bdi class="num">'+esc(gdWhen(info.modified))+'</bdi>. '+
    (gdHasData()?L('استرجاعها يستبدل كل ما على هذا الجوال.','Restoring it replaces everything on this phone.'):L('استرجعها لتكمل من حيث توقفت.','Restore it to continue where you left off.'))+'</div>'+
    '<div class="row wrap" style="margin-top:12px">'+(first?'<button class="btn ghost" style="flex:1" data-fun="gdKeepLocal">'+L('احتفظ بما على هذا الجوال','Keep this phone\'s data')+'</button>':'<button class="btn ghost" style="flex:1" data-fun="gdCancel">'+L('إلغاء','Cancel')+'</button>')+
    '<button class="btn" style="flex:1" data-fun="gdRestoreYes">'+L('استرجاع النسخة','Restore the copy')+'</button></div>',{type:'gdask'});
}
// after sign-in: ask when Drive already holds a copy, otherwise save the first one
async function gdFirst(){
  const info=await gdRun(()=>window.saeyNative.gdrive.info());
  if(info){const st=gdGet();st.pend='copy';gdPut(st);gdRefresh();gdAskRestore(info,true);return}
  await gdRun(()=>gdSave());toast(L('شُغّلت النسخة التلقائية، وحُفظت أول نسخة الآن','Automatic copy is on; the first copy is saved'));gdRefresh();
}
// called on every render of the home screen (engagement.js funSync): one quiet copy a day, retried an hour after a failure
function gdAuto(){
  if(!gdCan()||!inApp()||gdBusy)return;const st=gdGet();
  if(!st.on||st.pend||st.day===TODAY||(st.fail&&Date.now()-st.fail<3600e3))return;
  gdRun(()=>gdSave(true),true).catch(()=>{const s=gdGet();s.fail=Date.now();gdPut(s)});
}
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-fun^="gd"]');if(!b||!gdCan()||gdTap)return;const f=b.dataset.fun;gdTap=true;
  try{
  if(f==='gdOn'){
    if(sheetCtx)closeSheet();
    const who=await gdRun(()=>window.saeyNative.gdrive.signIn());if(!who)return;
    gdPut({on:true,email:who.email||'',pend:'new'});
    await gdFirst();return}
  if(f==='gdPend'){await gdFirst();return}
  if(f==='gdKeepLocal'){closeSheet();await gdRun(()=>gdSave());toast(L('حُفظت بيانات هذا الجوال في Google Drive','This phone\'s data is saved in Google Drive'));gdRefresh();return}
  if(f==='gdCancel'){closeSheet();return}
  if(f==='gdRestoreYes'){closeSheet();if(await gdRestoreNow()){const st=gdGet();st.day=TODAY;delete st.pend;gdPut(st)}gdRefresh();return}
  if(f==='gdNow'){await gdRun(()=>gdSave());toast(L('حُفظت نسخة في Google Drive','A copy is saved in Google Drive'));gdRefresh();return}
  if(f==='gdRestore'){const info=await gdRun(()=>window.saeyNative.gdrive.info());if(!info){toast(L('لا توجد نسخة في Google Drive لهذا الحساب','There is no copy in Google Drive for this account'));return}gdAskRestore(info,false);return}
  if(f==='gdOffAsk'){openSheet('<h3>'+L('إيقاف النسخة التلقائية','Turn off the automatic copy')+'</h3><div class="small">'+L('تتوقف النسخ اليومية، ويُسجَّل خروج حساب Google من التطبيق. وتبقى بياناتك على هذا الجوال كما هي.','Daily copies stop and the Google account is signed out of the app. Your data on this phone stays as it is.')+'</div>'+
      '<div class="row wrap" style="margin-top:12px"><button class="btn ghost" style="flex:1" data-fun="gdOffDel">'+L('إيقاف وحذف النسخة من Drive','Turn off and delete the Drive copy')+'</button><button class="btn" style="flex:1" data-fun="gdOff">'+L('إيقاف فقط','Turn off only')+'</button></div>',{type:'gdoff'});return}
  if(f==='gdOff'||f==='gdOffDel'){closeSheet();if(f==='gdOffDel')await gdRun(()=>window.saeyNative.gdrive.remove());await window.saeyNative.gdrive.signOut();try{localStorage.removeItem(GD_KEY)}catch(er){}
    toast(f==='gdOffDel'?L('أُوقفت النسخة التلقائية وحُذفت نسخة Drive','Automatic copy turned off and the Drive copy deleted'):L('أُوقفت النسخة التلقائية','Automatic copy turned off'));gdRefresh();return}
  // the start screen: a new phone restores straight from Drive
  if(f==='gdLand'){const who=await gdRun(()=>window.saeyNative.gdrive.signIn());if(!who)return;
    const txt=await gdRun(()=>window.saeyNative.gdrive.load());
    if(!txt){await window.saeyNative.gdrive.signOut();toast(L('لا توجد نسخة في Google Drive لهذا الحساب. اضغط «ابدأ» لتبدأ من جديد','There is no copy in Google Drive for this account. Tap Start to begin'),null,3600);return}
    let d=null;try{d=JSON.parse(txt)}catch(er){}
    if(applyBackup(d,L('تمت استعادة بياناتك من Google Drive','Your data was restored from Google Drive'))){gdPut({on:true,email:who.email||'',day:TODAY});window.scrollTo(0,0)}
    else toast(L('نسخة Drive غير صالحة','The Drive copy is not valid'));return}
  }catch(er){/* gdRun already told the user; a cancelled sign-in needs no message */}finally{gdTap=false}
});
// "حذف كل البيانات" also signs out and forgets the setting (the Drive copy itself is the user's, and stays)
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-act="wipeYes"]')&&gdCan()){try{localStorage.removeItem(GD_KEY)}catch(er){}window.saeyNative.gdrive.signOut()}},true);
