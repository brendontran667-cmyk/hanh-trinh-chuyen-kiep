
(() => {
'use strict';
const root=document.documentElement, $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>Array.from(p.querySelectorAll(s));
const hero=$('.hero-v4'),top=$('.top'),toggle=$('.motion-toggle');
if(!hero||!top||!toggle)return;
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
const compact=()=>root.classList.contains('compact-motion'),economy=()=>root.classList.contains('economy-motion');
const EASE='cubic-bezier(.16,1,.3,1)', SOFT='cubic-bezier(.22,.8,.24,1)', SPRING='cubic-bezier(.22,1.3,.36,1)';
let paused=reduced.matches, motionOverride=false;
const running=new Set(), animations=new WeakMap();
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function kill(el){if(!el)return;animations.get(el)?.cancel();animations.delete(el)}
function play(el,kf,opts={}) {
  if(!el||paused||reduced.matches||typeof el.animate!=='function')return null;
  kill(el);
  const config={duration:450,easing:EASE,fill:'none',...opts};
  if(compact()||economy()){config.duration=Math.min(config.duration||450,economy()?250:340);config.delay=Math.min(config.delay||0,60)}
  const a=el.animate(kf,config);
  animations.set(el,a);running.add(a);
  const done=()=>{running.delete(a);if(animations.get(el)===a)animations.delete(el)};
  a.finished.then(done,done);
  return a;
}
function kick(el,dir=1,duration=420,delay=0){
  return play(el,[{opacity:.35,translate:'0 '+(10*dir)+'px',scale:'.985'},{opacity:1,translate:'0 0',scale:'1'}],{duration,delay});
}
function announce(el,txt){if(el.textContent!==txt)el.textContent=txt}
function settle(el){el.classList.add('m-visible','m-settled')}
function setMotion(value){
  paused=!!value;root.classList.toggle('m-paused',paused);root.classList.toggle('motion-paused',paused);
  toggle.setAttribute('aria-pressed',String(paused));toggle.setAttribute('aria-label',paused?'Bật chuyển động':'Tạm dừng chuyển động');
  toggle.title=paused?'Bật chuyển động':'Tạm dừng chuyển động';toggle.textContent=paused?'▶':'Ⅱ';
  if(paused){$$('.m-ripple').forEach(n=>n.remove());for(const a of running)a.cancel();running.clear();$$('.m-in').forEach(settle);resetTilt();resetParallax();}
}
toggle.addEventListener('click',()=>{motionOverride=true;setMotion(!paused)});
reduced.addEventListener?.('change',e=>{if(!motionOverride||e.matches)setMotion(e.matches)});
/* 1. Coordinated entry, one observer, per-component staggering.
   We target content and meaningful detail, not layout wrappers. */
const selectors=[
 ['title','main h2, main h3, main h4, .closing h2'],
 ['label','.label,.hero-kicker,.realm-progress,.r-top,.r-type,.tag,.count,.price,.chance-meta,.caption,.hero-art-caption'],
 ['copy','main p,.hero-mini,.realm-foot,.library-hint,.realm-feature-cost,.how-note,.karma-footer,.chance-note,.footer p'],
 ['control','main .cta, main button, main summary,.top .brand,.top .links a,.top .nav-actions button,.top .nav-actions .cta,.closing .cta'],
 ['card','.rnode,.catalog-card,.element,.chance-card,.action,.condition,.point-item,.threshold-value,.outcome,.penalty,.setup-item,.turn-band,.story-point,.box-count,.chip,.contrib-row,.fact,.sim-row,.karma-clean,.revenge-box,.example-title,.example-result'],
 ['art','.product-visual,.product-visual .box,.product-visual .card-img,.realm-feature-card,.rnode .card-img,.catalog-card .card-img,.element .card-img,.chance-card .card-img,.setup-art img,.action-art img,.karma-attack img,.token-grid img,.outcome img,.point-item img,.contents-visual img,.chance-feature img,.final-scene-card,.hero-v4 .float-card,.sim-result img'],
 ['copy','.fact strong,.fact span,.threshold-value strong,.threshold-value span,.condition b,.point-item b,.point-item span,.sim-number,.sim-meter,.sim-status,.sim-help,.sim-count,.sim-points,.box-count b,.box-count span,.footer .brand']
];
const registry=new Map();
for(const [type,sel] of selectors)for(const n of $$(sel))if(!registry.has(n))registry.set(n,type);
// Reveal the section shells as well, separately from their details (never conceal a long layout container).
for(const e of $$('.realm-cost-summary,.conditions,.block-points,.thresholds,.example,.simulator,.setup,.karma-panel,.contents-visual,.faq-item,.realm-feature'))if(!registry.has(e))registry.set(e,'shell');
const nonShell=[...registry].filter(([,t])=>t!=='shell');
let revealIO=null;
function reveal(el,delayOverride){if(el.classList.contains('m-visible'))return;const delay=compact()?0:(delayOverride??Number(el.dataset.mDelay||0));el.style.setProperty('--m-delay',paused?'0ms':delay+'ms');el.classList.add('m-visible');setTimeout(()=>el.classList.add('m-settled'),Math.min(1350,delay+920));}
if('IntersectionObserver' in window){
 const revealTimers=new WeakMap();
 revealIO=new IntersectionObserver(entries=>{
    const present=entries.filter(e=>e.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top||a.boundingClientRect.left-b.boundingClientRect.left);
    // Limit cascades to siblings in the same visual block, not the full viewport.
    const groups=new Map();
    for(const {target} of present){if(target.classList.contains('m-visible')){revealIO.unobserve(target);continue}const owner=target.closest('.rnode,.catalog-card,.element,.chance-card,.action,.sim-row,.condition,.point-item,.threshold-value,.setup-item,.story-point,.fact,.box-count,.faq-item,.section-head,.realm-feature-copy,.hero-copy,.hero-artcards,.hero-facts')||target.parentElement;const index=groups.get(owner)||0;groups.set(owner,index+1);reveal(target,Math.min(190,Number(target.dataset.mDelay||0)+index*30));revealIO.unobserve(target)}
 },{threshold:0.015,rootMargin:'0px 0px -14px 0px'});
}
// Prevent fast scrolling or browser compositing from leaving reveal targets transparent.
let revealRescueTimer=0;
function rescueVisibleReveals(){
 if(paused||!root.classList.contains('m-enabled'))return;
 const viewH=window.innerHeight||document.documentElement.clientHeight;
 for(const el of $('.m-in:not(.m-visible)')){
  const r=el.getBoundingClientRect();
  if(r.bottom>0&&r.top<viewH)settle(el);
 }
}
function scheduleRevealRescue(){
 clearTimeout(revealRescueTimer);
 revealRescueTimer=setTimeout(()=>requestAnimationFrame(rescueVisibleReveals),90);
}
window.addEventListener('scroll',scheduleRevealRescue,{passive:true});
window.addEventListener('resize',scheduleRevealRescue,{passive:true});
requestAnimationFrame(()=>requestAnimationFrame(rescueVisibleReveals));
const introEntries=[];
root.classList.add('m-enabled');
for(const [el,type] of nonShell){
 if(el.closest('dialog')||el.closest('.hero-v4 h1'))continue;
 if(compact()||economy()){if(el.closest('.hero-v4,.top')||!(type==='title'&&el.matches('h2'))||economy())continue;}
 el.classList.add('m-in');el.dataset.motion=type;
 const ix=el.parentElement?[...el.parentElement.children].indexOf(el):0;
 const d=Math.min(210,Math.max(0,ix)*42+(type==='art'?35:type==='control'?60:0));
 el.dataset.mDelay=String(d);
 // Header and hero have an intentional entrance, not a generic scroll order.
 if(el.closest('.top')){el.style.setProperty('--m-delay',(45+Math.min(6,ix)*45)+'ms');introEntries.push([el,45+Math.min(6,ix)*45])}
 else if(el.closest('.hero-v4')){
   let hd=el.closest('.hero-facts')?780+Math.min(3,ix)*85:el.classList.contains('float-card')?420+ix*105:el.classList.contains('hero-kicker')?100:el.classList.contains('tagline')?420:el.closest('.hero-buttons')?640+Math.min(2,ix)*70:el.classList.contains('hero-mini')?820:el.classList.contains('hero-art-caption')?740:500+Math.min(3,ix)*55;
   if(el.closest('.hero-facts')&&el.closest('.fact')!==el)hd=840+Math.min(3,[...el.closest('.hero-facts').children].indexOf(el.closest('.fact')))*85;
   introEntries.push([el,hd]);
 }else if(revealIO&&!paused)revealIO.observe(el);else settle(el);
}
requestAnimationFrame(()=>requestAnimationFrame(()=>introEntries.forEach(([el,delay])=>reveal(el,delay))));
if(revealIO&&!paused&&!compact()&&!economy()){
 const shellIO=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){play(e.target,[{opacity:.9,scale:'.997'},{opacity:1,scale:'1'}],{duration:450});shellIO.unobserve(e.target)}},{threshold:.03});
 for(const [el,type] of registry)if(type==='shell')shellIO.observe(el)
}
document.addEventListener('focusin',e=>{let n=e.target;while(n?.nodeType===1){if(n.classList.contains('m-in'))settle(n);n=n.parentElement}e.target.closest('article,details')?.querySelectorAll('.m-in').forEach(settle)});
/* Two-line hero letter reveal. Preserve its actual text and color. */
const heading=$('.hero-v4 h1');
if(heading){
 const titleNodes=[...heading.childNodes];const lines=[];let line=[];
 for(const n of titleNodes){if(n.nodeName==='BR'){lines.push(line);line=[]}else line.push(n)}
 lines.push(line);
 if(lines.length>1){heading.replaceChildren();lines.forEach((parts,i)=>{const mask=document.createElement('span'),inside=document.createElement('span');mask.className='hero-title-line';inside.className='hero-title-inner';inside.style.setProperty('--title-delay',(170+i*125)+'ms');parts.forEach(n=>inside.append(n));mask.append(inside);heading.append(mask)})}
}
/* 2. Ambient motion / pointer + scroll parallax. One RAF, no JS animation offscreen. */
const embers=document.createElement('div');embers.className='motion-embers';embers.setAttribute('aria-hidden','true');
for(let i=0;i<(compact()||economy()?0:17);i++){const p=document.createElement('i');const rand=(n)=>((Math.sin(i*73.9+n*31.17)*43758.54)%1+1)%1;p.style.setProperty('--ex',(33+rand(1)*64)+'%');p.style.setProperty('--ey',(20+rand(2)*75)+'%');p.style.setProperty('--esize',(1.5+rand(3)*2.5)+'px');p.style.setProperty('--eduration',(6+rand(4)*6)+'s');p.style.setProperty('--edelay',(-rand(5)*10)+'s');p.style.setProperty('--edrift',(rand(6)*40-20)+'px');embers.append(p)}
hero.insertBefore(embers,hero.querySelector('.hero-content'));
let heroVisible=true,finalVisible=false;
const finalScene=$('.final-scene');
const ambientSections=[hero,$('.story'),finalScene].filter(Boolean);
if('IntersectionObserver' in window){
 const ambIO=new IntersectionObserver(entries=>entries.forEach(e=>{e.target.dataset.mInView=String(e.isIntersecting);e.target.classList.toggle('motion-dormant',!e.isIntersecting||document.hidden);if(e.target===hero)heroVisible=e.isIntersecting;if(e.target===finalScene)finalVisible=e.isIntersecting}),{threshold:0.01,rootMargin:'80px'});
 ambientSections.forEach(s=>ambIO.observe(s));
}
document.addEventListener('visibilitychange',()=>ambientSections.forEach(s=>s.classList.toggle('motion-dormant',document.hidden||s.dataset.mInView==='false')));
let px=0,py=0,tx=0,ty=0,raf=0;
function resetParallax(){px=py=tx=ty=0;hero.style.setProperty('--scene-x','0px');hero.style.setProperty('--scene-y','0px');if(finalScene)finalScene.style.setProperty('--final-y','0px')}
function requestScene(){if(!compact()&&!economy()&&heroVisible&&!raf&&!paused&&!document.hidden)raf=requestAnimationFrame(sceneFrame)}
function sceneFrame(){raf=0;if(paused||document.hidden)return;px+=(tx-px)*.16;py+=(ty-py)*.16;if(heroVisible){const off=Math.min(16,Math.max(0,scrollY*.022));hero.style.setProperty('--scene-x',px.toFixed(2)+'px');hero.style.setProperty('--scene-y',(py+off).toFixed(2)+'px')}if(heroVisible&&(Math.abs(tx-px)>.08||Math.abs(ty-py)>.08))requestScene()}
hero.addEventListener('pointermove',e=>{if(paused||compact()||economy()||!fine.matches||e.pointerType==='touch')return;const r=hero.getBoundingClientRect();tx=(e.clientX-r.left-r.width*.5)/r.width*16;ty=(e.clientY-r.top-r.height*.5)/r.height*12;requestScene()},{passive:true});
hero.addEventListener('pointerleave',()=>{tx=ty=0;requestScene()});
/* 3. Interactive hover tilt, spring press, tactile ripple. */
const tiltEls=$$('.action,.outcome,.condition,.point-item,.threshold-value,.fact');
let tilted=null,tiltRAF=0,angleX=0,angleY=0;
function resetTilt(){if(tilted){tilted.style.setProperty('--rx','0deg');tilted.style.setProperty('--ry','0deg');tilted.removeAttribute('data-tilting')}tilted=null;}
tiltEls.forEach(el=>{el.dataset.tilt='';el.addEventListener('pointermove',e=>{if(paused||compact()||economy()||!fine.matches||e.pointerType==='touch')return;if(tilted&&tilted!==el)resetTilt();const r=el.getBoundingClientRect();if(!r.width||!r.height)return;tilted=el;angleX=Math.max(-4,Math.min(4,-(e.clientY-r.top-r.height/2)/r.height*7));angleY=Math.max(-4,Math.min(4,(e.clientX-r.left-r.width/2)/r.width*7));el.dataset.tilting='';if(!tiltRAF)tiltRAF=requestAnimationFrame(()=>{tiltRAF=0;if(tilted){tilted.style.setProperty('--rx',angleX.toFixed(2)+'deg');tilted.style.setProperty('--ry',angleY.toFixed(2)+'deg')}})},{passive:true});el.addEventListener('pointerleave',()=>{if(tilted===el)resetTilt()});});
const pressSel='.cta,.chance-draw,.filter-btn,.players-btn,.realm-arrow,.sim-step,.motion-toggle,.menu-toggle,.modal-close';
document.addEventListener('pointerdown',e=>{const b=e.target.closest(pressSel);if(!b||b.disabled||paused||reduced.matches||compact()||economy())return;const r=b.getBoundingClientRect(),wave=document.createElement('span');wave.className='m-ripple';wave.style.left=(e.clientX-r.left)+'px';wave.style.top=(e.clientY-r.top)+'px';wave.style.setProperty('--ripple-size',Math.max(r.width,r.height)/5+6);b.append(wave);wave.addEventListener('animationend',()=>wave.remove(),{once:true});setTimeout(()=>wave.remove(),750)},{passive:true});
/* 4. Nav: progress, active links, accessibility-safe mobile slide. */
const progress=$('.read-progress'),links=$$('.links a'),sections=links.map(a=>document.getElementById(a.hash.slice(1))).filter(Boolean);
let scrollRAF=0,lastActive=null,lastScrolled=null;
function onScroll(){if(!scrollRAF)scrollRAF=requestAnimationFrame(()=>{scrollRAF=0;const p=Math.max(0,Math.min(1,scrollY/Math.max(1,root.scrollHeight-innerHeight)));let active=null;for(const s of sections)if(s.getBoundingClientRect().top<innerHeight*.35)active=s.id;const scrolled=scrollY>14;if(progress)progress.style.transform='scaleX('+p.toFixed(4)+')';if(scrolled!==lastScrolled){top.classList.toggle('m-scrolled',scrolled);lastScrolled=scrolled}if(active!==lastActive){links.forEach(a=>{const yes=a.hash.slice(1)===active;a.classList.toggle('active',yes);if(yes)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});lastActive=active}requestScene()})}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll,{passive:true});onScroll();
const menu=$('.menu-toggle'),nav=$('.top .links'),mobile=matchMedia('(max-width:1050px)');
function setMenu(open){top.classList.toggle('menu-open',open);menu.textContent=open?'×':'☰';menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Đóng menu':'Mở menu');nav.inert=mobile.matches&&!open;if(open){links.forEach((a,i)=>{settle(a);if(!compact())kick(a,1,330,i*27)});}}
menu.addEventListener('click',()=>setMenu(!top.classList.contains('menu-open')));links.forEach(a=>a.addEventListener('click',()=>setMenu(false)));
mobile.addEventListener?.('change',()=>setMenu(false));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&top.classList.contains('menu-open')){setMenu(false);menu.focus()}});document.addEventListener('pointerdown',e=>{if(top.classList.contains('menu-open')&&!top.contains(e.target))setMenu(false)},{passive:true});setMenu(false);
/* 5. Realm exploration — immediate state + direction-aware choreography. */
const realms=$$('.rnode'),feature=$('.realm-feature'),featureCopy=$('.realm-feature-copy'),featureCard=$('.realm-feature-card'),featureBg=$('.realm-feature-bg'),initialRealmBg=featureBg.src,featureTitle=$('.realm-feature-title'),featureDesc=$('.realm-feature-desc'),featureCost=$('.realm-feature-cost'),featureProgress=$('.realm-progress');
let currentRealm=0;
function selectRealm(i,direction=0,initial=false){
 const next=(i+realms.length)%realms.length,prev=currentRealm,dir=direction||(next>=prev?1:-1);currentRealm=next;
 const r=realms[next],img=$('img',r),h=$('h3',r),d=$('p:not(.r-type)',r),type=$('.r-type',r),cost=$('.r-top span',r);
 realms.forEach((n,j)=>{n.classList.toggle('selected',j===next);n.setAttribute('aria-pressed',String(j===next))});
 const strip=r.parentElement;if(!initial&&matchMedia('(max-width:650px)').matches){const rb=r.getBoundingClientRect(),sb=strip.getBoundingClientRect();strip.scrollTo({left:Math.max(0,strip.scrollLeft+rb.left-sb.left-2),behavior:paused||economy()?'auto':'smooth'})}
 if(!initial&&next!==prev&&!paused&&!reduced.matches&&!compact()&&!economy()){
  const parent=featureBg.parentElement;parent.querySelectorAll('.realm-ghost').forEach(n=>n.remove());
  const ghost=featureBg.cloneNode();ghost.removeAttribute('alt');ghost.setAttribute('aria-hidden','true');ghost.className='realm-ghost';ghost.style.filter=getComputedStyle(featureBg).filter;ghost.style.opacity=getComputedStyle(featureBg).opacity;
  parent.append(ghost);const fade=ghost.animate([{opacity:ghost.style.opacity},{opacity:0}],{duration:670,easing:EASE,fill:'forwards'});fade.finished.then(()=>ghost.remove(),()=>ghost.remove());
 }
 featureCard.srcset=img.srcset;featureCard.sizes='(max-width: 650px) 110px, 155px';featureCard.src=img.src;featureCard.alt=h.textContent;
 const background=next===0?initialRealmBg:next===4?$('.karma-art').src:next===6?$('.final-scene .art').src:img.src;
 const bgSmall=background.replace('/assets/images/','/assets/images/optimized/'),isScene=[0,4,6].includes(next);featureBg.srcset=bgSmall+(isScene?' 840w, ':' 300w, ')+background+(isScene?' 1620w':' 475w');featureBg.sizes='(max-width: 650px) 100vw, 45vw';featureBg.src=background;featureBg.alt='Minh họa '+h.textContent;featureBg.classList.toggle('blurred',![0,4,6].includes(next));
 featureTitle.textContent=h.textContent;featureDesc.textContent=(type?type.textContent+' · ':'')+d.textContent;featureCost.textContent=next===0?'Cõi bắt đầu':cost.textContent+(next===6?' · Đại Giác Ngộ':' để đạt cõi');featureProgress.textContent=(next===6?'ĐÍCH ĐẾN':'CÕI '+String(next+1).padStart(2,'0'))+' / 07';feature.dataset.realm=next===6?'phat':String(next);feature.style.setProperty('--realm-ratio',((next+1)/realms.length*100)+'%');
 if(!initial&&next!==prev){play(featureBg,[{opacity:.12},{opacity:[0,4,6].includes(next)?.56:.36}],{duration:540});play(featureCard,[{opacity:.1,translate:(dir*24)+'px 8px',scale:'.91'},{opacity:1,translate:'0 0',scale:'1'}],{duration:560,easing:SPRING});[featureProgress,featureTitle,featureDesc,featureCost].forEach((n,j)=>kick(n,dir,440,j*52));play(r,[{scale:'.98'},{scale:'1.015',offset:.52},{scale:'1'}],{duration:420,easing:SPRING});document.dispatchEvent(new CustomEvent('luanhoi:realm',{detail:{title:h.textContent}}))}
}
realms.forEach((r,i)=>{r.addEventListener('click',()=>selectRealm(i));r.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();selectRealm(i)}else if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();const dir=e.key==='ArrowRight'?1:-1;selectRealm(i+dir,dir);realms[currentRealm].focus()}})});
$('.realm-prev').addEventListener('click',()=>selectRealm(currentRealm-1,-1));$('.realm-next').addEventListener('click',()=>selectRealm(currentRealm+1,1));selectRealm(0,0,true);
/* 6. Accessible modal opening, card reveal, closing and focus restoration. */
const dialog=$('#card-dialog'),modalTitle=$('#modal-title'),modalImg=$('#modal-image'),modalText=$('#modal-text'),modalMeta=$('#modal-meta'),modalCloseBtn=$('.modal-close');
let lastFocus=null,modalGeneration=0,closing=false;
function modalOpen(img,title,description,meta,full=false,draw=false){
 const ticket=++modalGeneration;closing=false;kill(dialog);
 if(!dialog.open){lastFocus=document.activeElement;dialog.dataset.phase='opening';dialog.showModal();root.classList.add('modal-open')}
 const fullSrc=img.src,previewSrc=img.currentSrc||fullSrc;modalImg.loading='eager';modalImg.src=previewSrc;modalImg.alt=title;
 if(previewSrc!==fullSrc){const hi=new Image();hi.decoding='async';hi.onload=()=>{if(ticket===modalGeneration&&dialog.open)modalImg.src=fullSrc};hi.src=fullSrc;}modalTitle.textContent=title;modalText.textContent=description||'';modalMeta.textContent=meta||'Chi tiết thẻ';dialog.classList.toggle('modal-full',full);document.dispatchEvent(new CustomEvent('luanhoi:modal',{detail:{title,draw,full}}));
 requestAnimationFrame(()=>{if(ticket!==modalGeneration)return;dialog.dataset.phase='open';});
 play(dialog,[{opacity:0,translate:'0 20px',scale:'.965'},{opacity:1,translate:'0 0',scale:'1'}],{duration:440});
 play(modalImg,draw?[{opacity:0,translate:'0 18px',scale:'.72',rotate:'-8deg'},{opacity:1,translate:'0 -3px',scale:'1.035',rotate:'2deg',offset:.73},{opacity:1,translate:'0 0',scale:'1',rotate:'0deg'}]:[{opacity:.25,translate:'0 10px',scale:'.92'},{opacity:1,translate:'0 0',scale:'1'}],{duration:draw?710:470,delay:draw?70:55,easing:draw?SOFT:EASE});
 [modalMeta,modalTitle,modalText,modalCloseBtn].forEach((n,i)=>kick(n,1,365,105+i*55));modalCloseBtn.focus({preventScroll:true})
}
async function modalClose(){if(!dialog.open||closing)return;closing=true;const ticket=++modalGeneration;dialog.dataset.phase='closing';const a=play(dialog,[{opacity:1,translate:'0 0',scale:'1'},{opacity:0,translate:'0 13px',scale:'.975'}],{duration:220,easing:SOFT});if(a)try{await a.finished}catch{}if(ticket===modalGeneration&&dialog.open)dialog.close()}
modalCloseBtn.addEventListener('click',modalClose);dialog.addEventListener('click',e=>{if(e.target===dialog)modalClose()});dialog.addEventListener('cancel',e=>{e.preventDefault();modalClose()});dialog.addEventListener('close',()=>{root.classList.remove('modal-open');delete dialog.dataset.phase;closing=false;if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true})});
function dataFromCard(n){const img=$('.card-img',n),title=$('h3',n)?.textContent||img.alt,desc=$('p:not(.chance-meta)',n)?.textContent||'',meta=($$('.count span',n).map(x=>x.textContent).join(' · ')||n.querySelector('.tag,.chance-meta')?.textContent||'').trim(),price=$('.price',n)?.textContent||'';return{img,title,desc:desc+(price?'\n\n'+price:''),meta}}
const gallery=$$('.catalog-card,.element,.chance-card');
gallery.forEach(n=>{const open=()=>{const d=dataFromCard(n);modalOpen(d.img,d.title,d.desc,d.meta)};n.addEventListener('click',open);n.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}})});
$$('.hero-v4 .float-card,.product-visual .card-img,.token-grid img,.final-scene-card,.contents-visual img,.chance-feature img,.product-visual .box').forEach(img=>{
 const title=img.alt||'Artwork Luân Hồi';img.setAttribute('tabindex','0');img.setAttribute('role','button');img.setAttribute('aria-label','Xem ảnh '+title);const open=()=>{const match=gallery.find(n=>$('.card-img',n)?.src===img.src);if(match){const d=dataFromCard(match);modalOpen(d.img,d.title,d.desc,d.meta)}else modalOpen(img,title,'','',true)};img.addEventListener('click',open);img.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}})
});
/* 7. Filtering: FLIP existing cards, spring-in newly visible ones. */
const filters=$$('.filter-btn'),catalog=$$('.catalog-card');
filters.forEach(btn=>btn.addEventListener('click',()=>{
 const key=btn.dataset.filter,old=new Map();catalog.forEach(n=>{kill(n);if(!n.hidden&&!compact()&&!economy())old.set(n,n.getBoundingClientRect())});
 filters.forEach(n=>{n.classList.toggle('active',n===btn);n.setAttribute('aria-pressed',String(n===btn))});
 catalog.forEach(n=>{n.hidden=key!=='all'&&n.dataset.group!==key;if(!n.hidden){settle(n);n.querySelectorAll('.m-in').forEach(settle)}});
 catalog.filter(n=>!n.hidden).forEach((n,i)=>{const a=old.get(n),b=a?n.getBoundingClientRect():null;if(a&&b){const dx=a.left-b.left,dy=a.top-b.top;if(Math.abs(dx)+Math.abs(dy)>1)play(n,[{translate:dx+'px '+dy+'px'},{translate:'0 0'}],{duration:480,easing:EASE})}else play(n,[{opacity:0,translate:'0 18px',scale:'.95'},{opacity:1,translate:'0 0',scale:'1'}],{duration:480,delay:Math.min(130,i*34)})});
}));
/* 8. Cơ Duyên: no change to the original weighted draw. */
const chances=$$('.chance-card'),drawBtn=$('.chance-draw'),deck=$('.chance-feature');
drawBtn.addEventListener('click',async()=>{
 if(drawBtn.disabled)return;drawBtn.disabled=true;drawBtn.setAttribute('aria-busy','true');deck.classList.add('m-shuffle');document.dispatchEvent(new CustomEvent('luanhoi:draw'));
 const weighted=chances.flatMap(c=>Array(Math.max(1,Number(c.dataset.count)||1)).fill(c));const picked=weighted[Math.floor(Math.random()*weighted.length)];
 if(!paused&&!reduced.matches)await wait(compact()?180:590);
 deck.classList.remove('m-shuffle');drawBtn.disabled=false;drawBtn.removeAttribute('aria-busy');const d=dataFromCard(picked);modalOpen(d.img,d.title,d.desc,'Cơ Duyên · Rút thử',false,true);
});
/* 9. Scores: rolling numerals, progress, and a distinct state transition.
   Gameplay thresholds / caps remain identical to V4. */
