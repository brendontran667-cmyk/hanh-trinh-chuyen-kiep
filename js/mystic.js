/* V5.1 Mystic Motion — lightweight Canvas 2D, no dependencies or 3D models. */
(() => {
'use strict';
const root=document.documentElement, $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>Array.from(p.querySelectorAll(s));
const q=matchMedia('(prefers-reduced-motion: reduce)'), fine=matchMedia('(hover:hover) and (pointer:fine)');
const paused=()=>q.matches||root.classList.contains('m-paused')||document.hidden;
const compact=()=>root.classList.contains('compact-motion'),economy=()=>root.classList.contains('economy-motion');
const key=s=>(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').trim();
const P={
 gold:{rgb:'245,206,119',form:'star',orbit:'sun',n:51,life:1650},
 fire:{rgb:'244,113,55',form:'ember',orbit:'flame',n:62,life:1680},
 water:{rgb:'89,202,225',form:'drop',orbit:'wave',n:48,life:1850},
 wood:{rgb:'115,203,127',form:'leaf',orbit:'vine',n:42,life:1850},
 metal:{rgb:'193,220,232',form:'spark',orbit:'metal',n:42,life:1520},
 earth:{rgb:'212,160,92',form:'stone',orbit:'earth',n:43,life:1750},
 shadow:{rgb:'186,122,220',form:'shadow',orbit:'vortex',n:50,life:1720},
 dragon:{rgb:'234,185,83',form:'spark',orbit:'dragon',n:65,life:1950},
 shield:{rgb:'110,214,179',form:'star',orbit:'shield',n:35,life:1600},
 lotus:{rgb:'241,181,203',form:'petal',orbit:'lotus',n:43,life:1820},
 storm:{rgb:'154,180,249',form:'drop',orbit:'storm',n:38,life:1620},
 fate:{rgb:'214,161,227',form:'star',orbit:'fate',n:42,life:1700},
 time:{rgb:'224,183,129',form:'sand',orbit:'time',n:52,life:1800},
 duality:{rgb:'112,223,203',form:'star',orbit:'dual',n:45,life:1760},
 greed:{rgb:'239,154,78',form:'coin',orbit:'greed',n:44,life:1640},
 enlighten:{rgb:'255,220,147',form:'star',orbit:'lotus',n:72,life:2100},
 five:{rgb:'236,201,130',form:'star',orbit:'five',colors:['193,220,232','115,203,127','89,202,225','244,113,55','212,160,92'],n:60,life:1950},
 fortune:{rgb:'255,219,138',form:'coin',orbit:'sun',n:51,life:1740},
 blessing:{rgb:'248,174,192',form:'petal',orbit:'dual',n:47,life:1860},
 thread:{rgb:'215,141,196',form:'spark',orbit:'thread',n:44,life:1800},
 insight:{rgb:'211,233,185',form:'star',orbit:'insight',n:50,life:1900}
};
const cards={
 'phuoc':'gold','nghiep':'shadow','bao ve':'shield','tu si':'lotus','ngu hanh':'five','an rong':'dragon',
 'kim':'metal','moc':'wood','thuy':'water','hoa':'fire','tho':'earth',
 'quy nhan':'fortune','phuc duc':'blessing','thien tai':'storm','nghiep duyen':'thread','nhan duyen':'duality',
 'khai sang':'insight','tham vong':'greed','vo thuong':'time','cuu do':'duality','mat sau co duyen':'fate',
 'dia nguc':'fire','nga quy':'shadow','suc sanh':'earth','nguoi':'wood','a tu la':'dragon','troi':'water','phat':'enlighten'
};
const spellFor=t=>cards[key(t)]||(/^mau oan han/.test(key(t))?'shadow':'');
const preset=t=>P[t]||P.gold;
const rng=(a,b)=>a+Math.random()*(b-a);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const TAU=Math.PI*2;
function rgba(rgb,a){return 'rgba('+rgb+','+clamp(a,0,1)+')'}
function decorateRing(cls){const n=document.createElement('div');n.className=cls;n.setAttribute('aria-hidden','true');for(let i=0;i<8;i++){const petal=document.createElement('i');petal.style.setProperty('--i',i);n.append(petal)}return n}
/* The scenes have distinct, original artwork and low-cost ambient motifs. */
const scenicSections=$$('main > section');
const darkPassages=new Set(['hero-v4','realm-section','final-scene','karma','chance','closing','shop-section']);
function decorateScene(section){
 if(section.dataset.mysticDecorated)return;section.dataset.mysticDecorated='true';
 const name=[...section.classList][0],dark=darkPassages.has(name);
 if(!['hero-v4','final-scene','closing'].includes(name)){const bg=document.createElement('div');bg.className='mystic-landscape';bg.setAttribute('aria-hidden','true');section.prepend(bg)}
 if(name!=='hero-v4'){const seam=document.createElement('div');seam.className='mystic-seam';seam.setAttribute('aria-hidden','true');section.prepend(seam)}
 if(name!=='closing')section.prepend(decorateRing('mystic-mandala'));
 if(dark&&!compact()&&!economy()){
  const layer=document.createElement('div');layer.className='mystic-mist';layer.setAttribute('aria-hidden','true');
  for(let i=0;i<13;i++){const p=document.createElement('i');p.style.setProperty('--x',rng(4,96)+'%');p.style.setProperty('--y',rng(10,90)+'%');p.style.setProperty('--s',rng(1.5,3.5)+'px');p.style.setProperty('--t',rng(7,14)+'s');p.style.setProperty('--d',rng(-10,0)+'s');layer.append(p)}
  section.prepend(layer)
 }
}
if('IntersectionObserver' in window){
 const prepare=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){decorateScene(e.target);prepare.unobserve(e.target)}},{rootMargin:'240px 0px'});
 scenicSections.forEach(s=>{if(s.classList.contains('hero-v4'))decorateScene(s);else prepare.observe(s)});
 const io=new IntersectionObserver(entries=>entries.forEach(e=>{
  e.target.classList.toggle('mystic-dormant',!e.isIntersecting);
  if(e.isIntersecting)e.target.classList.add('mystic-arrived')
 }),{threshold:0.005,rootMargin:'0px 0px 65px 0px'});
 scenicSections.forEach(s=>{s.classList.add('mystic-dormant');io.observe(s)});
}else scenicSections.forEach(s=>{decorateScene(s);s.classList.add('mystic-arrived')});
for(const e of $$('.realm-feature,.conditions,.block-points,.karma-panel,.setup,.simulator,.product-visual,.contents-visual'))e.classList.add('ritual-frame');
/* Add presentation plates without altering catalogue data or keyboard semantics. */
const items=$$('.catalog-card,.element,.chance-card,.rnode');
for(const item of items){
 const img=$('.card-img',item),title=$('h3',item)?.textContent||img?.alt;
 if(!img)continue;item.dataset.spell=spellFor(title)||'gold';
 if(item.matches('.catalog-card,.chance-card')){
  const plate=document.createElement('div');plate.className='spell-display';img.before(plate);plate.append(img)
 }else if(item.matches('.element'))$('.element-art',item)?.classList.add('spell-display');
 const plate=$('.spell-display',item);
 if(plate){const circle=document.createElement('div');circle.className='mystic-circle';circle.setAttribute('aria-hidden','true');plate.prepend(circle)}
}
/* A single bounded effect field for hover/realm/simulator plus one in the native dialog.
   Each cast uses normalized coordinates to keep particles attached to the animated card. */
