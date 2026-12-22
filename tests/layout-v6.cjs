const {chromium,webkit}=require('playwright');
const {spawn}=require('node:child_process');
const assert=require('node:assert/strict');
const server=spawn('python3',['-m','http.server','8123','--bind','127.0.0.1'],{stdio:'ignore'});
const url='http://127.0.0.1:8123/';
(async()=>{
 try{
 await new Promise(r=>setTimeout(r,900));
 for(const engine of [chromium,webkit]){
 const browser=await engine.launch({headless:true});
 try{for(const width of [320,390,768,1024,1440,1920]){
 const touch=width<=768,ctx=await browser.newContext({viewport:{width,height:touch?844:900},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
 try{
 const p=await ctx.newPage(),errors=[],bad=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.url().startsWith(url)&&r.status()>=400)bad.push(r.url())});
 await p.route('https://www.gstatic.com/**',route=>route.abort()); await p.route('https://docs.google.com/forms/**',route=>route.fulfill({contentType:'text/html',body:'<p>Form fixture</p>'}));
 await p.goto(url+'#gioi-thieu',{waitUntil:'domcontentloaded'}); await p.evaluate(()=>document.fonts.ready);
 await p.waitForFunction(()=>document.querySelector('#gioi-thieu').matches('.hero')&&scrollY<5);assert.equal(await p.locator('#main-nav a').first().getAttribute('href'),'#the-gioi');
 const frames=await p.evaluate(()=>[...document.querySelectorAll('.tile')].map(tile=>{const s=getComputedStyle(tile),orn=getComputedStyle(tile,'::before');const r=tile.getBoundingClientRect(),copy=tile.querySelector('.tile-copy').getBoundingClientRect();return{radius:parseFloat(s.borderTopLeftRadius),ornament:orn.backgroundImage!=='none',pointer:orn.pointerEvents,copyInside:copy.left>=r.left-1&&copy.right<=r.right+1&&copy.bottom<=r.bottom+1}}));assert.equal(frames.length,19);assert(frames.every(f=>f.radius>=15&&f.ornament&&f.pointer==='none'&&f.copyInside),JSON.stringify(frames));
 const result=await p.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,sections:[...document.querySelectorAll('main>section')].map(s=>{const r=s.getBoundingClientRect(),w=s.querySelector(':scope>.wrap'),wr=w.getBoundingClientRect();return{id:s.id,top:r.top+scrollY,bottom:r.bottom+scrollY,wrapTop:wr.top+scrollY,wrapBottom:wr.bottom+scrollY,position:getComputedStyle(w).position}})}));
 assert(result.scroll<=result.width+1,JSON.stringify(result));for(let i=0;i<result.sections.length;i++){const s=result.sections[i];assert(s.position!=='absolute');assert(s.wrapTop>=s.top-1&&s.wrapBottom<=s.bottom+1,s.id);if(i)assert(s.top>=result.sections[i-1].bottom-1,s.id)}
 for(const s of result.sections){await p.evaluate(y=>scrollTo(0,y),s.top);await p.waitForTimeout(30)}
 const second=await p.evaluate(()=>[...document.querySelectorAll('main>section')].map(s=>Math.round(s.getBoundingClientRect().top+scrollY)));assert(second.every((v,i)=>Math.abs(v-result.sections[i].top)<3),'Layout moved while scrolling: '+JSON.stringify({width,before:result.sections.map(s=>[s.id,s.top]),after:second}));
 if(width===390||width===1440){await p.locator('.hero .fan-center').click();assert.equal(await p.locator('#modal-title').innerText(),'Nghiệp');await p.locator('.modal-close').click();await p.locator('#realm-next').click();assert.equal(await p.locator('#realm-name').innerText(),'Ngạ Quỷ');await p.locator('[data-filter=attack]').click();assert.equal(await p.locator('.main-cards .tile:visible').count(),2);await p.locator('#chance-draw').click();assert(await p.locator('#card-dialog').isVisible());await p.locator('.modal-close').click();await p.locator('#shop-plus').click();assert.equal(await p.locator('#shop-total').innerText(),'700.000đ');await p.locator('.sim-row:first-child [data-delta="1"]').click();assert.equal(await p.locator('#sim-score').innerText(),'1 / 7');await p.locator('#shop-order').click();assert(await p.locator('#shop-form-panel').isVisible());assert.match(await p.locator('#shop-iframe').getAttribute('src'),/entry.728270683=2/);await p.locator('#shop-close').click();assert(await p.locator('#shop-form-panel').isHidden());await p.locator('#feedback-open').click();assert(await p.locator('#feedback-form-panel').isVisible());await p.locator('#feedback-close').click();assert(await p.locator('#feedback-form-panel').isHidden());}
 assert.deepEqual(bad,[]);assert.deepEqual(errors,[]);console.log(engine.name(),width,'PASS')
 }finally{await ctx.close()}
 }}finally{await browser.close()}
 }
 }finally{server.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});
