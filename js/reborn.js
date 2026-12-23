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
 let trigger=null,castTimer=0,castFrame=0;

 // Elemental card magic and soft ambient light; all additions are decorative.
 const particleField=$('.spell-particles');
 for(let i=0;i<16;i++){const mote=document.createElement('i');mote.style.setProperty('--a',i*22.5+'deg');mote.style.setProperty('--delay',(i%4)*45+'ms');particleField.append(mote)}
 const spellFront=document.createElement('div');spellFront.className='spell-front';spellFront.setAttribute('aria-hidden','true');
 for(let i=0;i<10;i++){const star=document.createElement('i');star.style.setProperty('--a',i*36+'deg');star.style.setProperty('--delay',(i%5)*65+'ms');spellFront.append(star)}
 modalArt.append(spellFront);
 // Animate only the visible section; keep all content in normal document flow.
 const ambientSections=$$('main>section');
 const ambientObserver='IntersectionObserver' in window?new IntersectionObserver(entries=>entries.forEach(e=>{
   e.target.classList.toggle('ambient-visible',e.isIntersecting);if(e.isIntersecting)e.target.classList.add('ambient-entered')
 }),{threshold:0}):null;
 for(const section of ambientSections){
  const layer=document.createElement('div');layer.className='ambient-field';layer.setAttribute('aria-hidden','true');
  const hero=section.classList.contains('hero'),dark=section.classList.contains('dark'),enlightened=section.id==='dai-giac-ngo';
  if(hero||enlightened){
   layer.classList.add(hero?'hero-field':'enlightenment-field');
   const anchor=document.createElement('div');anchor.className='celestial-wheel';
   for(const name of ['wheel-light','wheel-ring']){const item=document.createElement('i');item.className=name;anchor.append(item)}
   layer.append(anchor);
  }
  const mist=document.createElement('i');mist.className='ambient-mist';layer.append(mist);
  if(hero||dark||enlightened){
   for(const name of ['cloud-far','cloud-near','cloud-veil']){
    const cloud=document.createElement('i');cloud.className='celestial-cloud '+name;layer.append(cloud);
   }
  }
  const count=hero?28:dark?12:6;
  for(let i=0;i<count;i++){
   const mote=document.createElement('i');mote.className='ambient-mote'+(i%4===0?' ambient-star':'');
   mote.style.setProperty('--x',((i*37+19)%93+3)+'%');mote.style.setProperty('--y',((i*23+17)%87+4)+'%');
   mote.style.setProperty('--d',6+(i%5)*1.45+'s');mote.style.setProperty('--lag',-(i%7)*1.13+'s');
   mote.style.setProperty('--size',(i%4===0?10:i%3===0?5:3)+'px');
   mote.style.setProperty('--drift',((i%2?1:-1)*(12+i%4*6))+'px');layer.append(mote);
  }
  section.prepend(layer);if(ambientObserver)ambientObserver.observe(section);else section.classList.add('ambient-visible','ambient-entered');
 }
 // Match the halo to the painted wheel through picture source changes and cover cropping.
 const heroImage=$('.hero-art img'),heroArt=$('.hero-art'),heroField=$('.hero-field');
 function alignHeroWheel(){
  if(!heroImage?.naturalWidth||!heroField)return;
  const box=heroArt.getBoundingClientRect(),imageBox=heroImage.getBoundingClientRect();
  const nw=heroImage.naturalWidth,nh=heroImage.naturalHeight;
  const scale=Math.max(imageBox.width/nw,imageBox.height/nh);
  const mobileArt=heroImage.currentSrc.includes('hero-mobile');
  const position=getComputedStyle(heroImage).objectPosition.split(' ').map(parseFloat);
  const ox=(imageBox.width-nw*scale)*(position[0]/100);
  const oy=(imageBox.height-nh*scale)*(position[1]/100);
  const cx=mobileArt?.512:.708,cy=mobileArt?.406:.402;
  heroField.style.setProperty('--wheel-x',(imageBox.left-box.left+ox+nw*scale*cx)+'px');
  heroField.style.setProperty('--wheel-y',(imageBox.top-box.top+oy+nh*scale*cy)+'px');
  heroField.style.setProperty('--wheel-size',(nw*scale*(mobileArt?.68:.396))+'px');
 }
 heroImage?.addEventListener('load',alignHeroWheel);
 if('ResizeObserver' in window&&heroArt)new ResizeObserver(alignHeroWheel).observe(heroArt);
 else addEventListener('resize',alignHeroWheel,{passive:true});
 alignHeroWheel();
 // Keep the enlightenment halo centered on its artwork as the split layout stacks.
 const enlightenment=$('#dai-giac-ngo'),buddhaArt=$('.buddha-art',enlightenment),enlightenmentField=$('.enlightenment-field',enlightenment);
 function alignEnlightenmentWheel(){
  if(!buddhaArt||!enlightenmentField)return;
  const sectionBox=enlightenmentField.getBoundingClientRect(),artBox=buddhaArt.getBoundingClientRect();
  enlightenmentField.style.setProperty('--wheel-x',(artBox.left-sectionBox.left+artBox.width/2)+'px');
  enlightenmentField.style.setProperty('--wheel-y',(artBox.top-sectionBox.top+artBox.height/2)+'px');
  enlightenmentField.style.setProperty('--wheel-size',(Math.max(artBox.width,artBox.height)*1.08)+'px');
 }
 if('ResizeObserver' in window&&enlightenment&&buddhaArt){
  const enlightenmentObserver=new ResizeObserver(alignEnlightenmentWheel);
  enlightenmentObserver.observe(enlightenment);enlightenmentObserver.observe(buddhaArt);
 }else addEventListener('resize',alignEnlightenmentWheel,{passive:true});
 $('.buddha-art>img')?.addEventListener('load',alignEnlightenmentWheel);
 alignEnlightenmentWheel();
 // A single reusable spotlight follows the pointer across a card; no repeated DOM allocations.
 const finePointer=matchMedia('(hover: hover) and (pointer: fine)');
 const cardGlow=document.createElement('span');cardGlow.className='card-glow';cardGlow.setAttribute('aria-hidden','true');
 let hoveredCard=null,hoverFrame=0,hoverX=0,hoverY=0;
 function resetGlow(){if(hoverFrame)cancelAnimationFrame(hoverFrame);hoverFrame=0;hoveredCard=null;cardGlow.remove()}
 function paintGlow(){
   hoverFrame=0;if(!hoveredCard||paused||reduced.matches||document.hidden){resetGlow();return}
   const r=hoveredCard.getBoundingClientRect();
   cardGlow.style.transform='translate3d('+(hoverX-r.left-70)+'px,'+(hoverY-r.top-70)+'px,0)';
 }
 document.addEventListener('pointerover',e=>{
   if(paused||reduced.matches||!finePointer.matches||e.pointerType==='touch')return;
   const card=e.target.closest?.('.art-button');if(!card||card===hoveredCard)return;
   resetGlow();hoveredCard=card;hoverX=e.clientX;hoverY=e.clientY;card.append(cardGlow);paintGlow();
 },{passive:true});
 document.addEventListener('pointermove',e=>{
   if(!hoveredCard)return;hoverX=e.clientX;hoverY=e.clientY;if(!hoverFrame)hoverFrame=requestAnimationFrame(paintGlow)
 },{passive:true});
 document.addEventListener('pointerout',e=>{if(hoveredCard&&hoveredCard.contains(e.target)&&!(e.relatedTarget instanceof Node&&hoveredCard.contains(e.relatedTarget)))resetGlow()},{passive:true});
 finePointer.addEventListener?.('change',resetGlow);
 // One bounded, reusable burst responds to taps, mouse clicks and keyboard activation.
 const tapSpell=document.createElement('div');tapSpell.className='tap-spell';tapSpell.setAttribute('aria-hidden','true');
 const tapRing=document.createElement('b');tapRing.className='tap-ring';tapSpell.append(tapRing);
 const tapHalo=document.createElement('b');tapHalo.className='tap-halo';tapSpell.append(tapHalo);
 for(let i=0;i<8;i++){const spark=document.createElement('i');spark.style.setProperty('--a',i*45+'deg');tapSpell.append(spark)}
 document.body.append(tapSpell);
 let tapFrame=0,tapTimer=0;
 function stopTap(){cancelAnimationFrame(tapFrame);clearTimeout(tapTimer);tapFrame=0;tapSpell.classList.remove('active')}
 document.addEventListener('click',e=>{
   if(paused||reduced.matches||document.hidden||dialog.open)return;
   const el=e.target.closest?.('button,a,summary');
   if(!el||el.disabled||el.getAttribute('aria-disabled')==='true'||el===motion||el.matches('.art-button,#realm-detail,#chance-draw'))return;
   const r=el.getBoundingClientRect();if(!r.width||!r.height)return;
   const x=e.detail?e.clientX:r.left+r.width/2,y=e.detail?e.clientY:r.top+r.height/2;
   stopTap();tapSpell.style.left=Math.min(innerWidth-36,Math.max(36,x))+'px';tapSpell.style.top=Math.min(innerHeight-36,Math.max(36,y))+'px';
   tapSpell.style.setProperty('--tap-color',el.closest('.paper')?'#b98936':'#ffe0a0');
   tapFrame=requestAnimationFrame(()=>{tapFrame=requestAnimationFrame(()=>{if(paused||dialog.open)return;tapSpell.classList.add('active');tapTimer=setTimeout(stopTap,760)})});
 },true);
 document.addEventListener('visibilitychange',()=>{root.classList.toggle('motion-hidden',document.hidden);if(document.hidden){resetGlow();stopTap()}});
 function stopDecorations(){resetGlow();stopTap();clearTimeout(castTimer);cancelAnimationFrame(castFrame);spell.classList.remove('active');modalArt.classList.remove('cast');$('.realm-art')?.classList.remove('realm-awaken');$('.sim-result')?.classList.remove('sim-awaken');$('#realm-card')?.getAnimations?.().forEach(a=>a.cancel());$('#sim-score')?.getAnimations?.().forEach(a=>a.cancel());$('.oracle-rotor')?.getAnimations?.().forEach(a=>a.cancel());$('.oracle-stage')?.classList.remove('casting')}
 function cast(){
  if(paused||reduced.matches)return;clearTimeout(castTimer);cancelAnimationFrame(castFrame);
  spell.classList.remove('active');modalArt.classList.remove('cast');
  // Separate the removal and replay by a frame without synchronous layout reads.
  castFrame=requestAnimationFrame(()=>{castFrame=requestAnimationFrame(()=>{if(!dialog.open||paused)return;spell.classList.add('active');modalArt.classList.add('cast');castTimer=setTimeout(()=>{spell.classList.remove('active');modalArt.classList.remove('cast')},1750)})});
 }
 function openCard(data,source){trigger=source;modalImage.src='./assets/images/'+data.art;modalImage.alt=data.title;$('#modal-title').textContent=data.title;$('#modal-meta').textContent=data.meta;$('#modal-text').textContent=data.desc;modalArt.style.setProperty('--spell',colors[data.tone]||colors.gold);modalArt.dataset.tone=data.tone||'gold';if(!dialog.open)dialog.showModal();cast()}
 document.addEventListener('click',e=>{const b=e.target.closest('.art-button[data-art]');if(b)openCard(b.dataset,b)});
 $('.modal-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 dialog.addEventListener('close',()=>{clearTimeout(castTimer);cancelAnimationFrame(castFrame);spell.classList.remove('active');modalArt.classList.remove('cast');trigger?.focus({preventScroll:true});trigger=null});
 $('#spell-replay').addEventListener('click',cast);
 const realms=$$('.realm-item'),realmBg=$('#realm-bg'),realmCard=$('#realm-card'),bgList=['canh-dia-nguc-7fc2aba8.webp','canh-dia-nguc-7fc2aba8.webp','banh-xe-luan-hoi-phat-sang-tren-quan-the-nui-va-den-dai-bd4ea583.webp','banh-xe-luan-hoi-phat-sang-tren-quan-the-nui-va-den-dai-bd4ea583.webp','artwork-a-tu-la-637efefb.webp','canh-gioi-giai-thoat-16df4faa.webp','canh-gioi-phat-253b2e6e.webp'];
 let realmIndex=0;
 function realmData(i){const el=realms[i];return{art:$('img',el).getAttribute('src').split('/').pop(),title:$('h3',el).textContent,desc:$('p',el).textContent,meta:$('b',el).textContent+' · '+$('.realm-top span:last-child',el).textContent,tone:['fire','violet','earth','jade','fire','water','gold'][i]}}
 function selectRealm(i){realmIndex=(i+realms.length)%realms.length;const data=realmData(realmIndex);realms.forEach((el,n)=>el.setAttribute('aria-pressed',String(n===realmIndex)));realmCard.src='./assets/images/'+data.art;realmCard.removeAttribute('srcset');realmCard.alt=data.title;realmBg.src='./assets/images/'+bgList[realmIndex];realmBg.removeAttribute('srcset');$('#realm-index').textContent='Cõi '+String(realmIndex+1).padStart(2,'0')+' / 07';$('#realm-name').textContent=data.title;$('#realm-text').textContent=data.desc;$('#realm-cost').textContent=$('.realm-top span:last-child',realms[realmIndex]).textContent;if(!paused&&!reduced.matches){const art=$('.realm-art');art.style.setProperty('--realm-light',colors[data.tone]||colors.gold);art.getAnimations?.().forEach(a=>a.cancel());realmCard.getAnimations?.().forEach(a=>a.cancel());realmCard.animate([{transform:'translateY(3px) scale(.975)'},{transform:'translateY(-3px) scale(1.025)',offset:.42},{transform:'none'}],{duration:560,easing:'cubic-bezier(.22,.61,.36,1)'});art.classList.remove('realm-awaken');requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!paused)art.classList.add('realm-awaken')}))}}
 realms.forEach((r,i)=>r.addEventListener('click',()=>selectRealm(i)));$('#realm-prev').addEventListener('click',()=>selectRealm(realmIndex-1));$('#realm-next').addEventListener('click',()=>selectRealm(realmIndex+1));$('#realm-detail').addEventListener('click',e=>openCard(realmData(realmIndex),e.currentTarget));
 $$('.filter-bar [data-filter]').forEach(b=>b.addEventListener('click',()=>{$$('.filter-bar [data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));$$('.main-cards .tile').forEach(x=>x.hidden=b.dataset.filter!=='all'&&x.dataset.group!==b.dataset.filter);scheduleScroll()}));
 const chanceDeck=$$('.chance-grid .tile').flatMap(el=>Array.from({length:Number(el.dataset.count)},()=>$('.art-button',el).dataset));$('#chance-draw').addEventListener('click',e=>openCard(chanceDeck[Math.floor(Math.random()*chanceDeck.length)],e.currentTarget));
 // Independent daily oracle: original reflection texts, not the 20-card gameplay deck.
 const oracleDeck=[["Mây Tan","Sáng tỏ","Mây che núi, không che được đường. Khi tâm lắng, lối đi tưởng chừng khuất sẽ dần hiện rõ.","Đừng vội tìm mọi câu trả lời. Hãy dành thời gian phân biệt điều mình biết và điều mình đang suy đoán."],["Sen Nở","Khởi đầu","Sen vươn khỏi bùn mà không quên nơi mình đã lớn. Một bước nhỏ hôm nay có thể mở ra một hướng mới.","Chọn một việc tốt để bắt đầu, dù nhỏ. Không cần đợi mọi điều trở nên hoàn hảo."],["Gió Thuận","Thời cơ","Gió nhẹ nâng cánh, nhưng người cầm lái vẫn phải biết mình muốn đi đâu.","Nếu có lời mời hoặc ý tưởng mới, hãy cân nhắc giá trị thực sự trước khi nhận lời."],["Đèn Tâm","Tĩnh tâm","Một ngọn đèn đủ soi bước chân gần nhất, không cần chiếu sáng cả con đường.","Tập trung vào việc trong tầm tay. Hoàn thành từng bước thay vì lo lắng về cả hành trình."],["Nước Chảy","Linh hoạt","Dòng nước không tranh với đá, nhưng vẫn tìm được đường qua.","Nếu bị cản trở, thử đổi cách làm hoặc lắng nghe một góc nhìn khác."],["Hạt Giống","Kiên nhẫn","Hạt giống chưa nảy mầm không có nghĩa là đất đã quên nó.","Tiếp tục vun bồi điều quan trọng. Đánh giá tiến bộ qua những việc mình đã làm, không chỉ qua kết quả tức thì."],["Trăng Khuyết","Chấp nhận","Trăng khuyết không mất đi ánh sáng; có những điều cần thời gian mới tròn đầy.","Cho phép mình chưa hoàn thiện. Hãy điều chỉnh một điều nhỏ thay vì tự trách."],["Cầu Đá","Kết nối","Chiếc cầu nối hai bờ bằng những viên đá bình thường được đặt đúng chỗ.","Chủ động hỏi han một người hoặc làm rõ một hiểu lầm bằng sự chân thành."],["Chuông Sớm","Thức tỉnh","Một tiếng chuông có thể đánh thức sự chú ý đã ngủ quên.","Dừng một thói quen làm mất thời gian và dành khoảng trống đó cho điều bạn trân trọng."],["Cánh Chim","Tự do","Cánh chim nhẹ hơn khi thôi mang những hòn đá không thuộc về mình.","Xem lại một cam kết không còn phù hợp; trao đổi rõ ràng trước khi buông bỏ."],["Đường Núi","Bền chí","Núi cao không đòi người đi phải đến đỉnh trong một ngày.","Chia mục tiêu lớn thành vài bước thực tế và chọn bước đầu tiên."],["Bình Minh","Hy vọng","Bình minh không xóa đêm qua, nhưng mang đến một khoảng trời mới.","Nếu hôm qua chưa như ý, thử bắt đầu lại bằng một lựa chọn khác hôm nay."],["Rừng Tĩnh","Lắng nghe","Trong rừng yên, ngay cả tiếng lá rơi cũng có thể được nghe thấy.","Lắng nghe người đối diện trọn vẹn trước khi giải thích quan điểm của mình."],["Hương Trầm","Biết đủ","Một làn hương nhẹ đủ làm căn phòng khác đi, không cần đầy khói.","Nhận ra điều đang có giá trị và dành thời gian tận hưởng nó."],["Bếp Ấm","Chăm sóc","Lửa nhỏ giữ hơi ấm bền hơn ngọn lửa bùng lên rồi tắt.","Dành thời gian nghỉ ngơi và quan tâm người thân; đừng biến sự tận tâm thành kiệt sức."],["Lá Rơi","Buông xả","Cây buông lá để giữ sức cho mùa mới.","Tìm một việc không cần thiết để bỏ bớt khỏi danh sách hôm nay."],["Đá Ngọc","Rèn luyện","Viên ngọc hiện vẻ đẹp qua những lần mài công phu.","Chấp nhận góp ý hữu ích. Chọn một kỹ năng để luyện tập đều đặn."],["Mưa Nhẹ","Hồi phục","Mưa không cần ầm ỹ mới làm đất mềm trở lại.","Cho mình một khoảng lặng. Làm việc với nhịp độ phù hợp thay vì cố gắng quá sức."],["Thuyền Qua","Chuyển hướng","Thuyền có thể đổi dòng mà vẫn giữ được đích đến.","Khi kế hoạch không còn hiệu quả, xem lại cách thực hiện thay vì bỏ hẳn mục tiêu."],["Gương Sáng","Tự soi","Gương trong phản chiếu cả điều đẹp lẫn điều chưa đẹp.","Nhìn lại hành động gần đây của mình một cách công bằng; nhận trách nhiệm mà không tự kết tội."],["Hoa Đá","Nghị lực","Ngay cả giữa khe đá, một mầm sống vẫn tìm ánh sáng.","Đừng đánh giá khả năng của mình chỉ bằng hoàn cảnh hiện tại. Tìm sự hỗ trợ khi cần."],["Sương Mai","Rõ ràng","Sương tan khi ánh sáng vừa đủ; không phải mọi điều đều cần được thúc ép.","Nếu đứng trước lựa chọn, ghi ra những thông tin còn thiếu và tìm hiểu chúng."],["Dây Đàn","Điều hòa","Dây đàn căng quá dễ đứt, chùng quá không thành tiếng.","Sắp xếp lại thời gian giữa công việc, các mối quan hệ và nghỉ ngơi."],["Bóng Mát","Tử tế","Một bóng cây nhỏ có thể là chỗ nghỉ quý giá của người đi đường.","Thực hiện một việc tử tế vừa sức mà không đòi hỏi sự đáp lại."],["Suối Nguồn","Đổi mới","Nước trở nên trong khi có dòng chảy, không phải khi bị giữ lại mãi.","Thử một cách học hoặc làm việc khác để thoát khỏi nếp cũ."],["Vòng Tròn","Nhân quả","Những điều nhỏ được lặp lại trở thành hình dạng của cuộc sống.","Chú ý tới một thói quen hàng ngày và lựa chọn thay đổi theo hướng tích cực."],["Cửa Hé","Khả năng","Một cánh cửa hé mở mời gọi sự tò mò, không buộc ai phải bước qua.","Tìm hiểu một cơ hội mới một cách bình tĩnh, không vội đặt cược vào điều chưa rõ."],["Cỏ Non","Mềm mại","Cỏ non cúi theo gió rồi lại đứng lên.","Trong một cuộc bất đồng, hãy cân nhắc nhường một phần cách làm nhưng vẫn giữ nguyên tắc quan trọng."],["Biển Lặng","Bình an","Mặt biển có lúc yên, có lúc động; cả hai đều thuộc về biển.","Thừa nhận cảm xúc đang có và chờ bình tĩnh trước khi phản ứng."],["Nẻo Về","Định hướng","Đi xa đôi khi là cách nhận ra điều mình muốn gìn giữ.","Tự hỏi mục tiêu hiện tại có còn phù hợp với giá trị của mình hay không."],["Đóa Liên","Chân thành","Đóa hoa đẹp không vì lời khen mà nở; nó nở khi đủ duyên.","Làm điều bạn tin là đúng vì giá trị của việc đó, thay vì chỉ để được công nhận."],["Ánh Sao","Tin tưởng","Một ngôi sao nhỏ cũng đủ nhắc rằng bầu trời không hoàn toàn tối.","Ghi nhận một điều đã làm được và một người đã giúp bạn tiến lên."]].map(([title,theme,verse,advice],i)=>({id:i+1,title,theme,verse,advice}));
 const dayKey=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).filter(p=>['year','month','day'].includes(p.type)).map(p=>p.value).join('-');
 const dailyKey='luan-hoi-oracle-v2',dailyLimit=3;let memoryDaily=null,dailyBusy=false,dailyShownDay='',dailyEffectTimer=0,dailySelectedId=null;
 const dailyButton=$('#daily-draw'),dailyCardEl=$('#daily-card'),dailyRotor=$('.oracle-rotor',dailyCardEl),dailyStage=$('.oracle-stage'),dailyHistory=$('#daily-history'),dailyHistoryItems=$$('.oracle-history-item',dailyHistory);
 function loadDaily(){try{return JSON.parse(localStorage.getItem(dailyKey)||'null')||memoryDaily}catch{return memoryDaily}}
 function saveDaily(value){memoryDaily=value;try{localStorage.setItem(dailyKey,JSON.stringify(value))}catch{}}
 function dailyState(){const day=dayKey(),d=loadDaily();const ids=d?.day===day?[...new Set(Array.isArray(d.ids)?d.ids:[d.id])].filter(id=>oracleDeck.some(q=>q.id===id)).slice(0,dailyLimit):[];return {day,ids}}
 function currentDaily(s){return oracleDeck.find(q=>q.id===(s.ids.includes(dailySelectedId)?dailySelectedId:s.ids[s.ids.length-1]))||null}
 function renderDailyHistory(s,q){dailyHistory.hidden=!s.ids.length;dailyHistoryItems.forEach((button,i)=>{const entry=oracleDeck.find(item=>item.id===s.ids[i]);button.hidden=!entry;button.disabled=dailyBusy;button.dataset.id=entry?.id||'';button.setAttribute('aria-pressed',String(!!entry&&entry.id===q?.id));$('.oracle-history-title',button).textContent=entry?.title||''})}
 function setDailyFace(q){$('#daily-face-number').textContent=q?'Quẻ '+String(q.id).padStart(2,'0'):'';$('#daily-face-title').textContent=q?.title||'';$('#daily-face-theme').textContent=q?.theme||'';$('#daily-face-verse').textContent=q?.verse||''}
 function dailyControls(s){const n=s.ids.length,left=dailyLimit-n;dailyButton.disabled=dailyBusy||left===0;dailyCardEl.disabled=dailyBusy||left===0;dailyButton.textContent=dailyBusy?'Đang mở quẻ…':left===0?'Đã hết lượt hôm nay':n?'Gieo quẻ tiếp theo':'Gieo quẻ hôm nay';dailyCardEl.setAttribute('aria-label',dailyButton.textContent);$('#daily-count').textContent=left?'Còn '+left+'/3 lượt hôm nay':'Đã gieo 3/3 lượt · Quay lại vào ngày mai';$('#daily-result').setAttribute('aria-busy',String(dailyBusy));dailyHistoryItems.forEach(button=>{button.disabled=dailyBusy})}
 function renderDaily(){if(dailyBusy)return;const s=dailyState();if(dailyShownDay!==s.day)dailySelectedId=null;const q=currentDaily(s);dailyShownDay=s.day;setDailyFace(q);dailyCardEl.classList.toggle('revealed',!!q);$('#daily-theme').textContent=q?'Quẻ '+String(q.id).padStart(2,'0')+' · '+q.theme:'Một khoảnh khắc tĩnh tâm';$('#daily-title').textContent=q?q.title:'Lời quẻ của hôm nay';$('#daily-copy').textContent=q?q.verse:'Hít thở sâu, nghĩ về điều bạn đang băn khoăn rồi nhẹ nhàng gieo quẻ.';$('#daily-guidance').hidden=!q;$('#daily-advice').textContent=q?.advice||'';$('#daily-date').textContent=new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',dateStyle:'full'}).format(new Date());dailyControls(s);renderDailyHistory(s,q)}
 function reserveDaily(){const s=dailyState();if(s.ids.length>=dailyLimit)return null;const options=oracleDeck.filter(q=>!s.ids.includes(q.id)),q=options[Math.floor(Math.random()*options.length)];s.ids.push(q.id);saveDaily(s);return {q,s}}
 async function flipDaily(from,to,duration){dailyCardEl.classList.toggle('revealed',to===180);if(paused||reduced.matches||document.hidden||!dailyRotor.animate)return;const effect=dailyRotor.animate([{transform:'rotateY('+from+'deg)'},{transform:'rotateY('+to+'deg)'}],{duration,easing:'cubic-bezier(.3,.08,.2,1)'});try{await effect.finished}catch{}}
 async function drawDaily(){if(dailyBusy)return;dailyBusy=true;dailyControls(dailyState());try{const draw=navigator.locks?.request?await navigator.locks.request(dailyKey,reserveDaily):reserveDaily();if(!draw)return;const {q,s}=draw;dailySelectedId=q.id;dailyControls(s);clearTimeout(dailyEffectTimer);dailyStage.classList.remove('casting');if(dailyCardEl.classList.contains('revealed'))await flipDaily(180,0,360);setDailyFace(q);if(!paused&&!reduced.matches&&!document.hidden){dailyStage.classList.add('casting');dailyEffectTimer=setTimeout(()=>dailyStage.classList.remove('casting'),1250)}await flipDaily(0,180,740)}finally{dailyBusy=false;renderDaily()}}
 dailyButton.addEventListener('click',drawDaily);dailyCardEl.addEventListener('click',drawDaily);
 dailyHistory.addEventListener('click',e=>{const button=e.target.closest('.oracle-history-item');if(!button||dailyBusy)return;const s=dailyState(),id=Number(button.dataset.id);if(!s.ids.includes(id))return;dailySelectedId=id;dailyShownDay=s.day;clearTimeout(dailyEffectTimer);dailyStage.classList.remove('casting');renderDaily()});
 renderDaily();addEventListener('focus',renderDaily);addEventListener('storage',e=>{if(e.key===dailyKey||e.key===null){memoryDaily=null;renderDaily()}});document.addEventListener('visibilitychange',()=>{if(!document.hidden)renderDaily()});setInterval(()=>{if(dailyShownDay!==dayKey())renderDaily()},30000);
 // Catalog is derived from the currently published markup, preventing duplicate rule copies.
 const catalog=[];
 function addCatalog(data,group,price=''){if(data?.art&&!catalog.some(c=>c.art===data.art))catalog.push({...data,group,price})}
 realms.forEach((r,i)=>addCatalog(realmData(i),'realm',$('.realm-top span:last-child',r).textContent));
 $$('.main-cards .tile,.element-grid .tile,.chance-grid .tile').forEach(el=>{const card=$('.art-button',el);if(card)addCatalog(card.dataset,el.closest('.chance-grid')?'chance':el.closest('.element-grid')?'element':el.dataset.group==='resource'?'resource':'function',$('.price-tag',el)?.textContent|| (el.closest('.element-grid')?'2 Phước (Ngũ Hành)':''))});
 $$('[data-art][data-title^="Oán Hận"]').forEach(el=>addCatalog(el.dataset,'token'));
 const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase().trim();
 const search=$('#catalog-search'),catGroup=$('#catalog-group'),grid=$('#catalog-grid'),more=$('#catalog-more');let catalogLimit=12;
 const groupNames={realm:'Cõi',resource:'Tài nguyên',function:'Chức năng',element:'Ngũ Hành',chance:'Cơ Duyên',token:'Oán Hận'};
 function renderCatalog(){const q=normalize(search.value),group=catGroup.value;const list=catalog.filter(c=>(group==='all'||c.group===group)&&normalize([c.title,c.desc,c.meta,c.price,groupNames[c.group]].join(' ')).includes(q));const fragment=document.createDocumentFragment();
 for(const c of list.slice(0,catalogLimit)){const article=document.createElement('article');article.className='catalog-card';const b=document.createElement('button');b.type='button';b.className='art-button';Object.assign(b.dataset,{art:c.art,title:c.title,meta:c.price?c.meta+' · '+c.price:c.meta,desc:c.desc,tone:c.tone||'gold'});b.setAttribute('aria-label','Xem '+c.title);const img=document.createElement('img');img.src='./assets/images/'+c.art;img.width=475;img.height=681;img.alt=c.title;img.loading='lazy';img.decoding='async';b.append(img);const copy=document.createElement('div');const meta=document.createElement('p');meta.className='eyebrow small';meta.textContent=groupNames[c.group];const title=document.createElement('h3');title.textContent=c.title;const desc=document.createElement('p');desc.textContent=c.desc;copy.append(meta,title,desc);if(c.price){const price=document.createElement('span');price.className='price-tag';price.textContent=c.price;copy.append(price)}article.append(b,copy);fragment.append(article)}
 grid.replaceChildren(fragment);$('#catalog-count').textContent=list.length?'Hiển thị '+Math.min(catalogLimit,list.length)+' / '+list.length+' mẫu thẻ':'Không tìm thấy thẻ phù hợp.';more.hidden=catalogLimit>=list.length;scheduleScroll()}
 function resetCatalog(){catalogLimit=12;renderCatalog()}search.addEventListener('input',resetCatalog);catGroup.addEventListener('change',resetCatalog);more.addEventListener('click',()=>{catalogLimit+=12;renderCatalog()});renderCatalog();

 let target=7,lastSimScore=null,lastSimBlocked=false;const rows=$$('.sim-row');
 function simPlayers(){return {4:2,7:3,10:4}[target]}
 function simLimit(row){const index=rows.indexOf(row);if(index===0)return 60;const other=rows.slice(1).reduce((n,r)=>n+(r===row?0:Number($('output',r).value)),0);return Math.max(0,Math.min(index===2?15:index===3?6:48,5*(simPlayers()-1)-other))}
 function normalizeSim(){let remaining=5*(simPlayers()-1);rows.forEach((r,i)=>{const out=$('output',r),limit=i===0?60:Math.min(remaining,i===2?15:i===3?6:48);out.value=String(Math.max(0,Math.min(limit,Number(out.value))));if(i)remaining-=Number(out.value)})}
 function updateSim(){normalizeSim();let score=0;rows.forEach(r=>{const n=Number($('output',r).value);score+=n*Number(r.dataset.weight);$('[data-delta="-1"]',r).disabled=n===0;$('[data-delta="1"]',r).disabled=n>=simLimit(r)});$('#sim-score').textContent=score+' / '+target;$('#sim-meter').max=target;$('#sim-meter').value=Math.min(score,target);const result=$('.sim-result'),blocked=score>=target;result.classList.toggle('blocked',blocked);
  if(lastSimScore!==null&&score!==lastSimScore&&!paused&&!reduced.matches){const value=$('#sim-score');value.getAnimations?.().forEach(a=>a.cancel());value.animate([{transform:'scale(.96)'},{transform:'scale(1.045)',offset:.42},{transform:'none'}],{duration:350,easing:'ease-out'})}
  if(lastSimScore!==null&&blocked&&!lastSimBlocked&&!paused&&!reduced.matches){result.classList.remove('sim-awaken');requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!paused)result.classList.add('sim-awaken')}))}
  lastSimScore=score;lastSimBlocked=blocked;$('#sim-title').textContent=score>=target?'Đủ điểm cản':'Chưa đủ điểm cản';$('#sim-copy').textContent=score>=target?'Người thử thất bại; trở về A Tu La.':'Còn thiếu '+(target-score)+' điểm để cản.'}
 $$('[data-players]').forEach(b=>b.addEventListener('click',()=>{target={2:4,3:7,4:10}[b.dataset.players];$$('[data-players]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));updateSim()}));
 rows.forEach(r=>$$('[data-delta]',r).forEach(b=>b.addEventListener('click',()=>{const out=$('output',r);out.value=String(Math.max(0,Math.min(simLimit(r),Number(out.value)+Number(b.dataset.delta))));updateSim()})));$('#sim-reset').addEventListener('click',()=>{rows.forEach(r=>$('output',r).value='0');updateSim()});updateSim();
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
 let w=0,h=0,points=[],raf=0,lastPaint=0,lastInput=0,lastPointer=0,tx=0,ty=0,alpha=0,heading=-.24,speed=0,headRoll=1,compact=false,unit=1,lastOpacity=-1;
 const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
 const mix=(a,b,k)=>a+(b-a)*k;
 const TAU=Math.PI*2;
 function angleDelta(a,b){return Math.atan2(Math.sin(a-b),Math.cos(a-b))}
 function resize(){
  if(!ctx)return;
  const oldW=w,oldH=h;
  w=innerWidth;h=innerHeight;compact=matchMedia('(pointer:coarse)').matches||w<=760;
  const dpr=Math.min(devicePixelRatio||1,compact?1:1.25);
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  unit=compact?clamp(w/500,.66,.9):clamp(w/1200,.85,1.24);
  const count=compact?31:45,gap=10*unit;
  if(!points.length||Math.abs(w-oldW)>120||points.length!==count){
   tx=w*.77;ty=h*.36;heading=-.24;speed=0;headRoll=1;
   points=Array.from({length:count},(_,i)=>({x:tx-i*gap*Math.cos(heading),y:ty-i*gap*Math.sin(heading)+Math.sin(i*.16)*24*unit}));
  }else{
   // Mobile browser chrome changes viewport height while scrolling. Keep the spine.
   tx=clamp(tx,40,w-40);ty=clamp(ty,40,h-40);
   if(oldH!==h){const shift=clamp(points[0].y,40,h-40)-points[0].y;points.forEach(p=>p.y+=shift)}
  }
  if(!paused&&alpha>0)render(performance.now());
 }
 function clear(){if(raf)cancelAnimationFrame(raf);raf=0;alpha=0;lastPaint=0;lastOpacity=-1;ctx?.clearRect(0,0,w,h);canvas.style.setProperty('--dragon-alpha','0')}
 function start(){if(!ctx||paused||reduced.matches||document.hidden||dialog.open)return;if(!raf){lastPaint=0;raf=requestAnimationFrame(frame)}}
 function widthAt(i){
  const t=i/(points.length-1);
  // A narrow neck expands into the shoulders; the sprite overlaps its leading edge.
  return unit*(2.1+12.8*Math.pow(1-t,.72)+3*Math.sin(t*Math.PI)-5.5*Math.exp(-i*.33));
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
  ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(t.y,t.x));ctx.scale(unit,side*unit);
  ctx.translate(0,r/unit*.65);
  // One continuous silhouette joins the folded leg, palm and three splayed toes.
  const jade=ctx.createLinearGradient(-20,5,14,48);
  jade.addColorStop(0,'#69876a');jade.addColorStop(.48,'#3c634f');jade.addColorStop(1,'#244639');
  ctx.beginPath();ctx.moveTo(8,-3);
  ctx.bezierCurveTo(5,7,-5,11,-10,17);
  ctx.bezierCurveTo(-14,21,-13,25,-8,28);
  ctx.lineTo(2,33);ctx.quadraticCurveTo(9,30,14,34);
  ctx.bezierCurveTo(22,34,28,37,27,43);
  ctx.lineTo(23,47);ctx.quadraticCurveTo(24,40,14,40);
  ctx.lineTo(10,40);ctx.quadraticCurveTo(16,48,11,54);
  ctx.lineTo(6,56);ctx.quadraticCurveTo(10,50,5,45);
  ctx.lineTo(2,42);ctx.quadraticCurveTo(-4,49,-11,49);
  ctx.lineTo(-17,46);ctx.quadraticCurveTo(-8,47,-5,40);
  ctx.lineTo(-7,37);ctx.quadraticCurveTo(-14,34,-17,39);
  ctx.lineTo(-19,43);ctx.quadraticCurveTo(-22,35,-15,32);
  ctx.bezierCurveTo(-24,27,-23,18,-18,12);
  ctx.quadraticCurveTo(-11,3,-7,-3);ctx.closePath();
  ctx.fillStyle=jade;ctx.fill();ctx.strokeStyle='#d4b170';ctx.lineWidth=1.15;ctx.stroke();
  // Swept, pointed talons with a broad base seated in each toe.
  ctx.fillStyle='#f1d69a';ctx.strokeStyle='#c4a161';ctx.lineWidth=.65;
  for(const claw of [
   [23,40,29,43,23,48,24,44,21,43],
   [10,50,14,54,6,58,9,54,7,51],
   [-10,45,-12,50,-19,45,-14,47,-12,43],
   [-18,37,-22,40,-19,45,-18,41,-16,40]
  ]){
   const [x,y,cx,cy,tx,ty,bx,by,ex,ey]=claw;
   ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(cx,cy,tx,ty);
   ctx.quadraticCurveTo(bx,by,ex,ey);ctx.closePath();ctx.fill();ctx.stroke();
  }
  // Short creases define the knuckles without dividing the palm.
  ctx.strokeStyle='#bfa26b';ctx.lineWidth=.75;ctx.beginPath();
  ctx.moveTo(-14,14);ctx.quadraticCurveTo(-9,15,-8,19);
  ctx.moveTo(-18,20);ctx.quadraticCurveTo(-13,20,-12,24);
  ctx.moveTo(-16,27);ctx.quadraticCurveTo(-13,25,-10,27);
  ctx.moveTo(-8,31);ctx.lineTo(-11,34);
  ctx.moveTo(-3,34);ctx.lineTo(-6,37);
  ctx.moveTo(1,37);ctx.quadraticCurveTo(5,35,8,37);
  ctx.moveTo(14,36);ctx.lineTo(13,39);
  ctx.moveTo(7,44);ctx.lineTo(10,43);
  ctx.moveTo(-6,43);ctx.lineTo(-8,41);
  ctx.stroke();ctx.restore();
 }
 function drawTail(){
  const i=points.length-1,p=points[i],t=tangent(i);
  ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(t.y,t.x));ctx.scale(unit,unit);
  // A swept plume continues the spine into fine, curved flame-like tips.
  const g=ctx.createLinearGradient(5,0,-74,6);
  g.addColorStop(0,'#315746');g.addColorStop(.38,'#648464');g.addColorStop(.76,'#bcaa6e');g.addColorStop(1,'#f4d797');
  ctx.beginPath();ctx.moveTo(5,0);
  ctx.bezierCurveTo(-9,-2,-16,-13,-36,-18);
  ctx.quadraticCurveTo(-32,-12,-27,-9);
  ctx.quadraticCurveTo(-43,-17,-58,-12);
  ctx.quadraticCurveTo(-48,-10,-46,-6);
  ctx.quadraticCurveTo(-63,-6,-77,3);
  ctx.quadraticCurveTo(-59,0,-49,5);
  ctx.quadraticCurveTo(-54,10,-65,15);
  ctx.quadraticCurveTo(-47,18,-33,10);
  ctx.quadraticCurveTo(-36,17,-43,22);
  ctx.bezierCurveTo(-19,18,-15,7,5,0);ctx.closePath();
  ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#d9bb7b';ctx.lineWidth=.95;ctx.stroke();
  ctx.strokeStyle='#f4dba2';ctx.lineWidth=.7;ctx.beginPath();
  ctx.moveTo(0,0);ctx.bezierCurveTo(-22,-1,-37,-3,-67,3);
  ctx.moveTo(-10,0);ctx.quadraticCurveTo(-21,-8,-30,-13);
  ctx.moveTo(-19,-2);ctx.quadraticCurveTo(-33,-10,-49,-11);
  ctx.moveTo(-15,2);ctx.quadraticCurveTo(-25,12,-36,17);
  ctx.moveTo(-28,2);ctx.quadraticCurveTo(-41,11,-54,13);
  ctx.stroke();ctx.restore();
 }
 function drawHead(){
  const head=points[0],t=tangent(0),angle=Math.atan2(t.y,t.x);
  const size=unit*(compact?141:162);
  ctx.save();ctx.translate(head.x,head.y);ctx.rotate(angle);ctx.scale(1,Math.sign(headRoll||1)*Math.max(.15,Math.abs(headRoll)));
  if(headArt.complete&&headArt.naturalWidth){
   const sw=size,sh=size*headArt.naturalHeight/headArt.naturalWidth;
   // Art neck center (approx 128,184 of the 440x220 sprite), its axis points
   // diagonally up-right. Rotate about the neck rather than the snout.
   // The same first spine tangent drives both the neck ribbon and the sprite.
   ctx.rotate(.46);
   ctx.drawImage(headArt,-sw*(128/440),-sh*(184/220),sw,sh);
  }else{
   ctx.scale(unit,unit);ctx.fillStyle='#3c6550';ctx.strokeStyle='#edc986';ctx.lineWidth=1.5;
   ctx.beginPath();ctx.moveTo(-12,-9);ctx.quadraticCurveTo(0,-19,18,-11);ctx.lineTo(36,-4);ctx.lineTo(32,5);ctx.lineTo(14,10);ctx.quadraticCurveTo(0,17,-12,9);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.beginPath();ctx.moveTo(0,-12);ctx.quadraticCurveTo(-1,-25,-15,-29);ctx.moveTo(9,-14);ctx.quadraticCurveTo(10,-26,-1,-31);ctx.moveTo(32,-2);ctx.quadraticCurveTo(47,-15,55,-6);ctx.moveTo(32,3);ctx.quadraticCurveTo(47,14,55,8);ctx.stroke();
   ctx.fillStyle='#fbe6ac';ctx.beginPath();ctx.arc(15,-5,2.5,0,TAU);ctx.fill();
  }
  ctx.restore();
 }
 function render(now){
  ctx.clearRect(0,0,w,h);ctx.globalAlpha=1;
  // Apply fading once to the entire composited dragon, not its overlapping parts.
  if(Math.abs(alpha-lastOpacity)>.018){canvas.style.setProperty('--dragon-alpha',alpha.toFixed(2));lastOpacity=alpha}
  ctx.lineJoin='round';ctx.lineCap='round';
  const left=[],right=[],normals=[],rolls=[];
  for(let i=0;i<points.length;i++){
   const p=points[i],t=tangent(i),r=widthAt(i);normals.push(t);rolls.push(i===0?headRoll:clamp(t.x/.48,-1,1));
   left.push({x:p.x+t.nx*r,y:p.y+t.ny*r});right.push({x:p.x-t.nx*r,y:p.y-t.ny*r});
  }
  // Extend the neck under the opaque art, creating a seamless overlap.
  const neck=points[0],nt=normals[0],nr=widthAt(0);
  const neckLeft={x:neck.x+nt.x*18*unit+nt.nx*nr*.20,y:neck.y+nt.y*18*unit+nt.ny*nr*.20};
  const neckRight={x:neck.x+nt.x*18*unit-nt.nx*nr*.20,y:neck.y+nt.y*18*unit-nt.ny*nr*.20};
  // Limb and tail behind the long, tapered ribbon.
  drawTail();drawFoot(Math.floor(points.length*.23),1);drawFoot(Math.floor(points.length*.42),-1);drawFoot(Math.floor(points.length*.65),1);
  // Antique gold dorsal fins follow the curvature.
  ctx.fillStyle='#bd9653';ctx.strokeStyle='#edd190';ctx.lineWidth=.7*unit;
  for(let i=3;i<points.length-3;i+=2){
   const t=normals[i],r=widthAt(i),roll=rolls[i];if(Math.abs(roll)<.18)continue;const p={x:points[i].x-t.nx*r*roll,y:points[i].y-t.ny*r*roll},tip=(r*.72+3*unit)*roll;
   ctx.beginPath();ctx.moveTo(p.x+t.x*3*unit,p.y+t.y*3*unit);
   ctx.quadraticCurveTo(p.x-t.nx*tip-t.x*7*unit,p.y-t.ny*tip-t.y*7*unit,p.x-t.x*11*unit,p.y-t.y*11*unit);ctx.closePath();ctx.fill();ctx.stroke();
  }
  // Jade body with warm gold rim and softer belly.
  const head=points[0],tail=points[points.length-1],g=ctx.createLinearGradient(head.x,head.y,tail.x,tail.y);
  g.addColorStop(0,'#25493b');g.addColorStop(.33,'#52755b');g.addColorStop(.68,'#315746');g.addColorStop(1,'#9a9058');
  ribbon([neckLeft,...left],[neckRight,...right]);ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#9a703e';ctx.lineWidth=2.4*unit;ctx.stroke();ctx.strokeStyle='#e0be76';ctx.lineWidth=.9*unit;ctx.stroke();
  const bellyOuter=points.map((p,i)=>({x:p.x+normals[i].nx*widthAt(i)*rolls[i],y:p.y+normals[i].ny*widthAt(i)*rolls[i]}));
  const bellyInner=points.map((p,i)=>({x:p.x+normals[i].nx*widthAt(i)*rolls[i]*.42,y:p.y+normals[i].ny*widthAt(i)*rolls[i]*.42}));
  ribbon(bellyOuter,bellyInner);ctx.fillStyle='#c4a66c';ctx.fill();ctx.strokeStyle='#d9be87';ctx.lineWidth=.6*unit;ctx.stroke();
  // Small interlocking scale motifs; no expensive shadows or filters per frame.
  ctx.strokeStyle='#e0bf79';ctx.lineWidth=.65*unit;ctx.beginPath();
  for(let i=2;i<points.length-3;i++){
   const p=points[i],t=normals[i],r=widthAt(i),d=4.5*unit;
   for(let band of [-.48,.02]){
    const bx=p.x+t.nx*r*band*rolls[i],by=p.y+t.ny*r*band*rolls[i];
    ctx.moveTo(bx+t.nx*r*.25+t.x*d,by+t.ny*r*.25+t.y*d);
    ctx.quadraticCurveTo(bx-t.x*d*1.7,by-t.y*d*1.7,bx-t.nx*r*.25+t.x*d,by-t.ny*r*.25+t.y*d);
   }
   const a=bellyInner[i],b=bellyOuter[i];
   ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo((a.x+b.x)/2-t.x*3*unit,(a.y+b.y)/2-t.y*3*unit,b.x,b.y);
  }ctx.stroke();
  ctx.beginPath();smoothLine(points.map((p,i)=>({x:p.x-normals[i].nx*widthAt(i)*rolls[i]*.77,y:p.y-normals[i].ny*widthAt(i)*rolls[i]*.77})));ctx.strokeStyle='#e9d099';ctx.lineWidth=1.2*unit;ctx.stroke();
  // A sparse trail of gilded motes, integrated in the same canvas.
  ctx.fillStyle='#e9c47c';
  for(let i=4;i<points.length;i+=7){const p=points[i],t=normals[i],phase=now*.0014+i*.7;const a=(Math.sin(phase)+1)*.5;ctx.globalAlpha=.22+a*.36;ctx.beginPath();ctx.arc(p.x-t.nx*(widthAt(i)+10*unit),p.y-t.ny*(widthAt(i)+10*unit),1.1*unit+a*.8*unit,0,TAU);ctx.fill()}
  ctx.globalAlpha=1;drawHead();ctx.globalAlpha=1;
 }
 function frame(now){
  raf=0;
  if(paused||reduced.matches||document.hidden||dialog.open){clear();return}
  if(lastPaint&&now-lastPaint<(compact?50:32)){raf=requestAnimationFrame(frame);return}
  const dt=lastPaint?Math.min(65,now-lastPaint):33;lastPaint=now;
  const sec=dt/1000,head=points[0],dx=tx-head.x,dy=ty-head.y,distance=Math.hypot(dx,dy);
  const idle=now-lastInput,settled=(distance<6&&idle>1400)||idle>8200;
  const goal=settled?.67:1;
  alpha=mix(alpha,goal,1-Math.exp(-sec*4));
  // The head moves at a bounded speed, with acceleration and limited steering.
  // Every joint is exactly one gap behind the previous one: no stretching/collapse.
  const desired=Math.atan2(dy,dx),delta=angleDelta(desired,heading);
  if(distance>5&&!settled)heading+=clamp(delta,-1.65*sec,1.65*sec);
  const targetSpeed=settled?0:Math.min((compact?88:132)*unit,Math.max(0,distance-4)*1.1)*Math.max(0,Math.cos(delta));
  speed=mix(speed,targetSpeed,1-Math.exp(-sec*2.8));
  const travel=Math.min(distance,speed*sec);head.x+=Math.cos(heading)*travel;head.y+=Math.sin(heading)*travel;
  headRoll=mix(headRoll,clamp(Math.cos(heading)/.48,-1,1),1-Math.exp(-sec*7));
  const gap=10*unit;
  let spineAngle=heading+Math.PI;
  for(let i=1;i<points.length;i++){
   const p=points[i],prev=points[i-1];
   let a=i===1?spineAngle:Math.atan2(p.y-prev.y,p.x-prev.x);
   // Gradual curvature is shared across the spine, even on a sharp pointer turn.
   const bend=i<4?.13:.24;
   let change=clamp(angleDelta(a,spineAngle),-bend,bend);
   if(i>3&&!settled)change+=Math.sin(i*.24-now*.0014)*.014;
   spineAngle+=change;
   p.x=prev.x+Math.cos(spineAngle)*gap;p.y=prev.y+Math.sin(spineAngle)*gap;
  }
  render(now);
  if(settled&&Math.abs(alpha-goal)<.012&&speed<1){alpha=goal;render(now);return}
  raf=requestAnimationFrame(frame);
 }
 function aim(x,y){
  if(paused||reduced.matches||dialog.open)return;
  const edge=compact?42:85;
  tx=clamp(x,edge,w-edge);ty=clamp(y,edge,h-edge);lastInput=performance.now();start();
 }
 addEventListener('pointermove',e=>{lastPointer=performance.now();aim(e.clientX+(e.pointerType==='touch'?38:32),e.clientY-28)},{passive:true});
 addEventListener('scroll',()=>{if(!paused&&!dialog.open&&performance.now()-lastPointer>650)aim(w*(.72+Math.sin(scrollY*.0007)*.10),h*(.38+Math.sin(scrollY*.001)*.13))},{passive:true});
 let resizeTimer;addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{resize();if(!paused)aim(w*.78,h*.32)},180)},{passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();else if(!paused)aim(w*.77,h*.36)});
 function syncMotion(){root.classList.toggle('motion-paused',paused);motion.setAttribute('aria-pressed',String(paused));motion.textContent=paused?'▶':'Ⅱ';motion.setAttribute('aria-label',paused?'Bật hiệu ứng nền':'Tạm dừng hiệu ứng nền');if(paused){clear();stopDecorations()}}
 motion.addEventListener('click',()=>{paused=!paused;syncMotion();if(!paused)aim(w*.78,h*.3)});
 reduced.addEventListener?.('change',()=>{paused=reduced.matches;syncMotion();if(!paused)aim(w*.78,h*.3)});
 resize();syncMotion();if(!paused)aim(w*.77,h*.36);
})();
