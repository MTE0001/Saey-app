// ---------- focus timer: counts minutes for items measured in minutes and logs them by itself (1.7.0) ----------
// gp-timer {id, k (day), dur (seconds), acc (seconds counted before the last start), at (ms of the last start), run}
// Only start times are stored, so it stays right while the phone sleeps or the app is closed; it ends at `dur` and never logs more.
const TM_KEY='gp-timer',TM_R=54;
let tmE=null;
function tmGet(){try{const t=JSON.parse(localStorage.getItem(TM_KEY)||'null');return t&&HB[t.id]&&t.dur>0?t:null}catch(e){return null}}
function tmPut(t){try{t?localStorage.setItem(TM_KEY,JSON.stringify(t)):localStorage.removeItem(TM_KEY)}catch(e){}ntSig=null;tmPaint();if(inApp()&&typeof nSync==='function')nSync()}
const tmSec=t=>Math.min(t.dur,Math.max(0,t.acc+(t.run?(Date.now()-t.at)/1000:0)));
const tmFmt=s=>{s=Math.max(0,Math.ceil(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s%60).padStart(2,'0')};
const tmCan=h=>h.k==='num'&&h.dir==='min'&&h.unit==='دقيقة';
const PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l10.6-6.8a.8.8 0 0 0 0-1.4L9.2 4.5A.8.8 0 0 0 8 5.2z" fill="currentColor"/></svg>',PAUSE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor"/></svg>';
// the small button in an item's row, today only and until the target is reached
const tmBtn=(h,k)=>k===TODAY&&tmCan(h)&&prog(h,k)<1?'<button class="tmb" data-fun="tmOpen" data-id="'+h.id+'" aria-label="'+L('مؤقت: ','Timer: ')+esc(h.t)+'">'+PLAY+'</button>':'';
function tmSheet(id){const t=tmGet(),h=HB[t?t.id:id];if(!h)return;tmE=h.id;
  if(!t){const left=Math.max(1,Math.round(tgt(h)-(+V(TODAY,h.id)||0))),opts=[...new Set([left,10,15,25,45,60])].filter(m=>m<=240).sort((a,b)=>a-b);
    openSheet('<h3>'+L('مؤقت: ','Timer: ')+esc(h.t)+'</h3><div class="small muted">'+L('ابدأ واترك الجوال. تُسجَّل الدقائق وحدها حين ينتهي الوقت.','Start and put the phone away. The minutes are logged by themselves when time is up.')+'</div><div class="chips tmch">'+opts.map(m=>'<button class="chip" data-fun="tmGo" data-v="'+m+'"><b class="num">'+m+'</b> '+(m===left?L('حتى الهدف','to target'):uw(m,'دقيقة'))+'</button>').join('')+'</div><div class="row"><button class="btn ghost" style="flex:1" data-s="closeInfo">'+L('إلغاء','Cancel')+'</button></div>',{type:'info'});return}
  const c=2*Math.PI*TM_R;
  openSheet('<h3 class="tmt">'+esc(h.t)+'</h3><div class="tmr" style="--tc:'+tc(h.tr)+'"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="'+TM_R+'" class="b"/><circle cx="60" cy="60" r="'+TM_R+'" class="f" stroke-dasharray="'+c.toFixed(1)+'" stroke-dashoffset="0" transform="rotate(-90 60 60)"/></svg><b class="num" id="tmT" role="timer"></b><span class="small muted" id="tmN"></span></div>'+
    '<div class="row"><button class="btn ghost" style="flex:1" data-fun="tmTog">'+(t.run?L('إيقاف مؤقت','Pause'):L('متابعة','Resume'))+'</button><button class="btn" style="flex:1" data-fun="tmEnd">'+L('إنهاء وتسجيل','Finish and log')+'</button></div><button class="btn warn full" data-fun="tmDrop">'+L('إلغاء المؤقت بلا تسجيل','Cancel without logging')+'</button>',{type:'info'});tmPaint()}
// the bar above the tabs while a timer exists, and the open sheet's clock
function tmPaint(){const t=tmGet(),app=inApp();let b=$('#tmBar');
  if(!t||!app){if(b)b.remove();document.body.classList.remove('hastm');return}
  const h=HB[t.id],s=tmSec(t),left=t.dur-s;
  if(!b){b=document.createElement('div');b.id='tmBar';document.body.appendChild(b)}
  const sig=t.id+t.run+LANG;if(b.dataset.sig!==sig){b.dataset.sig=sig;b.dir=LANG==='en'?'ltr':'rtl';b.style.setProperty('--tc',tc(h.tr));b.innerHTML='<button class="tb-m" data-fun="tmOpen" data-id="'+h.id+'"><span class="tb-n">'+esc(h.t)+'</span><b class="num"></b></button><button class="tb-p" data-fun="tmTog" aria-label="'+(t.run?L('إيقاف مؤقت','Pause'):L('متابعة','Resume'))+'">'+(t.run?PAUSE:PLAY)+'</button><i></i>'}
  document.body.classList.add('hastm');b.querySelector('b').textContent=tmFmt(left);b.querySelector('i').style.width=(s/t.dur*100).toFixed(2)+'%';
  const T=$('#tmT');if(T&&!$('#sheet').hidden){T.textContent=tmFmt(left);$('#tmN').textContent=L('من '+un(Math.round(t.dur/60),'دقيقة'),'of '+un(Math.round(t.dur/60),'دقيقة'));document.querySelector('.tmr .f').style.strokeDashoffset=(-2*Math.PI*TM_R*(1-left/t.dur)*(LANG==='en'?1:1)).toFixed(1)}}
// adds whole minutes to the day the timer started on
function tmLog(t,min){const h=HB[t.id],k=t.k;tmPut(null);if(tmE&&sheetCtx)closeSheet();tmE=null;
  if(min<1){render();toast(L('أقل من دقيقة، فلم يُسجَّل شيء','Less than a minute, so nothing was logged'),null,2400);return}
  const add=()=>setDay(k,h.id,(+V(k,h.id)||0)+min,N(k,h.id));
  if(k===cur&&editable(k)){watch(h.tr,add)}else if(editable(k)){add();toast(L('سُجّلت ','Logged ')+un(min,'دقيقة')+L(' في ',' in ')+h.t,null,3000)}}
function tmTick(){const t=tmGet();if(!t)return;if(t.run&&tmSec(t)>=t.dur&&inApp()&&!(S._held)){tmLog(t,Math.round(t.dur/60));try{sfx('day')}catch(e){}try{navigator.vibrate&&navigator.vibrate([180,90,180])}catch(e){}return}if(!document.hidden)tmPaint()}
setInterval(tmTick,1000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)tmTick()});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-fun^="tm"]');if(!b||!inApp())return;const f=b.dataset.fun,t=tmGet();
  if(f==='tmOpen'){tmSheet(b.dataset.id);return}
  if(f==='tmGo'){if(t||!tmE)return;tmPut({id:tmE,k:TODAY,dur:+b.dataset.v*60,acc:0,at:Date.now(),run:true});sfx('tick');tmSheet(tmE);return}
  if(!t)return;
  if(f==='tmTog'){tmPut(t.run?Object.assign({},t,{acc:tmSec(t),run:false}):Object.assign({},t,{at:Date.now(),run:true}));if(!$('#sheet').hidden&&$('#tmT'))tmSheet(t.id);return}
  if(f==='tmEnd'){tmLog(t,Math.floor(tmSec(t)/60));return}
  if(f==='tmDrop'){tmPut(null);tmE=null;closeSheet();render();toast(L('أُلغي المؤقت','Timer cancelled'))}});
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-act="wipeYes"]'))tmPut(null)},true);