class Field{
 constructor(canvas){this.el=canvas;this.ctx=canvas.getContext('2d',{alpha:true});this.raf=0;this.castData=null;this.w=0;this.h=0;this.lastPaint=0}
 stop(){if(this.raf)cancelAnimationFrame(this.raf);this.raf=0;this.castData=null;if(this.ctx)this.ctx.clearRect(0,0,this.w,this.h)}
 cast(target,type,mode='full'){
  if(!this.ctx||paused()||!target?.isConnected)return;
  this.stop();
  const p=preset(type),small=mode==='hover',mobile=compact(),n=Math.max(12,Math.round(p.n*(economy()?.30:small?.43:mobile?.46:1)));
  const parts=Array.from({length:n},(_,i)=>({a:rng(0,TAU),r:rng(.63,1.2),v:rng(.65,1.55),z:rng(.45,1.3),sz:rng(1.1,3.9)*(small?.75:1),delay:rng(0,.26),phase:rng(0,TAU),spin:rng(-5,5),id:i}));
  this.lastPaint=0;this.castData={target,p,type,mode,parts,start:performance.now(),duration:small?850:mode==='scene'?1450:compact()?p.life+300:p.life+1050};
  this.raf=requestAnimationFrame(t=>this.frame(t))
 }
 resize(){
  const b=this.el.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,economy()?.8:compact()?1:1.5);
  if(b.width<=0||b.height<=0)return null;
  const w=Math.round(b.width*d),h=Math.round(b.height*d);
  if(this.el.width!==w||this.el.height!==h){this.el.width=w;this.el.height=h;this.ctx.setTransform(d,0,0,d,0,0)}
  this.w=b.width;this.h=b.height;return b
 }
 frame(now){
  this.raf=0;const d=this.castData;if(!d||paused()||!d.target.isConnected){this.stop();return}
  const interval=economy()?50:compact()?32:0;
  if(interval&&now-this.lastPaint<interval-3){this.raf=requestAnimationFrame(ts=>this.frame(ts));return}
  this.lastPaint=now;const rect=this.resize();if(!rect){this.stop();return}
  const elapsed=now-d.start,t=elapsed/d.duration;if(t>=1){this.stop();return}
  const box=d.target.getBoundingClientRect(),x=box.left+box.width/2-rect.left,y=box.top+box.height/2-rect.top;
  if(box.bottom<0||box.top>innerHeight||box.right<0||box.left>innerWidth){this.stop();return}
  const ctx=this.ctx,rx=Math.max(39,box.width*.57),ry=Math.max(45,box.height*.52),fade=Math.pow(Math.sin(Math.PI*clamp(t,0,1)),.68);
  ctx.clearRect(0,0,this.w,this.h);
  ctx.save();ctx.translate(x,y);ctx.globalCompositeOperation='lighter';
  this.rings(ctx,d,t,rx,ry,fade);
  for(const p of d.parts)this.particle(ctx,d,p,t,rx,ry);
  ctx.restore();
  this.raf=requestAnimationFrame(ts=>this.frame(ts))
 }
 ring(ctx,rx,ry,alpha,rgb,width=1,start=0,end=TAU,rotation=0){
  ctx.beginPath();ctx.ellipse(0,0,Math.max(1,rx),Math.max(1,ry),rotation,start,end);ctx.strokeStyle=rgba(rgb,alpha);ctx.lineWidth=width;ctx.stroke()
 }
 polygon(ctx,rx,ry,count,a,alpha,rgb){
  ctx.beginPath();for(let j=0;j<=count;j++){const theta=a+j*TAU/count;const x=rx*Math.cos(theta),y=ry*Math.sin(theta);j?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.strokeStyle=rgba(rgb,alpha);ctx.lineWidth=1.15;ctx.stroke()
 }
 rings(ctx,d,t,rx,ry,fade){
  const {p,mode}=d,rgb=p.rgb,small=mode==='hover',s=small?.67:1,amp=small?.54:1;
  const f=fade*amp,rot=t*TAU*.4;
  ctx.shadowColor=rgba(rgb,.7);ctx.shadowBlur=economy()?0:compact()?3:small?6:17;
  const rr=(mul=1,alpha=.5,width=1,start=0,end=TAU,angle=0)=>this.ring(ctx,rx*mul,ry*mul,alpha*f,rgb,width,start,end,angle);
  // Distinct motion language for each type. Lines are fine, away from card copy.
  switch(p.orbit){
   case 'wave':
    for(let j=0;j<4;j++){const a=(t*1.2+j*.23)%1;rr(.9+a*.58,(1-a)*.74,1.6,rot+j*.6,rot+j*.6+Math.PI*1.5)}break;
   case 'flame':
    for(let j=0;j<6;j++){const a=rot+j*TAU/6;ctx.beginPath();ctx.moveTo(Math.cos(a)*rx*.96,Math.sin(a)*ry*.91);ctx.quadraticCurveTo(Math.cos(a+.23)*rx*1.32,Math.sin(a+.23)*ry*1.12-20*s,Math.cos(a+.42)*rx*1.12,Math.sin(a+.42)*ry*1.14-43*s);ctx.strokeStyle=rgba(rgb,f*.66);ctx.lineWidth=1.9;ctx.stroke()}rr(1.05,.5,2,rot,rot+Math.PI*1.6);break;
   case 'vine':
    for(let j=0;j<3;j++){const a=rot+j*TAU/3;rr(1.1+j*.07,.5,1.2,a,a+Math.PI*.83,.22);this.ring(ctx,rx*.88,ry*1.2,f*.33,rgb,1,a,a+Math.PI*.5,-.26)}break;
   case 'metal':case 'shield':
    this.polygon(ctx,rx*(1.15+t*.2),ry*(1.11+t*.2),p.orbit==='shield'?6:8,rot,f*.87,rgb);
    this.polygon(ctx,rx*1.02,ry*1.03,p.orbit==='shield'?6:4,-rot,f*.48,rgb);rr(1.24,.48,1);break;
   case 'earth':
    this.polygon(ctx,rx*(1.04+t*.28),ry*(1.02+t*.21),5,-rot*.65,.65*f,rgb);rr(1+t*.3,.45,1,0,TAU);break;
   case 'vortex':
    for(let j=0;j<3;j++)rr(.97+j*.14,.75-j*.19,2,rot*2+j*2,rot*2+j*2+Math.PI*1.15,-.3+j*.3);break;
   case 'dragon':
    // Two serpentine trails wrap around the artwork without obscuring its face.
    for(let j=0;j<2;j++){ctx.beginPath();for(let i=0;i<90;i++){const a=rot*1.5+i/89*Math.PI*1.7+j*Math.PI,r=1.02+Math.sin(i/89*TAU*2.3)*.085;const px=Math.cos(a)*rx*r,py=Math.sin(a)*ry*r;i?ctx.lineTo(px,py):ctx.moveTo(px,py)}ctx.strokeStyle=rgba(rgb,f*(j?.48:.9));ctx.lineWidth=j?1.5:3;ctx.stroke()}rr(1.25,.4,1);break;
   case 'lotus':
    for(let j=0;j<8;j++){const a=j*TAU/8+rot*.3;ctx.beginPath();ctx.moveTo(Math.cos(a-.18)*rx,Math.sin(a-.18)*ry);ctx.quadraticCurveTo(Math.cos(a)*rx*1.49,Math.sin(a)*ry*1.49,Math.cos(a+.18)*rx,Math.sin(a+.18)*ry);ctx.strokeStyle=rgba(rgb,f*.68);ctx.lineWidth=1.2;ctx.stroke()}rr(1.14,.58,1.1);break;
   case 'storm':
    for(let j=0;j<4;j++){const a=j*Math.PI/2+.4;ctx.beginPath();for(let i=0;i<6;i++){const r=.86+i*.105,theta=a+Math.sin(i*4.9+j*2.1)*.11,px=Math.cos(theta)*rx*r,py=Math.sin(theta)*ry*r;i?ctx.lineTo(px,py):ctx.moveTo(px,py)}ctx.strokeStyle=rgba(rgb,f*.75*(.65+.35*Math.sin(t*15+j)));ctx.lineWidth=1.8;ctx.stroke()}rr(1.1,.35,1,rot,rot+Math.PI);break;
   case 'time':
    rr(1.18,.65,1);for(let j=0;j<12;j++){const a=j*TAU/12-rot;ctx.beginPath();ctx.moveTo(Math.cos(a)*rx*1.12,Math.sin(a)*ry*1.12);ctx.lineTo(Math.cos(a)*rx*1.23,Math.sin(a)*ry*1.23);ctx.lineWidth=1.2;ctx.strokeStyle=rgba(rgb,f*.76);ctx.stroke()}break;
   case 'dual':
    rr(1.09,.75,1.3,rot,rot+Math.PI*1.1,.35);rr(1.14,.6,1.3,-rot,-rot+Math.PI*1.1,-.35);break;
   case 'greed':
    rr(1.08,.7,1.4);this.polygon(ctx,rx*1.28,ry*1.23,4,rot,f*.7,rgb);break;
   case 'five':
    for(let j=0;j<5;j++){const a=rot+j*TAU/5;this.ring(ctx,rx*1.18,ry*1.15,f*.9,p.colors[j],2.5,a,a+TAU/5-.13)}rr(1.02,.46,1);break;
   case 'thread':
    for(let j=0;j<2;j++){const a=rot+j*Math.PI;ctx.beginPath();ctx.moveTo(Math.cos(a)*rx*1.19,Math.sin(a)*ry*1.15);ctx.bezierCurveTo(-rx*1.2,-ry*.3,rx*1.3,ry*.35,Math.cos(a+Math.PI)*rx*1.19,Math.sin(a+Math.PI)*ry*1.15);ctx.strokeStyle=rgba(rgb,f*.54);ctx.lineWidth=1.7;ctx.stroke()}rr(1.18,.33,1);break;
   case 'insight':
    for(let j=0;j<3;j++)rr(.91+t*.24+j*.16,(.66-j*.15),1.1,rot+j*.8,rot+j*.8+TAU*.84);break;
   case 'fate':
    for(let j=0;j<5;j++)rr(1.06+j*.025,.55,1,rot+j*TAU/5,rot+j*TAU/5+.57,.17);break;
   default:
    rr(1.02+t*.25,.75,1.6);rr(.92+t*.42,.42,1);for(let j=0;j<10;j++){const a=j*TAU/10+rot;ctx.beginPath();ctx.moveTo(Math.cos(a)*rx*1.05,Math.sin(a)*ry*1.05);ctx.lineTo(Math.cos(a)*rx*1.26,Math.sin(a)*ry*1.26);ctx.strokeStyle=rgba(rgb,f*.53);ctx.lineWidth=1.1;ctx.stroke()}break;
  }
  ctx.shadowBlur=0
 }
 particle(ctx,d,p,t,rx,ry){
  const u=(t-p.delay)/(1-p.delay);if(u<=0||u>=1)return;
  const form=d.p.form,rgb=d.p.colors?d.p.colors[p.id%d.p.colors.length]:d.p.rgb,hover=d.mode==='hover',life=Math.sin(Math.PI*u),a=p.a+(d.p.orbit==='vortex'?u*3.4:form==='leaf'?u*1.8:u*.55)*p.v,
  expansion=.83+u*(hover?.3:.57)*p.v,r=p.r*expansion;
  let x=Math.cos(a)*rx*r,y=Math.sin(a)*ry*r;
  if(['ember','shadow','spark','star'].includes(form))y-=u*ry*.3*p.z;
  if(form==='drop'||form==='sand'||form==='stone')y+=u*ry*.48*p.z;
  if(form==='leaf')x+=Math.sin(u*TAU+p.phase)*rx*.08;
  const sz=p.sz*(.75+.45*life),alpha=Math.pow(life,.65)*(hover?.72:.98);
  ctx.save();ctx.translate(x,y);ctx.rotate(p.phase+p.spin*u);ctx.fillStyle=rgba(rgb,alpha);ctx.strokeStyle=rgba(rgb,alpha);ctx.lineWidth=1;
  if(!hover){ctx.shadowColor=rgba(rgb,.8);ctx.shadowBlur=compact()||economy()?0:form==='shadow'?13:5}
  switch(form){
   case 'leaf':case 'petal':
    ctx.beginPath();ctx.moveTo(0,-sz*2);ctx.quadraticCurveTo(sz*1.5,-sz*.15,0,sz*2);ctx.quadraticCurveTo(-sz*1.5,0,0,-sz*2);ctx.fill();break;
   case 'stone':
    ctx.beginPath();ctx.moveTo(-sz,-sz*.6);ctx.lineTo(sz*.7,-sz*1.2);ctx.lineTo(sz*1.3,sz*.4);ctx.lineTo(-sz*.2,sz*1.2);ctx.closePath();ctx.fill();break;
   case 'drop':
    ctx.beginPath();ctx.ellipse(0,0,sz*.7,sz*1.6,0,0,TAU);ctx.fill();break;
   case 'spark':
    ctx.beginPath();ctx.moveTo(0,sz*2.6);ctx.lineTo(0,-sz*2.6);ctx.stroke();break;
   case 'star':
    ctx.beginPath();ctx.moveTo(0,-sz*2);ctx.lineTo(sz*.45,-sz*.45);ctx.lineTo(sz*2,0);ctx.lineTo(sz*.45,sz*.45);ctx.lineTo(0,sz*2);ctx.lineTo(-sz*.45,sz*.45);ctx.lineTo(-sz*2,0);ctx.lineTo(-sz*.45,-sz*.45);ctx.closePath();ctx.fill();break;
   case 'coin':
    ctx.beginPath();ctx.arc(0,0,sz*1.15,0,TAU);ctx.stroke();ctx.strokeRect(-sz*.3,-sz*.3,sz*.6,sz*.6);break;
   case 'shadow':{
    const g=ctx.createRadialGradient(0,0,0,0,0,sz*3.6);g.addColorStop(0,rgba(rgb,alpha*.55));g.addColorStop(1,rgba(rgb,0));ctx.fillStyle=g;ctx.fillRect(-sz*4,-sz*4,sz*8,sz*8);break}
   default:
    ctx.beginPath();ctx.arc(0,0,sz*.65,0,TAU);ctx.fill();break;
  }
  ctx.restore()
 }
}
const stage=document.createElement('canvas');stage.id='spell-stage';stage.setAttribute('aria-hidden','true');document.body.append(stage);
const stageField=new Field(stage);
const dialog=$('#card-dialog'),art=$('.modal-art',dialog),modalImage=$('#modal-image'),copy=$('.modal-copy',dialog);
const gateway=decorateRing('spell-gateway');gateway.hidden=true;art.prepend(gateway);
const canvas=document.createElement('canvas');canvas.className='spell-canvas';canvas.setAttribute('aria-hidden','true');art.append(canvas);
const modalField=new Field(canvas);
const replay=document.createElement('button');replay.type='button';replay.className='spell-replay';replay.hidden=true;replay.innerHTML='<span aria-hidden="true">✧</span> Xem lại hiệu ứng';copy.append(replay);
let activeSpell='',modalCastTimer=0;
function modalCast(){
 if(!activeSpell||!dialog.open||paused())return;
 clearTimeout(modalCastTimer);dialog.classList.remove('mystic-casting');void gateway.offsetWidth;dialog.classList.add('mystic-casting');
 modalField.cast(modalImage,activeSpell,'full');
 modalCastTimer=setTimeout(()=>dialog.classList.remove('mystic-casting'),3300)
}
function setReplay(){replay.hidden=!activeSpell||paused()}
replay.addEventListener('click',modalCast);
document.addEventListener('luanhoi:modal',e=>{
 stageField.stop();
 activeSpell=spellFor(e.detail.title);
 dialog.classList.toggle('spell-modal',!!activeSpell);dialog.dataset.spell=activeSpell;
 gateway.hidden=!activeSpell;
 setReplay();
 if(activeSpell){dialog.scrollTop=0;requestAnimationFrame(()=>requestAnimationFrame(modalCast))}else modalField.stop()
});
dialog.addEventListener('close',()=>{modalField.stop();clearTimeout(modalCastTimer);dialog.classList.remove('mystic-casting');activeSpell=''});
const hoverItems=$$('.catalog-card,.element,.chance-card,.rnode,.hero-v4 .float-card,.product-visual .card-img,.token-grid img,.chance-feature img,.final-scene-card');
let lastHover=0;
for(const el of hoverItems){
 const image=el.matches('img')?el:$('img.card-img',el),type=el.dataset.spell||spellFor(image?.alt);
 if(!image||!type)continue;
 el.dataset.spell=type;
 const start=()=>{if(dialog.open||paused()||performance.now()-lastHover<160)return;lastHover=performance.now();stageField.cast(image,type,'hover')};
 el.addEventListener('pointerenter',e=>{if(fine.matches&&!compact()&&!economy()&&e.pointerType!=='touch')start()},{passive:true});
 el.addEventListener('focusin',()=>{if(!compact()&&!economy())start()});
}
const feature=$('.realm-feature'),featureCard=$('.realm-feature-card'),featureTitle=$('.realm-feature-title');
function realmPaint(fx=true){const type=spellFor(featureTitle.textContent)||'gold';feature.dataset.spell=type;if(fx)stageField.cast(featureCard,type,'scene')}
realmPaint(false);
document.addEventListener('luanhoi:realm',()=>realmPaint());
document.addEventListener('luanhoi:result',e=>{const image=$('.sim-result img');if(image)stageField.cast(image,e.detail.blocked?'shadow':'enlighten','scene')});
document.addEventListener('luanhoi:draw',()=>{const deck=$('.chance-feature');if(deck?.getBoundingClientRect().width)stageField.cast($('img.two',deck),'fate','scene')});
const observer=new MutationObserver(()=>{if(paused()){stageField.stop();modalField.stop();dialog.classList.remove('mystic-casting')}setReplay()});
observer.observe(root,{attributes:true,attributeFilter:['class']});
q.addEventListener?.('change',()=>{if(paused()){stageField.stop();modalField.stop()}setReplay()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){stageField.stop();modalField.stop();scenicSections.forEach(s=>s.classList.add('mystic-dormant'))}else{scenicSections.filter(s=>{const r=s.getBoundingClientRect();return r.bottom>=0&&r.top<=innerHeight}).forEach(s=>s.classList.remove('mystic-dormant'))}setReplay()});
addEventListener('scroll',()=>{if(stageField.castData?.mode==='hover')stageField.stop()},{passive:true});
})();
