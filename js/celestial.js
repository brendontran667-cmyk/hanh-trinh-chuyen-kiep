/* Celestial Flight — original Canvas 2D ink-and-gold dragon.
   Uses one canvas, a single bounded RAF loop, no webGL, no external assets. */
(() => {
'use strict';
const root=document.documentElement;
const hero=document.querySelector('.hero-v4');
const canvas=document.getElementById('celestial-dragon');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const compact=()=>root.classList.contains('compact-motion'),economy=()=>root.classList.contains('economy-motion');
const tau=2*Math.PI, pi=Math.PI, clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const rand=(n)=>((Math.sin(n*128.31+9.5)*43758.5453)%1+1)%1;
const sections=[...document.querySelectorAll('main>section')];
const dark=['hero-v4','realm-section','final-scene','karma','chance','shop-section','closing'];
// Let the dragon follow the page without bouncing between neighboring sections.
if('IntersectionObserver' in window){
 let active=hero,switchTimer=0;
 const visibility=new Map(sections.map(s=>[s,0]));
 const choose=()=>[...visibility.entries()].sort((a,b)=>b[1]-a[1])[0];
 const moveTo=section=>{
   if(!section||section===active)return;
   active=section;active.prepend(canvas);
   canvas.classList.toggle('dragon-on-light',!dark.some(c=>active.classList.contains(c)));
   refresh();
 };
 const flight=new IntersectionObserver(entries=>{
   for(const e of entries)visibility.set(e.target,e.isIntersecting?e.intersectionRatio:0);
   const candidate=choose(),currentRatio=visibility.get(active)||0;
   if(!candidate||candidate[0]===active||candidate[1]<.16)return;
   if(currentRatio>=.08&&candidate[1]<currentRatio+.12)return;
   clearTimeout(switchTimer);
   switchTimer=setTimeout(()=>{
     const latest=choose(),activeRatio=visibility.get(active)||0;
     if(latest&&latest[0]!==active&&latest[1]>=.16&&(activeRatio<.08||latest[1]>activeRatio+.08))moveTo(latest[0]);
   },220);
 },{threshold:[.08,.16,.28,.42,.58]});
 sections.forEach(s=>flight.observe(s));
}
function decorate(section,idx){
  if(section.dataset.celestialDecorated)return;section.dataset.celestialDecorated='true';
  const veil=document.createElement('div');veil.className='celestial-veil';veil.setAttribute('aria-hidden','true');section.prepend(veil);
  if(!dark.some(c=>section.classList.contains(c)))section.classList.add('celestial-light');
  const glints=document.createElement('div');glints.className='celestial-glints';glints.setAttribute('aria-hidden','true');
  const n=economy()?3:compact()?(section.classList.contains('hero-v4')?9:5):(section.classList.contains('hero-v4')?19:section.classList.contains('celestial-light')?6:11);
  for(let i=0;i<n;i++){
    const spark=document.createElement('i'),seed=100*idx+i*7.9;
    const vars={'--sx':(rand(seed)*96+2)+'%','--sy':(rand(seed+1)*88+5)+'%','--sr':(rand(seed+2)*2.4+1.2)+'px','--st':(rand(seed+3)*7+5)+'s','--sd':(-rand(seed+4)*13)+'s'};
    for(const [k,v] of Object.entries(vars))spark.style.setProperty(k,v);
    if(i%5===0){spark.style.setProperty('--sc','#b5ffdb');spark.style.setProperty('--sg','#6eddb777')}
    glints.append(spark);
  }
  section.prepend(glints);
}
if('IntersectionObserver' in window){
 const io=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){decorate(e.target,sections.indexOf(e.target));io.unobserve(e.target)}},{rootMargin:'180px 0px'});
 sections.forEach((s,i)=>{if(s===hero)decorate(s,i);else io.observe(s)});
}else sections.forEach(decorate);
document.addEventListener('visibilitychange',()=>root.classList.toggle('celestial-hidden',document.hidden));

/* Feedback: native form endpoint; progressive enhancement opens the real Google
   form in place, with a direct link for browsers restricting third-party embeds. */
