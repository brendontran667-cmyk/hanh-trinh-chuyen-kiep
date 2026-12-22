const {chromium,webkit}=require('playwright');
const {spawn}=require('node:child_process');
const assert=require('node:assert/strict');
const server=spawn('python3',['-m','http.server','8125','--bind','127.0.0.1'],{stdio:'ignore'});
const url='http://127.0.0.1:8125/';
(async()=>{try{
 await new Promise(r=>setTimeout(r,900));
 for(const engine of process.env.LOCAL_CHROMIUM?[chromium]:[chromium,webkit]){
 const browser=await engine.launch({headless:true,...(process.env.LOCAL_CHROMIUM?{executablePath:process.env.LOCAL_CHROMIUM,args:['--no-sandbox']}: {})});
 try{for(const width of [390,1440]){
 const touch=width===390,ctx=await browser.newContext({viewport:{width,height:900},hasTouch:touch,isMobile:touch,reducedMotion:'no-preference'});
 try{
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://www.gstatic.com/**',r=>r.abort());
 await p.route('https://docs.google.com/forms/**',r=>r.fulfill({contentType:'text/html',body:'<p>Form fixture</p>'}));
 await p.goto(url,{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>document.querySelector('.hero.ambient-visible'));
 assert.equal(await p.locator('.hero .ambient-star').count(),5);
 assert.equal(await p.locator('.tap-spell').count(),1);
 const card=p.locator('.hero .fan-center');
 if(await p.evaluate(()=>matchMedia('(hover:hover) and (pointer:fine)').matches)){await card.hover();await p.waitForFunction(()=>document.querySelector('.hero .fan-center .card-glow'));}
 const tone=await card.getAttribute('data-tone');
 await card.click();await p.waitForFunction(()=>document.querySelector('.modal-art').classList.contains('cast'));
 assert.equal(await p.locator('.spell-front i').count(),10);
 assert.equal(await p.locator('.modal-art').getAttribute('data-tone'),tone);
 await p.locator('.modal-close').click();
 await p.locator('#realm-next').click();
 await p.waitForFunction(()=>document.querySelector('.tap-spell.active'));
 assert.equal(await p.locator('#realm-name').innerText(),'Ngạ Quỷ');
 const layout=await p.evaluate(()=>({overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,sections:[...document.querySelectorAll('main>section')].map(s=>{const r=s.getBoundingClientRect(),w=s.querySelector(':scope>.wrap').getBoundingClientRect();return{top:r.top,bottom:r.bottom,wt:w.top,wb:w.bottom}})}));
 assert(layout.overflow<=1,JSON.stringify(layout));layout.sections.forEach((s,i)=>{assert(s.wt>=s.top-2&&s.wb<=s.bottom+2,JSON.stringify(s));if(i)assert(s.top>=layout.sections[i-1].bottom-2,JSON.stringify(layout.sections));});
 await p.locator('.motion-toggle').click();assert.equal(await p.locator('.motion-toggle').getAttribute('aria-pressed'),'true');
 assert.equal(await p.locator('.tap-spell').getAttribute('class'),'tap-spell');
 assert.deepEqual(errors,[]);
 console.log(engine.name(),width,'motion PASS');
 }finally{await ctx.close()}
 }}finally{await browser.close()}
 }
 }finally{server.kill()}})().catch(e=>{console.error(e);process.exitCode=1});
