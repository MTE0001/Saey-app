// ---------- sound effects: synthesized on the device (water, wood, air), no audio files ----------
function sfxPref(){try{return localStorage.getItem('gp-sfx')||'all'}catch(e){return 'all'}}
const sfx=(()=>{let c=null,m=null,nb=null,tapN=0,tapAt=0;const VOL=.35;
  function ac(){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;
    if(!c){c=new A();const comp=c.createDynamicsCompressor();m=c.createGain();m.gain.value=VOL;m.connect(comp);comp.connect(c.destination);
      nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
    if(c.state==='suspended')c.resume();return c}
  function tone({f=440,f2=0,t=0,dur=.2,type='sine',g=.3,a=.005,glide=0}){const x=ac();if(!x)return;const o=x.createOscillator(),v=x.createGain(),s=x.currentTime+t+.01;
    o.type=type;o.frequency.setValueAtTime(f,s);if(f2)o.frequency.exponentialRampToValueAtTime(f2,s+(glide||dur*.6));
    v.gain.setValueAtTime(0,s);v.gain.linearRampToValueAtTime(g,s+a);v.gain.exponentialRampToValueAtTime(.0001,s+dur);o.connect(v);v.connect(m);o.start(s);o.stop(s+dur+.05)}
  function noise({t=0,dur=.1,g=.2,type='bandpass',f=1000,f2=0,q=1,a=.003}){const x=ac();if(!x)return;const src=x.createBufferSource(),fl=x.createBiquadFilter(),v=x.createGain(),s=x.currentTime+t+.01;
    src.buffer=nb;fl.type=type;fl.Q.value=q;fl.frequency.setValueAtTime(f,s);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,s+dur);
    v.gain.setValueAtTime(0,s);v.gain.linearRampToValueAtTime(g,s+a);v.gain.exponentialRampToValueAtTime(.0001,s+dur);src.connect(fl);fl.connect(v);v.connect(m);src.start(s,Math.random());src.stop(s+dur+.05)}
  const drop=(f=600,t=0,g=.35)=>tone({f,f2:f*2.6,t,dur:.16,g,a:.002,glide:.05});
  const wood=(f=1000,t=0,g=.4)=>{tone({f,t,dur:.07,g,a:.001});tone({f:f*2.4,t,dur:.03,g:g*.3,a:.001});noise({t,dur:.025,g:g*.5,f:f*1.8,q:5})};
  const air=(t=0,dur=1,g=.05)=>noise({t,dur,g,type:'lowpass',f:2500,a:dur*.35});
  const shimmer=(t=0,dur=.6,g=.035)=>noise({t,dur,g,type:'highpass',f:6000,a:dur*.3});
  const SND={
    tap:()=>{const n=Date.now();tapN=n-tapAt<1500?Math.min(tapN+1,8):0;tapAt=n;drop(560*(1+.07*tapN))},
    tick:()=>tone({f:1800,dur:.03,g:.14,a:.001}),
    pray:()=>{drop(680);drop(980,.08,.3)},
    jamaah:()=>{[600,720,860,1030,1240].forEach((f,i)=>drop(f,i*.07,.3));shimmer(.25,.7)},
    cat:()=>{noise({dur:.5,g:.2,f:400,f2:3000,q:2,a:.15});tone({f:880,t:.42,dur:.1,type:'triangle',g:.18,a:.004})},
    day:()=>{[600,750,900,1100].forEach((f,i)=>wood(f,i*.12,.35));air(.4,1.1,.07);shimmer(.45,.9)},
    bonus:()=>{drop(640);tone({f:2600,t:.06,dur:.15,g:.05});tone({f:3300,t:.11,dur:.15,g:.04})},
    undo:()=>tone({f:1100,f2:450,dur:.15,g:.25,a:.003,glide:.08}),
    page:()=>noise({dur:.3,g:.13,type:'lowpass',f:1200,a:.08})};
  const ACH={cat:1,day:1};
  sfx.log=[];window.__sfxLog=sfx.log;
  document.addEventListener('pointerdown',()=>{if(sfxPref()!=='off')try{ac()}catch(e){}},{capture:true,passive:true});
  function sfx(name,delay){const md=sfxPref();if(md==='off'||(md==='ach'&&!ACH[name])||!SND[name])return;sfx.log.push(name);
    const go=()=>{try{SND[name]()}catch(e){}};delay?setTimeout(go,delay):go()}
  return sfx})();
// which sound a saved change deserves: the action itself, then any achievement it unlocked
function sfxWatch(rec,x0,x1,d0,d1,lvl,grow){
  if(x1<x0||(x1===x0&&grow<0)){sfx('undo');return}
  if(x1>x0||grow>0){const pr=rec.find(r=>r.id==='f1'),nv=V(cur,'f1');
    if(pr){const ov=Array.isArray(pr.v)?pr.v:[];const i=Array.isArray(nv)?nv.findIndex((x,j)=>x&&x!==ov[j]):-1;sfx(i>=0&&prDec(nv[i]).j?'jamaah':'pray')}
    else if(rec.some(r=>HB[r.id]&&isOpt(HB[r.id],cur)))sfx('bonus');else sfx('tap')}
  if(!d0&&d1)sfx('day',140);else if(lvl)sfx('cat',120)}
function sfxSeg(){const v=sfxPref();return '<div class="field"><label>الأصوات</label><div class="seg" role="radiogroup" aria-label="الأصوات">'+[['all','الكل'],['ach','الإنجازات فقط'],['off','بلا صوت']].map(([k,t])=>'<button role="radio" data-sfx-set="'+k+'" aria-checked="'+(v===k)+'">'+t+'</button>').join('')+'</div><span class="small muted">«الإنجازات فقط» يصدر صوتًا عند اكتمال المسار أو اليوم، دون أصوات النقرات.</span></div>'}
function snapT(o,p){const till=(p.start&&o.start&&p.start!==o.start)?addDays(p.start,-1):addDays(TODAY,-1);const PL0={off:Object.assign({},o.off||{}),trOff:Object.assign({},o.trOff||{}),pts:Object.assign({},o.pts||{})};const H=(o.tHist||[]).map(e=>e.off?e:Object.assign({},e,PL0));if(H.some(e=>e.till>=till)){p.tHist=H;return}const t={};Object.values(HB).forEach(h=>{if(h.k!=='multi'){try{t[h.id]=tgtNow(h)}catch(e){}}});H.push(Object.assign({till,t,th:(o.dayTh?+o.dayTh:80)},PL0));p.tHist=H}
function setProfile(p,o0){const o=S.profile||o0,J=JSON.stringify;if(o&&p&&o!==p&&o.start&&(J(o.targets||{})!==J(p.targets||{})||(o.dayTh||80)!=(p.dayTh||80)||o.age!==p.age||o.sex!==p.sex||J(o.off||{})!==J(p.off||{})||J(o.trOff||{})!==J(p.trOff||{})||J(o.pts||{})!==J(p.pts||{}))){const sv=S.profile;S.profile=o;try{snapT(o,p)}finally{S.profile=sv}}S.profile=p;persist('profile',p);}
function setCfg(key,val){const p=Object.assign({},P());p.cfg=Object.assign({},p.cfg||{},{[key]:val});setProfile(p);}