let players=3,counts=[0,0,0,0],oldScore=0,oldThreshold=7,oldBlock=false,scoreReady=false;
const weights=[1,1,2,3],result=$('.sim-result'),number=$('.sim-number'),meter=$('.sim-meter span'),status=$('.sim-status'),help=$('.sim-help'),points=$$('.sim-points'),countEls=$$('.sim-count'),playerButtons=$$('.players-btn'),stateImg=$('.sim-result img');
const winSrc=stateImg.dataset.win,blockedSrc=stateImg.dataset.block;
function roll(el,dir=1){play(el,[{opacity:.42,translate:'0 '+(dir*9)+'px',scale:'.96'},{opacity:1,translate:'0 0',scale:'1'}],{duration:410,easing:SPRING})}
function renderSim(){
 const threshold={2:4,3:7,4:10}[players],score=counts.reduce((sum,v,i)=>sum+v*weights[i],0),block=score>=threshold;
 playerButtons.forEach(b=>{const active=Number(b.dataset.players)===players;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active))});
 counts.forEach((v,i)=>{const prev=Number(countEls[i].textContent)||0;if(prev!==v&&scoreReady){roll(countEls[i],v>prev?1:-1);roll(points[i],v>prev?1:-1)}countEls[i].textContent=v;points[i].textContent=v*weights[i]+'đ';const minus=$('.sim-row[data-type="'+i+'"] [data-delta="-1"]');minus.disabled=v===0});
 number.textContent=score+' / '+threshold;meter.style.width=Math.min(100,score/threshold*100)+'%';result.classList.toggle('blocked',block);
 if(!scoreReady||block!==oldBlock){const url=block?blockedSrc:winSrc;stateImg.srcset=url.replace('/assets/images/','/assets/images/optimized/')+' 300w, '+url+' 475w';stateImg.sizes='(max-width: 650px) 100px, 140px';stateImg.src=url;stateImg.alt=block?'A Tu La':'Phật'}
 announce(status,block?'Đại Giác Ngộ thất bại':'Đủ cơ hội giác ngộ');announce(help,block?'Đã đủ điểm cản: người thử trở về A Tu La.':'Còn thiếu '+(threshold-score)+' điểm để cản. Nếu không góp thêm, người thử thắng.');
 if(scoreReady&&(score!==oldScore||threshold!==oldThreshold)){roll(number,score>=oldScore?1:-1);kick(help,1,420)}
 if(scoreReady&&block!==oldBlock){play(stateImg,[{opacity:.2,scale:'.81',rotate:'-5deg'},{opacity:1,scale:'1.09',rotate:'2deg',offset:.62},{scale:'1',rotate:'0deg'}],{duration:670,easing:SPRING});kick(status,1,550,90);result.classList.remove('m-impact');void result.offsetWidth;result.classList.add('m-impact');setTimeout(()=>result.classList.remove('m-impact'),900);document.dispatchEvent(new CustomEvent('luanhoi:result',{detail:{blocked:block}}))}
 oldBlock=block;oldScore=score;oldThreshold=threshold;scoreReady=true;
}
playerButtons.forEach(btn=>btn.addEventListener('click',()=>{players=Number(btn.dataset.players);renderSim()}));
$$('.sim-step').forEach(btn=>btn.addEventListener('click',()=>{const i=Number(btn.closest('.sim-row').dataset.type);counts[i]=Math.max(0,Math.min(99,counts[i]+Number(btn.dataset.delta)));renderSim()}));$('.sim-reset').addEventListener('click',()=>{counts=[0,0,0,0];renderSim()});renderSim();
/* 10. FAQ: native disclosure state, compositor-only answer entrance.
   Avoid height measurements/animations that can race during rapid touches. */
$$('details.faq-item summary').forEach(summary=>{
 summary.addEventListener('click',()=>summary.parentElement.classList.add('faq-interacted'));
});
setMotion(paused);
})();


/* Rescue content when a fast scroll skips an IntersectionObserver threshold. */
(()=>{
 const root=document.documentElement;
 let timer=0;
 const rescue=()=>{
  clearTimeout(timer);
  timer=setTimeout(()=>{
   if(!root.classList.contains('m-enabled'))return;
   const paused=root.classList.contains('m-paused')||matchMedia('(prefers-reduced-motion: reduce)').matches;
   document.querySelectorAll('.m-in:not(.m-visible)').forEach(el=>{
    if(el.closest('.hero-v4,.top'))return;
    const rect=el.getBoundingClientRect();
    if(rect.bottom<=8||rect.top>=innerHeight-8)return;
    el.style.setProperty('--m-delay','0ms');
    el.classList.add('m-visible');
    if(paused)el.classList.add('m-settled');
    else setTimeout(()=>el.classList.add('m-settled'),760);
   });
  },100);
 };
 addEventListener('scroll',rescue,{passive:true});
 addEventListener('resize',rescue,{passive:true});
 setTimeout(rescue,120);
})();
