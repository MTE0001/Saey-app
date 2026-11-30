// ---------- motion layer: entrance on screen change, live morphing of progress, "+points" from the tap ----------
(function(){
  const RM=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
  let tapAt=null,lastKey='',lastXp=null,lastPct=null,lastDash=null,lastFill={},lastClip={},vinT=0;
  document.addEventListener('pointerdown',e=>{tapAt={x:e.clientX,y:e.clientY,t:Date.now(),el:e.target}},true);
  function burst(x,y,txt,col){
    if(RM())return;
    if(txt){const f=document.createElement('div');f.className='fx';f.style.left=x+'px';f.style.top=y+'px';f.innerHTML=txt;document.body.appendChild(f);setTimeout(()=>f.remove(),1050)}
    for(let i=0;i<7;i++){const s=document.createElement('span');s.className='spk';const a=i/7*Math.PI*2+Math.random()*.6,d=26+Math.random()*22;
      s.style.cssText='left:'+x+'px;top:'+y+'px;background:'+(col||'var(--gold)')+';--dx:'+(Math.cos(a)*d).toFixed(0)+'px;--dy:'+(Math.sin(a)*d).toFixed(0)+'px';
      document.body.appendChild(s);setTimeout(()=>s.remove(),650)}
  }
  window.sayBurst=burst;
  function keyNow(){try{return inApp()?tab+'|'+cat+'|'+(tab==='today'?cur:''):'out|'+(onb?'onb':'landing')}catch(e){return ''}}
  function snap(){
    const v=document.getElementById('view');if(!v)return;
    lastFill={};v.querySelectorAll('.item.split[data-k]').forEach(el=>{lastFill[el.dataset.k]=el.style.getPropertyValue('--p')});
    lastClip={};v.querySelectorAll('.khatam clipPath circle').forEach((c,i)=>{lastClip[i]=c.getAttribute('r')});
    const ring=v.querySelector('.star .core .ring svg circle:nth-of-type(2)');lastDash=ring?ring.getAttribute('stroke-dasharray'):null;
    const b=v.querySelector('.star .core .ring-in b.num');lastPct=b?parseInt(b.textContent,10):null;
  }
  const R=render;
  render=function(){
    const sameKey=keyNow()===lastKey;
    if(sameKey)snap();else{lastFill={};lastClip={};lastDash=null;lastPct=null}
    R.apply(this,arguments);
    const v=document.getElementById('view');if(!v)return;
    const key=keyNow(),fresh=key!==lastKey;lastKey=key;
    const userTap=tapAt&&Date.now()-tapAt.t<900;
    if(fresh&&userTap&&!RM()){
      [...v.children].forEach((c,i)=>c.style.setProperty('--i',i));
      v.classList.remove('vin');void v.offsetWidth;v.classList.add('vin');clearTimeout(vinT);vinT=setTimeout(()=>v.classList.remove('vin'),1300);
    }
    if(!fresh&&userTap&&!RM()){
      // rows: slide the fill from its old value to the new one
      v.querySelectorAll('.item.split[data-k]').forEach(el=>{const o=lastFill[el.dataset.k],n=el.style.getPropertyValue('--p');
        if(o!=null&&o!==n){el.style.setProperty('--p',o);el.getBoundingClientRect();requestAnimationFrame(()=>el.style.setProperty('--p',n));if(parseFloat(n)>=100)el.classList.add('just')}});
      // hero ring, number and star points
      const ring=v.querySelector('.star .core .ring svg circle:nth-of-type(2)');
      if(ring&&lastDash){const n=ring.getAttribute('stroke-dasharray');if(n!==lastDash){ring.style.strokeDasharray=lastDash;ring.setAttribute('stroke-opacity','1');ring.getBoundingClientRect();ring.style.transition='stroke-dasharray .8s cubic-bezier(.2,.8,.2,1)';requestAnimationFrame(()=>ring.style.strokeDasharray=n)}}
      v.querySelectorAll('.khatam clipPath circle').forEach((c,i)=>{const o=lastClip[i],n=c.getAttribute('r');if(o&&o!==n){c.style.r=o+'px';c.getBoundingClientRect();c.style.transition='r .8s cubic-bezier(.34,1.56,.64,1)';requestAnimationFrame(()=>c.style.r=n+'px')}});
      const b=v.querySelector('.star .core .ring-in b.num');
      if(b&&lastPct!=null){const to=parseInt(b.textContent,10);if(to!==lastPct){const from=lastPct,t0=performance.now();b.classList.add('pop');
        const step=t=>{const k=Math.min(1,(t-t0)/650),e=1-Math.pow(1-k,3);b.textContent=Math.round(from+(to-from)*e)+'%';if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)}}
    }
    // points earned by this tap float up from where the finger was
    try{if(inApp()){const xp=xpTotal();
      const grew=lastGrow&&Date.now()-lastGrow.t<1500&&lastGrow.g>0;
      if(lastXp!=null&&(xp>lastXp||grew)&&tapAt&&Date.now()-tapAt.t<1500){
        const host=tapAt.el&&tapAt.el.closest&&tapAt.el.closest('[style*="--tc"]');const col=host?getComputedStyle(host).getPropertyValue('--tc').trim():'';
        const h=lastGrow&&HB[lastGrow.id];
        const txt=xp>lastXp?'+'+fmtN(xp-lastXp)+' '+icon('star'):(h&&h.k==='num'?'+'+fmtN(h.inc)+' '+esc(h.unit||''):'+1');
        burst(tapAt.x,tapAt.y-8,txt,col||null);try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}tapAt=null;lastGrow=null}
      lastXp=xp}else lastXp=null}catch(e){}
  };
})();