const feedback=document.querySelector('#feedback-action'),panel=document.querySelector('#feedback-panel');
if(feedback&&panel){
  const frame=panel.querySelector('iframe'),close=panel.querySelector('button');
  feedback.addEventListener('click',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return;
    e.preventDefault();
    if(panel.hidden){
      const u=new URL(feedback.href);u.searchParams.set('embedded','true');frame.src=u.href;
      panel.hidden=false;feedback.setAttribute('aria-expanded','true');
      panel.querySelector('h3').focus({preventScroll:true});
    }
    panel.scrollIntoView({block:'start',behavior:paused()?'instant':'smooth'});
  });
  close.addEventListener('click',()=>{
    if(!window.confirm('Đóng biểu mẫu? Nội dung góp ý chưa gửi có thể bị mất.'))return;
    panel.hidden=true;frame.removeAttribute('src');feedback.setAttribute('aria-expanded','false');feedback.focus();
  });
}
function paused(){return reduced.matches||root.classList.contains('m-paused')||root.classList.contains('modal-open')||document.hidden}
if(!hero||!canvas)return;
const ctx=canvas.getContext('2d',{alpha:true});
if(!ctx)return;
let w=0,h=0,dpr=1,inView=true,raf=0,last=0,clock=0.12,px=0,py=0,tx=0,ty=0;
let slowFrames=0,autoLite=false;
const low=()=>economy()||autoLite;
function resize(){
 const b=canvas.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,low()?.9:compact()?1.15:1.65);
 w=b.width;h=b.height;
 const W=Math.max(1,Math.round(w*dpr)),H=Math.max(1,Math.round(h*dpr));
 if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
 ctx.setTransform(dpr,0,0,dpr,0,0);
}
const scale=()=>clamp(Math.min(w/660,h/490),.54,1.18);
function path(t,s){
 const a=-1.35+t*.245-s*3.10;
 const wave=(.06*Math.sin(s*14-t*1.4)+.04*Math.cos(a*3+t*.43));
 const rx=w*(.295+wave*.55),ry=h*(.205+wave*.57);
 return {x:w*.505+Math.cos(a)*rx+px*.48,
         y:h*.338+Math.sin(a)*ry+Math.sin(s*9+t*.84)*h*.026+py*.48};
}
function pts(t){
 const nodes=[],sz=scale(),N=low()?42:compact()?60:84;
 for(let i=0;i<=N;i++){
   const s=i/N,p=path(t,s),prev=path(t,s-.002),next=path(t,s+.002);
   const dx=prev.x-next.x,dy=prev.y-next.y,d=Math.hypot(dx,dy)||1;
   const r=sz*(18*Math.pow(1-s,.64)*(1-.14*Math.sin(s*3.1))+.65);
   nodes.push({s,x:p.x,y:p.y,dx:dx/d,dy:dy/d,nx:-dy/d,ny:dx/d,r});
 }
 return nodes;
}
function point(p,side=1,k=1){return [p.x+p.nx*p.r*side*k,p.y+p.ny*p.r*side*k]}
function outline(nodes,edge=1){
 ctx.beginPath();for(let i=0;i<nodes.length;i++){const p=point(nodes[i],edge);i?ctx.lineTo(...p):ctx.moveTo(...p);}
}
function fillStroke(fill,stroke,l=1){ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=l;ctx.stroke()}
function limb(n,side,t,sz){
 ctx.save();ctx.translate(n.x,n.y);ctx.rotate(Math.atan2(n.dy,n.dx));ctx.scale(sz,sz*side);
 const flex=Math.sin(t*1.5+n.s*9)*6;
 ctx.lineJoin='round';ctx.lineCap='round';
 ctx.beginPath();ctx.moveTo(-8,3);ctx.bezierCurveTo(-6,13,12,12,9,23);ctx.quadraticCurveTo(3,31,-10,33+flex);ctx.lineTo(-21,39+flex);ctx.lineTo(-17,31+flex);ctx.lineTo(-24,30+flex);ctx.lineTo(-17,25+flex);ctx.lineTo(-10,26+flex);ctx.quadraticCurveTo(-1,22,-3,14);ctx.closePath();fillStroke('#274d3f','#e8c17b',1.25);
 ctx.beginPath();ctx.moveTo(-12,28+flex);ctx.lineTo(-20,35+flex);ctx.moveTo(-16,25+flex);ctx.lineTo(-24,30+flex);ctx.strokeStyle='#fff0bc';ctx.lineWidth=1.05;ctx.stroke();ctx.restore();
}
function horn(x,y,mirror,t){
 ctx.save();ctx.translate(x,y);ctx.scale(1,mirror);
 ctx.beginPath();ctx.moveTo(-6,1);ctx.quadraticCurveTo(-20,-6,-25,-25);ctx.quadraticCurveTo(-40,-36,-35,-46);ctx.quadraticCurveTo(-25,-34,-16,-30);ctx.quadraticCurveTo(-20,-43,-11,-50);ctx.quadraticCurveTo(-11,-36,-2,-26);ctx.quadraticCurveTo(0,-37,9,-41);ctx.quadraticCurveTo(4,-29,7,-20);ctx.quadraticCurveTo(10,-9,5,2);ctx.closePath();
 fillStroke('#b18543','#ffda93',1.25);
 ctx.beginPath();ctx.moveTo(-1,-3);ctx.quadraticCurveTo(-7,-16,-11,-26);ctx.strokeStyle='#ffeabd99';ctx.lineWidth=.8;ctx.stroke();ctx.restore();
}
function head(n,t,sz){
 ctx.save();ctx.translate(n.x,n.y);ctx.rotate(Math.atan2(n.dy,n.dx));ctx.scale(sz,sz);
 ctx.lineJoin='round';ctx.lineCap='round';
 // Antler crown.
 ctx.globalAlpha=.82;horn(-10,-9,1,t);horn(-19,8,-.62,t);ctx.globalAlpha=1;
 // Flame-shaped dark mane, separately flowing locks.
 for(let i=0;i<7;i++){
   const a=-1.42+i*.47,yy=Math.sin(a)*22,xx=-18+Math.cos(a)*3;
   const flick=6*Math.sin(t*2.2+i*.83);
   ctx.beginPath();ctx.moveTo(-8,yy*.65);ctx.bezierCurveTo(xx-13,yy*1.1,xx-28,yy*1.68+flick,xx-43,yy*1.15+flick);ctx.quadraticCurveTo(xx-22,yy*.28,xx-11,yy*.58);ctx.closePath();
   fillStroke(i%2?'#255849':'#2e493d','#c9a15d',.95);
 }
 // Flowing chin beard.
 ctx.beginPath();ctx.moveTo(14,8);ctx.bezierCurveTo(3,25,-7,31,-26,37+Math.sin(t*2)*4);ctx.quadraticCurveTo(-13,23,-14,12);ctx.closePath();fillStroke('#668f6c','#e7c785',1.15);
 // Head silhouette and highlighted muzzle.
 const skin=ctx.createLinearGradient(-26,-18,30,16);skin.addColorStop(0,'#547b5c');skin.addColorStop(.44,'#2c6b59');skin.addColorStop(.72,'#c89c55');skin.addColorStop(1,'#e2b975');
 ctx.beginPath();ctx.moveTo(-26,12);ctx.bezierCurveTo(-31,2,-24,-18,-7,-21);ctx.quadraticCurveTo(2,-23,8,-15);ctx.quadraticCurveTo(17,-13,21,-9);ctx.lineTo(35,-11);ctx.quadraticCurveTo(43,-9,42,-3);ctx.lineTo(38,5);ctx.quadraticCurveTo(26,6,19,5);ctx.lineTo(30,13);ctx.quadraticCurveTo(21,20,8,14);ctx.quadraticCurveTo(-4,19,-13,14);ctx.closePath();
 fillStroke(skin,'#edc77a',1.65);
 // Brow, eye, cheek and jaw.
 ctx.beginPath();ctx.moveTo(-6,-11);ctx.quadraticCurveTo(8,-21,18,-8);ctx.quadraticCurveTo(9,-6,3,-3);ctx.closePath();fillStroke('#e0b362','#ad813d',.9);
 ctx.beginPath();ctx.ellipse(7,-8,4.9,2.7,-.2,0,tau);ctx.fillStyle='#fff3b4';ctx.fill();ctx.fillStyle='#12352c';ctx.beginPath();ctx.ellipse(8,-8,1.65,2.6,0,0,tau);ctx.fill();
 ctx.shadowColor='#ffd879';ctx.shadowBlur=8;ctx.fillStyle='#fff5c2';ctx.beginPath();ctx.arc(9,-8.7,.95,0,tau);ctx.fill();ctx.shadowBlur=0;
 ctx.beginPath();ctx.moveTo(15,2);ctx.bezierCurveTo(22,3,28,4,38,0);ctx.lineTo(39,4);ctx.bezierCurveTo(30,6,25,7,21,6);ctx.strokeStyle='#25352b';ctx.lineWidth=1.35;ctx.stroke();
 ctx.fillStyle='#354635';ctx.beginPath();ctx.ellipse(34,-6,2.5,1.4,-.25,0,tau);ctx.fill();
 ctx.fillStyle='#ffecc0';ctx.beginPath();ctx.moveTo(25,5);ctx.lineTo(26,10);ctx.lineTo(29,6);ctx.closePath();ctx.fill();
 ctx.strokeStyle='#f5cd82b5';ctx.lineWidth=.85;
 for(let i=0;i<4;i++){ctx.beginPath();ctx.arc(-15+i*4,5+i*.3,4.5,-1.12,1.1);ctx.stroke()}
 // Two luminous whiskers trace fluid paths.
 for(let i=0;i<2;i++){
  const dir=i?1:-1,fl=Math.sin(t*1.9+i)*9;
  ctx.beginPath();ctx.moveTo(33,dir*2);ctx.bezierCurveTo(51,dir*6,62,dir*23+fl,78,dir*21+fl);ctx.quadraticCurveTo(94,dir*20+fl,85,dir*37+fl);
  ctx.shadowColor='#f8d88b';ctx.shadowBlur=8;ctx.strokeStyle=i?'#e4b86c':'#ffe7a7';ctx.lineWidth=1.25;ctx.stroke();
 }
 ctx.shadowBlur=0;ctx.restore();
}
function tail(n,t,sz){
 ctx.save();ctx.translate(n.x,n.y);ctx.rotate(Math.atan2(n.dy,n.dx));ctx.scale(sz,sz);
 ctx.beginPath();ctx.moveTo(5,-1);ctx.bezierCurveTo(-5,-5,-21,-13,-32,-19+Math.sin(t*2)*4);ctx.bezierCurveTo(-26,-12,-35,-9,-46,-16);ctx.bezierCurveTo(-38,-4,-39,-1,-52,5);ctx.bezierCurveTo(-34,3,-26,10,-32,18);ctx.bezierCurveTo(-21,7,-7,5,5,1);ctx.closePath();
 fillStroke('#49775c','#eac079',1.1);
 ctx.beginPath();ctx.moveTo(3,0);ctx.quadraticCurveTo(-20,-1,-41,3);ctx.moveTo(-8,-2);ctx.quadraticCurveTo(-23,-5,-34,-13);ctx.strokeStyle='#f2cb8599';ctx.lineWidth=.8;ctx.stroke();ctx.restore();
}
function dragon(t){
 if(w<10||h<10)return;
 const ns=pts(t),sz=scale();
 ctx.save();ctx.globalAlpha=.83;ctx.lineCap='round';ctx.lineJoin='round';
 // Broad, subtle luminous aura following the body (not a giant solid glow).
 ctx.beginPath();ns.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));
 ctx.strokeStyle='#d7b26324';ctx.shadowColor='#d3b767b0';ctx.shadowBlur=low()?0:compact()?5*sz:18*sz;ctx.lineWidth=29*sz;ctx.stroke();ctx.shadowBlur=0;
 // Limbs and back crest behind body.
 const joint=f=>ns[Math.floor((ns.length-1)*f)];
 limb(joint(.20),-1,t,sz*.84);limb(joint(.63),-1,t,sz*.72);
 for(let i=4;i<ns.length-8;i+=5){
  const p=ns[i],q=ns[Math.min(i+4,ns.length-1)],a=point(p,-1,.91),b=point(q,-1,.93);
  ctx.beginPath();ctx.moveTo(...a);ctx.quadraticCurveTo(p.x-p.nx*(p.r+sz*(9+3*Math.sin(t*1.4+i*.3)))-p.dx*7*sz,p.y-p.ny*(p.r+sz*(9+3*Math.sin(t*1.4+i*.3)))-p.dy*7*sz,...b);ctx.closePath();fillStroke('#c3a05a','#f5d28d99',.65*sz);
 }
 const gr=ctx.createLinearGradient(w*.16,h*.18,w*.86,h*.63);
 gr.addColorStop(0,'#163b30');gr.addColorStop(.28,'#366e53');gr.addColorStop(.55,'#7c9d68');gr.addColorStop(.8,'#99773f');gr.addColorStop(1,'#3e6753');
 ctx.beginPath();ns.forEach((p,i)=>{const a=point(p,-1);i?ctx.lineTo(...a):ctx.moveTo(...a)});for(let i=ns.length-1;i>=0;i--)ctx.lineTo(...point(ns[i],1));ctx.closePath();
 ctx.fillStyle=gr;ctx.fill();ctx.strokeStyle='#edc886';ctx.lineWidth=1.55*sz;ctx.stroke();
 // Scales are drawn within the live ribbon silhouette.
 ctx.save();ctx.clip();
 const nscale=compact()||low()?3:4;
 for(let i=1;i<ns.length-2;i+=2){
  const p=ns[i],szr=p.r;
  if(szr<2)continue;
  ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(p.dy,p.dx));ctx.lineWidth=.7*sz;
  for(let j=0;j<nscale;j++){
    const y=(j-(nscale-1)/2)*szr*.48+((i%4===1)?szr*.12:0);
    const r=Math.max(1.8,szr*.29);
    ctx.beginPath();ctx.moveTo(-r*.36,y-r);ctx.quadraticCurveTo(-r*1.33,y,-r*.36,y+r);
    ctx.strokeStyle=(i+j)%3===0?'#f1d28b88':'#112f2b77';ctx.stroke();
   }
  ctx.restore();
 }
 // Belly band, a warm ribbon at the lower side.
 ctx.beginPath();ns.forEach((p,i)=>{const v=point(p,1,.54);i?ctx.lineTo(...v):ctx.moveTo(...v)});for(let i=ns.length-1;i>=0;i--)ctx.lineTo(...point(ns[i],1,.92));ctx.closePath();ctx.fillStyle='#d2ab6e77';ctx.fill();
 ctx.restore();
 outline(ns,-1);ctx.strokeStyle='#ffdf9bb0';ctx.lineWidth=.6*sz;ctx.stroke();
 limb(joint(.26),1,t,sz*.95);limb(joint(.58),1,t,sz*.85);
 tail(ns[ns.length-1],t,sz);head(ns[0],t,sz);
 ctx.restore();
 // Gold-green wisps released along the route; small light particles, not UI.
 for(let k=0;k<(low()?5:compact()?9:20);k++){
  const phase=(t*.095+rand(9+k*12))%1,j=Math.floor(rand(17+k*13)*(ns.length-1)),p=ns[j];
  const alpha=Math.sin(phase*pi)*.76;
  const drift=(phase*38+7)*sz,theta=rand(k*4+44)*tau;
  const x=p.x+Math.cos(theta)*drift,y=p.y+Math.sin(theta)*drift-phase*24;
  const r=(.7+rand(k*2+14)*1.6)*sz;
  ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle=k%4===0?'#b9ffce':'#ffe8a6';ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=compact()||low()?0:7*sz;
  ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();ctx.restore();
 }
}
function paint(){ctx.clearRect(0,0,w,h);dragon(clock);}
function animate(now){
 raf=0;if(!inView||paused()){last=0;return}
 const interval=low()?50:compact()?32:0;
 if(last&&now-last<interval-3){raf=requestAnimationFrame(animate);return}
 const delta=last?clamp((now-last)/1000,0,.12):0;last=now;clock+=delta;
 px+=(tx-px)*.055;py+=(ty-py)*.055;
 const start=performance.now();paint();
 // If the actual canvas rendering becomes expensive, lower its resolution/details.
 if(!autoLite){
  slowFrames=performance.now()-start>(compact()?9:13)?slowFrames+1:Math.max(0,slowFrames-1);
  if(slowFrames>=6){autoLite=true;resize()}
 }
 raf=requestAnimationFrame(animate);
}
function refresh(){
 if(!inView||document.hidden){if(raf)cancelAnimationFrame(raf);raf=0;last=0;return;}
 resize();
 if(paused()){if(raf)cancelAnimationFrame(raf);raf=0;last=0;paint();return;}
 if(!raf){last=0;raf=requestAnimationFrame(animate)}
}
if('IntersectionObserver'in window)new IntersectionObserver(es=>{inView=es[0].isIntersecting;refresh()},{threshold:.015}).observe(canvas);
if('ResizeObserver'in window)new ResizeObserver(refresh).observe(canvas);else addEventListener('resize',refresh,{passive:true});
new MutationObserver(refresh).observe(root,{attributes:true,attributeFilter:['class']});
document.addEventListener('visibilitychange',refresh);reduced.addEventListener?.('change',refresh);
let touchPointer=null;
const followPointer=e=>{
 if(paused())return;
 if(e.pointerType==='touch'&&touchPointer!==e.pointerId)return;
 const b=canvas.getBoundingClientRect();
 tx=clamp((e.clientX-b.left-b.width/2)*.022,-13,13);
 ty=clamp((e.clientY-b.top-b.height/2)*.022,-13,13);
};
document.addEventListener('pointermove',followPointer,{passive:true});
document.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch'||e.pointerType==='pen')touchPointer=e.pointerId;
 followPointer(e);
},{passive:true});
const releasePointer=e=>{
 if(e.pointerId!==touchPointer&&e.pointerType==='touch')return;
 if(e.pointerType==='touch'||e.pointerType==='pen')touchPointer=null;
 tx=ty=0;
};
document.addEventListener('pointerup',releasePointer,{passive:true});
document.addEventListener('pointercancel',releasePointer,{passive:true});
refresh();
})();
