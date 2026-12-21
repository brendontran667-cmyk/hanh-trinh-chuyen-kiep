'use strict';
(() => {
 const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>[...p.querySelectorAll(s)];
 const root=document.documentElement, reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const nav=$('#main-nav'),menu=$('.menu-toggle'),motion=$('.motion-toggle');
 let paused=reduced.matches;
 function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Mở menu')}
 menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Đóng menu':'Mở menu')});
 nav.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){closeMenu();menu.focus()}});
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('.masthead'))closeMenu()},{passive:true});
 let scrollFrame=0;const links=$$('nav a[href^="#"]'),sections=links.map(a=>$(a.getAttribute('href'))).filter(Boolean);
 function refreshNav(){scrollFrame=0;const y=window.scrollY,range=Math.max(1,root.scrollHeight-innerHeight);$('.read-progress').style.transform='scaleX('+Math.min(1,y/range)+')';let active='';const offset=$('.masthead').offsetHeight+32;for(const section of sections){if(section.getBoundingClientRect().top<=offset)active=section.id}links.forEach(a=>{const yes=a.hash==='#'+active;a.classList.toggle('active',yes);if(yes)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}
 function scheduleScroll(){if(!scrollFrame)scrollFrame=requestAnimationFrame(refreshNav)}
 addEventListener('scroll',scheduleScroll,{passive:true});addEventListener('resize',scheduleScroll,{passive:true});refreshNav();
 const dialog=$('#card-dialog'),modalArt=$('.modal-art'),spell=$('.spell'),modalImage=$('#modal-image');
 const colors={gold:'#ffcf74',violet:'#c6a4ff',jade:'#7ee6ad',lotus:'#ffb4d2',water:'#7cdaff',fire:'#ff985c',silver:'#dceeff',earth:'#e3b774'};
 let trigger=null,castTimer=0;
 function cast(){if(paused||reduced.matches)return;clearTimeout(castTimer);spell.classList.remove('active');modalArt.classList.remove('cast');requestAnimationFrame(()=>{if(!dialog.open)return;spell.classList.add('active');modalArt.classList.add('cast');castTimer=setTimeout(()=>{spell.classList.remove('active');modalArt.classList.remove('cast')},900)})}
 function openCard(data,source){trigger=source;modalImage.src='./assets/images/'+data.art;modalImage.alt=data.title;$('#modal-title').textContent=data.title;$('#modal-meta').textContent=data.meta;$('#modal-text').textContent=data.desc;modalArt.style.setProperty('--spell',colors[data.tone]||colors.gold);modalArt.dataset.tone=data.tone||'gold';if(!dialog.open)dialog.showModal();cast()}
 document.addEventListener('click',e=>{const b=e.target.closest('.art-button[data-art]');if(b)openCard(b.dataset,b)});
 $('.modal-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 dialog.addEventListener('close',()=>{clearTimeout(castTimer);spell.classList.remove('active');modalArt.classList.remove('cast');trigger?.focus({preventScroll:true});trigger=null});
 $('#spell-replay').addEventListener('click',cast);
 const realms=$$('.realm-item'),realmBg=$('#realm-bg'),realmCard=$('#realm-card'),bgList=['canh-dia-nguc-7fc2aba8.webp','canh-dia-nguc-7fc2aba8.webp','banh-xe-luan-hoi-phat-sang-tren-quan-the-nui-va-den-dai-bd4ea583.webp','banh-xe-luan-hoi-phat-sang-tren-quan-the-nui-va-den-dai-bd4ea583.webp','artwork-a-tu-la-637efefb.webp','canh-gioi-giai-thoat-16df4faa.webp','canh-gioi-phat-253b2e6e.webp'];
 let realmIndex=0;
 function realmData(i){const el=realms[i];return{art:$('img',el).getAttribute('src').split('/').pop(),title:$('h3',el).textContent,desc:$('p',el).textContent,meta:$('b',el).textContent+' · '+$('.realm-top span:last-child',el).textContent,tone:['fire','violet','earth','jade','fire','water','gold'][i]}}
 function selectRealm(i){realmIndex=(i+realms.length)%realms.length;const data=realmData(realmIndex);realms.forEach((el,n)=>el.setAttribute('aria-pressed',String(n===realmIndex)));realmCard.src='./assets/images/'+data.art;realmCard.removeAttribute('srcset');realmCard.alt=data.title;realmBg.src='./assets/images/'+bgList[realmIndex];realmBg.removeAttribute('srcset');$('#realm-index').textContent='Cõi '+String(realmIndex+1).padStart(2,'0')+' / 07';$('#realm-name').textContent=data.title;$('#realm-text').textContent=data.desc;$('#realm-cost').textContent=$('.realm-top span:last-child',realms[realmIndex]).textContent;if(!paused){$('.realm-info').animate([{opacity:.72},{opacity:1}],{duration:200})}}
 realms.forEach((r,i)=>r.addEventListener('click',()=>selectRealm(i)));$('#realm-prev').addEventListener('click',()=>selectRealm(realmIndex-1));$('#realm-next').addEventListener('click',()=>selectRealm(realmIndex+1));$('#realm-detail').addEventListener('click',e=>openCard(realmData(realmIndex),e.currentTarget));
 $$('.filter-bar [data-filter]').forEach(b=>b.addEventListener('click',()=>{$$('.filter-bar [data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));$$('.main-cards .tile').forEach(x=>x.hidden=b.dataset.filter!=='all'&&x.dataset.group!==b.dataset.filter);scheduleScroll()}));
 const chanceDeck=$$('.chance-grid .tile').flatMap(el=>Array.from({length:Number(el.dataset.count)},()=>$('.art-button',el).dataset));$('#chance-draw').addEventListener('click',e=>openCard(chanceDeck[Math.floor(Math.random()*chanceDeck.length)],e.currentTarget));
 let target=7;const rows=$$('.sim-row');
 function updateSim(){let score=0;rows.forEach(r=>{const n=Number($('output',r).value);score+=n*Number(r.dataset.weight);$('[data-delta="-1"]',r).disabled=n===0;$('[data-delta="1"]',r).disabled=n>=99});$('#sim-score').textContent=score+' / '+target;$('#sim-meter').max=target;$('#sim-meter').value=Math.min(score,target);$('.sim-result').classList.toggle('blocked',score>=target);$('#sim-title').textContent=score>=target?'Đủ điểm cản':'Chưa đủ điểm cản';$('#sim-copy').textContent=score>=target?'Người thử thất bại; trở về A Tu La.':'Còn thiếu '+(target-score)+' điểm để cản.'}
 $$('[data-players]').forEach(b=>b.addEventListener('click',()=>{target={2:4,3:7,4:10}[b.dataset.players];$$('[data-players]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));updateSim()}));
 rows.forEach(r=>$$('[data-delta]',r).forEach(b=>b.addEventListener('click',()=>{const out=$('output',r);out.value=String(Math.max(0,Math.min(99,Number(out.value)+Number(b.dataset.delta))));updateSim()})));$('#sim-reset').addEventListener('click',()=>{rows.forEach(r=>$('output',r).value='0');updateSim()});updateSim();
 const qty=$('#shop-qty'),order=$('#shop-order'),base=new URL(order.href),fmt=n=>new Intl.NumberFormat('vi-VN').format(n)+'đ';let price=350000;
 function updateOrder(){const n=Number(qty.value),valid=Number.isSafeInteger(n)&&n>=1&&Number.isSafeInteger(n*price);$('#shop-minus').disabled=!valid||n===1;$('#shop-plus').disabled=!valid||n>=10000;$('#shop-total').value=valid?fmt(n*price):'—';order.setAttribute('aria-disabled',String(!valid));$('#shop-status').textContent=valid?'Chưa cần thanh toán trước khi được xác nhận.':'Vui lòng nhập số lượng nguyên từ 1 bộ trở lên.';if(valid){base.searchParams.set('entry.728270683',String(n));order.href=base.href}}
 qty.addEventListener('input',updateOrder);$('#shop-minus').addEventListener('click',()=>{qty.value=String(Math.max(1,Number(qty.value)-1));updateOrder()});$('#shop-plus').addEventListener('click',()=>{qty.value=String(Number(qty.value)+1);updateOrder()});order.addEventListener('click',e=>{if(order.getAttribute('aria-disabled')==='true'){e.preventDefault();qty.focus();return}if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();const panel=$('#shop-form-panel'),frame=$('#shop-iframe'),u=new URL(order.href);$('#shop-external').href=u.href;u.searchParams.set('embedded','true');if(panel.hidden||frame.src!==u.href)frame.src=u.href;panel.hidden=false;order.setAttribute('aria-expanded','true');panel.scrollIntoView({block:'start',behavior:'auto'});scheduleScroll()});
 $('#shop-close').addEventListener('click',()=>{const panel=$('#shop-form-panel');panel.hidden=true;$('#shop-iframe').removeAttribute('src');order.setAttribute('aria-expanded','false');order.focus({preventScroll:true});order.scrollIntoView({block:'center',behavior:'auto'});scheduleScroll()});
 const feedback=$('#feedback-open');feedback.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();const panel=$('#feedback-form-panel'),frame=$('#feedback-iframe'),u=new URL(feedback.href);u.searchParams.set('embedded','true');if(panel.hidden)frame.src=u.href;panel.hidden=false;feedback.setAttribute('aria-expanded','true');panel.scrollIntoView({block:'start',behavior:'auto'});scheduleScroll()});$('#feedback-close').addEventListener('click',()=>{$('#feedback-form-panel').hidden=true;$('#feedback-iframe').removeAttribute('src');feedback.setAttribute('aria-expanded','false');feedback.focus({preventScroll:true});feedback.scrollIntoView({block:'center',behavior:'auto'});scheduleScroll()});addEventListener('luan-hoi-config',e=>{if(Number.isSafeInteger(e.detail?.price)&&e.detail.price>=0){price=e.detail.price;updateOrder()}});updateOrder();
 // The dragon owns a single viewport canvas, behind all section content.
 // Geometry is independent of layout; motion sleeps when the visitor stops interacting.
 const canvas=$('#dragon'),ctx=canvas.getContext('2d');
 const headArt=new Image();
 headArt.decoding='async';
 headArt.src='./assets/images/celestial-dragon-head.webp?v=1';
 let w=0,h=0,points=[],raf=0,lastPaint=0,lastInput=0,tx=0,ty=0,alpha=0,heading=0,faceUp=1,compact=false,unit=1;
 const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
 const mix=(a,b,k)=>a+(b-a)*k;
 const TAU=Math.PI*2;
 function resize(){
  if(!ctx)return;
  w=innerWidth;h=innerHeight;compact=matchMedia('(pointer:coarse)').matches||w<=760;
  const dpr=Math.min(devicePixelRatio||1,compact?1:1.25);
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  unit=compact?clamp(w/500,.66,.9):clamp(w/1200,.85,1.24);
  tx=w*.78;ty=h*.32;
  const count=compact?28:43,gap=10*unit;
  points=Array.from({length:count},(_,i)=>({x:tx-i*gap*.9,y:ty+Math.sin(i*.22)*34*unit+i*gap*.1}));
  heading=0;faceUp=1;clear();
 }
 function clear(){if(raf)cancelAnimationFrame(raf);raf=0;alpha=0;ctx?.clearRect(0,0,w,h)}
 function start(){if(!ctx||paused||reduced.matches||document.hidden||dialog.open)return;if(!raf)raf=requestAnimationFrame(frame)}
 function widthAt(i){
  const t=i/(points.length-1);
  return unit*(2.1+12.8*Math.pow(1-t,.62)+3*Math.sin(t*Math.PI));
 }
 function tangent(i){
  const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
  const x=a.x-b.x,y=a.y-b.y,len=Math.hypot(x,y)||1;
  return {x:x/len,y:y/len,nx:-y/len,ny:x/len};
 }
 function smoothLine(list){
  if(list.length<2)return;
  ctx.moveTo(list[0].x,list[0].y);
  for(let i=1;i<list.length-1;i++)ctx.quadraticCurveTo(list[i].x,list[i].y,(list[i].x+list[i+1].x)*.5,(list[i].y+list[i+1].y)*.5);
  const p=list[list.length-1];ctx.lineTo(p.x,p.y);
 }
 function ribbon(left,right){
  ctx.beginPath();smoothLine(left);
  const rev=right.slice().reverse();ctx.lineTo(rev[0].x,rev[0].y);
  for(let i=1;i<rev.length-1;i++)ctx.quadraticCurveTo(rev[i].x,rev[i].y,(rev[i].x+rev[i+1].x)*.5,(rev[i].y+rev[i+1].y)*.5);
  ctx.lineTo(rev[rev.length-1].x,rev[rev.length-1].y);ctx.closePath();
 }
 function drawFoot(i,side){
  const p=points[i],t=tangent(i),r=widthAt(i);
  ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(t.y,t.x));ctx.scale(unit,side*unit);const base=r/unit*.7;
  // Jointed jade leg, golden wrist and three delicate talons.
  ctx.beginPath();ctx.moveTo(4,base);ctx.bezierCurveTo(2,base+6,-6,base+8,-12,base+17);ctx.quadraticCurveTo(-14,base+24,-5,base+27);ctx.lineTo(6,base+24);
  ctx.strokeStyle='#ac7e38';ctx.lineWidth=8;ctx.lineCap='round';ctx.stroke();
  ctx.strokeStyle='#315749';ctx.lineWidth=5.3;ctx.stroke();
  ctx.strokeStyle='#f0d08b';ctx.lineWidth=1.4;
  ctx.beginPath();ctx.moveTo(-8,base+24);ctx.quadraticCurveTo(-15,base+31,-12,base+35);ctx.moveTo(-2,base+25);ctx.quadraticCurveTo(0,base+34,5,base+34);ctx.moveTo(4,base+23);ctx.quadraticCurveTo(15,base+26,14,base+31);ctx.stroke();
  ctx.restore();
 }
 function drawTail(){
  const i=points.length-1,p=points[i],t=tangent(i);
  ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(t.y,t.x));ctx.scale(unit,unit);
  const g=ctx.createLinearGradient(-39,0,5,0);g.addColorStop(0,'#e9c471');g.addColorStop(.55,'#557958');g.addColorStop(1,'#24473a');
  ctx.beginPath();ctx.moveTo(3,0);ctx.bezierCurveTo(-7,-9,-21,-18,-30,-13);ctx.quadraticCurveTo(-23,-5,-39,0);ctx.quadraticCurveTo(-24,4,-30,12);ctx.bezierCurveTo(-16,15,-4,6,3,0);ctx.closePath();
  ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#d6b36a';ctx.lineWidth=1.25;ctx.stroke();
  ctx.beginPath();ctx.moveTo(-1,0);ctx.quadraticCurveTo(-19,-2,-33,0);ctx.strokeStyle='#efd293';ctx.lineWidth=.8;ctx.stroke();ctx.restore();
 }
 function drawHead(){
  const head=points[0];
  const size=unit*(compact?138:165);
  ctx.save();ctx.translate(head.x,head.y);ctx.rotate(heading);ctx.scale(1,faceUp);
  if(headArt.complete&&headArt.naturalWidth){
   const sw=size,sh=size*headArt.naturalHeight/headArt.naturalWidth;
   ctx.drawImage(headArt,-sw*.29,-sh*.77,sw,sh);
  }else{
   // Safe fallback remains available while the small WebP loads.
   ctx.scale(unit,unit);ctx.fillStyle='#3c6550';ctx.strokeStyle='#edc986';ctx.lineWidth=1.5;
   ctx.beginPath();ctx.moveTo(-19,-12);ctx.quadraticCurveTo(-6,-22,11,-11);ctx.lineTo(28,-4);ctx.lineTo(25,5);ctx.lineTo(10,9);ctx.quadraticCurveTo(-3,20,-19,10);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.beginPath();ctx.moveTo(-6,-12);ctx.quadraticCurveTo(-7,-25,-21,-29);ctx.moveTo(3,-14);ctx.quadraticCurveTo(4,-26,-7,-31);ctx.moveTo(25,-2);ctx.quadraticCurveTo(40,-15,48,-6);ctx.moveTo(25,3);ctx.quadraticCurveTo(40,14,48,8);ctx.stroke();
   ctx.fillStyle='#fbe6ac';ctx.beginPath();ctx.arc(10,-5,2.5,0,TAU);ctx.fill();
  }
  ctx.restore();
 }
 function render(now){
  ctx.clearRect(0,0,w,h);ctx.globalAlpha=alpha;
  ctx.lineJoin='round';ctx.lineCap='round';
  const left=[],right=[],normals=[];
  for(let i=0;i<points.length;i++){
   const p=points[i],t=tangent(i),r=widthAt(i);normals.push(t);
   left.push({x:p.x+t.nx*r,y:p.y+t.ny*r});right.push({x:p.x-t.nx*r,y:p.y-t.ny*r});
  }
  // Limb and tail behind the long, tapered ribbon.
  drawTail();drawFoot(Math.floor(points.length*.23),1);drawFoot(Math.floor(points.length*.42),-1);drawFoot(Math.floor(points.length*.65),1);
  // Antique gold dorsal fins follow the curvature.
  ctx.fillStyle='#bd9653';ctx.strokeStyle='#edd190';ctx.lineWidth=.7*unit;
  for(let i=3;i<points.length-3;i+=2){
   const p=right[i],t=normals[i],r=widthAt(i),tip=r*.72+3*unit;
   ctx.beginPath();ctx.moveTo(p.x+t.x*3*unit,p.y+t.y*3*unit);
   ctx.quadraticCurveTo(p.x-t.nx*tip-t.x*7*unit,p.y-t.ny*tip-t.y*7*unit,p.x-t.x*11*unit,p.y-t.y*11*unit);ctx.closePath();ctx.fill();ctx.stroke();
  }
  // Jade body with warm gold rim and softer belly.
  const head=points[0],tail=points[points.length-1],g=ctx.createLinearGradient(head.x,head.y,tail.x,tail.y);
  g.addColorStop(0,'#25493b');g.addColorStop(.33,'#52755b');g.addColorStop(.68,'#315746');g.addColorStop(1,'#9a9058');
  ribbon(left,right);ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#9a703e';ctx.lineWidth=2.4*unit;ctx.stroke();ctx.strokeStyle='#e0be76';ctx.lineWidth=.9*unit;ctx.stroke();
  const bellyInner=points.map((p,i)=>({x:p.x+normals[i].nx*widthAt(i)*.42,y:p.y+normals[i].ny*widthAt(i)*.42}));
  ribbon(left,bellyInner);ctx.fillStyle='#c4a66c';ctx.fill();ctx.strokeStyle='#d9be87';ctx.lineWidth=.6*unit;ctx.stroke();
  // Small interlocking scale motifs; no expensive shadows or filters per frame.
  ctx.strokeStyle='#e0bf79';ctx.lineWidth=.65*unit;ctx.beginPath();
  for(let i=2;i<points.length-3;i++){
   const p=points[i],t=normals[i],r=widthAt(i),d=4.5*unit;
   for(let band of [-.48,.02]){
    const bx=p.x+t.nx*r*band,by=p.y+t.ny*r*band;
    ctx.moveTo(bx+t.nx*r*.25+t.x*d,by+t.ny*r*.25+t.y*d);
    ctx.quadraticCurveTo(bx-t.x*d*1.7,by-t.y*d*1.7,bx-t.nx*r*.25+t.x*d,by-t.ny*r*.25+t.y*d);
   }
   const a=bellyInner[i],b=left[i];
   ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo((a.x+b.x)/2-t.x*3*unit,(a.y+b.y)/2-t.y*3*unit,b.x,b.y);
  }ctx.stroke();
  ctx.beginPath();smoothLine(right.map((p,i)=>({x:mix(p.x,points[i].x,.23),y:mix(p.y,points[i].y,.23)})));ctx.strokeStyle='#e9d099';ctx.lineWidth=1.2*unit;ctx.stroke();
  // A sparse trail of gilded motes, integrated in the same canvas.
  ctx.fillStyle='#e9c47c';
  for(let i=4;i<points.length;i+=7){const p=points[i],t=normals[i],phase=now*.0014+i*.7;const a=(Math.sin(phase)+1)*.5;ctx.globalAlpha=alpha*(.22+a*.36);ctx.beginPath();ctx.arc(p.x-t.nx*(widthAt(i)+10*unit),p.y-t.ny*(widthAt(i)+10*unit),1.1*unit+a*.8*unit,0,TAU);ctx.fill()}
  ctx.globalAlpha=alpha;drawHead();ctx.globalAlpha=1;
 }
 function frame(now){
  raf=0;
  if(paused||reduced.matches||document.hidden||dialog.open){clear();return}
  if(now-lastPaint<(compact?50:32)){raf=requestAnimationFrame(frame);return}
  const dt=lastPaint?Math.min(80,now-lastPaint):33;lastPaint=now;
  const idle=now-lastInput,settled=idle>2400;
  // Fade to a still illustration after movement; leave no continuous animation task.
  const goal=settled?.34:1;
  alpha=mix(alpha,goal,Math.min(1,dt/240));
  const head=points[0],dx=tx-head.x,dy=ty-head.y;
  if(Math.hypot(dx,dy)>1.5){
   const desired=Math.atan2(dy,dx),diff=Math.atan2(Math.sin(desired-heading),Math.cos(desired-heading));
   heading+=diff*Math.min(.23,dt/175);
   if(Math.cos(heading)>.30)faceUp=1;else if(Math.cos(heading)<-.30)faceUp=-1;
  }
  const k=1-Math.pow(.84,dt/32);head.x+=dx*k;head.y+=dy*k;
  const gap=10*unit;
  for(let i=1;i<points.length;i++){
   const p=points[i],prev=points[i-1],vx=p.x-prev.x,vy=p.y-prev.y,len=Math.hypot(vx,vy)||1;
   let x=prev.x+vx/len*gap,y=prev.y+vy/len*gap;
   if(i>1){const prev2=points[i-2],ax=prev.x-prev2.x,ay=prev.y-prev2.y,alen=Math.hypot(ax,ay)||1,f=Math.sin(i*.29-now*.004)*.36*unit;x+=-ay/alen*f;y+=ax/alen*f}
   p.x=mix(p.x,x,.58);p.y=mix(p.y,y,.58);
  }
  render(now);
  if(settled&&Math.abs(alpha-goal)<.012){alpha=goal;render(now);return}
  raf=requestAnimationFrame(frame);
 }
 function aim(x,y){
  if(paused||reduced.matches||dialog.open)return;
  const edge=compact?42:85;
  tx=clamp(x,edge,w-edge);ty=clamp(y,edge,h-edge);lastInput=performance.now();start();
 }
 addEventListener('pointermove',e=>aim(e.clientX+(e.pointerType==='touch'?35:27),e.clientY-20),{passive:true});
 addEventListener('scroll',()=>{if(!paused&&!dialog.open)aim(w*.78,h*.37+Math.sin(scrollY*.0018)*h*.13)},{passive:true});
 let resizeTimer;addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{resize();if(!paused)aim(w*.78,h*.32)},180)},{passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()});
 function syncMotion(){motion.setAttribute('aria-pressed',String(paused));motion.textContent=paused?'▶':'Ⅱ';motion.setAttribute('aria-label',paused?'Bật hiệu ứng nền':'Tạm dừng hiệu ứng nền');if(paused)clear()}
 motion.addEventListener('click',()=>{paused=!paused;syncMotion();if(!paused)aim(w*.78,h*.3)});
 reduced.addEventListener?.('change',()=>{paused=reduced.matches;syncMotion();if(!paused)aim(w*.78,h*.3)});
 resize();syncMotion();if(!paused)aim(w*.78,h*.31);
})();
