const { chromium, webkit } = require('playwright');
const { spawn }=require('node:child_process');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const server=spawn('python3',['-m','http.server','8123','--bind','127.0.0.1'],{stdio:'ignore'});
const url='http://127.0.0.1:8123/';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function check(browser,width,height,touch,name){
 const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:touch?2:1,isMobile:touch,hasTouch:touch,reducedMotion:'no-preference'});
 const page=await context.newPage();
 const errors=[],bad=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.url().startsWith(url)&&r.status()>=400)bad.push(r.status()+' '+r.url())});
 await page.route('https://docs.google.com/forms/**',r=>r.fulfill({status:200,contentType:'text/html',body:'<html><title>Form integration test</title><body>Form URL wiring only; no data submitted.</body></html>'}));
 await page.goto(url,{waitUntil:'load'});await page.evaluate(()=>document.fonts.ready);await sleep(850);
 const hero=await page.evaluate(()=>({scrollWidth:document.documentElement.scrollWidth,width:innerWidth,heading:document.querySelector('#hero-title').getBoundingClientRect().width,heroSource:document.querySelector('.hero-back').currentSrc,loadedImages:[...document.images].filter(i=>i.complete&&i.naturalWidth).length,canvasWidth:document.querySelector('#celestial-dragon').width}));
 assert(hero.scrollWidth<=hero.width+1,'Page horizontal overflow '+JSON.stringify(hero));
 assert(hero.heading<=hero.width,'Heading clipped');
 if(width<=650){assert(hero.heroSource.includes('hero-mobile.webp'),'Mobile art not selected');assert(await page.locator('.menu-toggle').isVisible(),'Mobile menu missing');await page.locator('.menu-toggle').click();await page.getByRole('link',{name:'Cách chơi',exact:true}).click();await sleep(900);assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'),'false');}
 if(width>650&&width<=1050){assert(await page.locator('.menu-toggle').isVisible());await page.locator('.menu-toggle').click();assert(await page.getByRole('link',{name:'Trong hộp',exact:true}).isVisible());await page.locator('.menu-toggle').click()}
 await page.locator('.realm-next').scrollIntoViewIfNeeded();await page.locator('.realm-next').click();assert.equal(await page.locator('.realm-feature-title').innerText(),'Ngạ Quỷ');
 await page.locator('.realm-next').click();assert.equal(await page.locator('.realm-feature-title').innerText(),'Súc Sanh');
 await page.locator('.catalog-card').first().scrollIntoViewIfNeeded();await page.locator('.catalog-card').first().click();await page.locator('#card-dialog[open]').waitFor();assert.equal(await page.locator('#modal-title').innerText(),'Phước');await page.locator('.modal-close').click();await page.locator('#card-dialog[open]').waitFor({state:'hidden'});
 await page.locator('.chance-draw').scrollIntoViewIfNeeded();await page.locator('.chance-draw').click();await page.locator('#card-dialog[open]').waitFor();await page.locator('.modal-close').click();await page.locator('#card-dialog[open]').waitFor({state:'hidden'});
 await page.locator('.sim-row').first().scrollIntoViewIfNeeded();await page.getByRole('button',{name:'Thêm Phước',exact:true}).click();assert.equal(await page.locator('.sim-row').first().locator('.sim-count').innerText(),'1');
 await page.locator('#shop-plus').scrollIntoViewIfNeeded();await page.locator('#shop-plus').click();assert.match((await page.locator('#shop-total').innerText()),/700[.,]000/);
 await page.locator('#shop-order-action').click();assert.equal(await page.locator('#shop-checkout').getAttribute('hidden'),null);assert.match(await page.locator('#shop-form').getAttribute('src'),/entry.728270683=2/);
 page.once('dialog',d=>d.accept());await page.locator('#shop-close').click();assert(await page.locator('#shop-checkout').isHidden());
 await page.locator('#feedback-action').scrollIntoViewIfNeeded();await page.locator('#feedback-action').click();assert.match(await page.locator('#feedback-panel iframe').getAttribute('src'),/embedded=true/);
 page.once('dialog',d=>d.accept());await page.locator('#feedback-panel button').click();
 await page.locator('.faq-item summary').first().scrollIntoViewIfNeeded();const was=await page.locator('.faq-item').first().getAttribute('open');await page.locator('.faq-item summary').first().click();await sleep(450);assert.notEqual(await page.locator('.faq-item').first().getAttribute('open'),was);
 const geometry=await page.evaluate(()=>({w:innerWidth,scroll:document.documentElement.scrollWidth,overflow:[...document.querySelectorAll('main > section > .wrap,.shop-order-card,.sim-controls,.catalog-card:not([hidden]),.feedback-card')].filter(e=>{const b=e.getBoundingClientRect();return b.width>0&&(b.left < -1||b.right > innerWidth+1)}).map(e=>e.className)}));
 assert(geometry.scroll<=geometry.w+1,'horizontal overflow at end');assert.equal(geometry.overflow.length,0,'Clipped content '+JSON.stringify(geometry.overflow));assert.equal(errors.length,0,errors.join('\n'));assert.equal(bad.length,0,bad.join('\n'));
 await page.goto(url);await sleep(1500);fs.mkdirSync('test-results',{recursive:true});await page.screenshot({path:'test-results/'+name+'-hero.png'});
 await page.locator('#dai-giac-ngo').scrollIntoViewIfNeeded();await sleep(450);await page.screenshot({path:'test-results/'+name+'-buddha.png'});
 console.log('PASS',name,JSON.stringify(hero));await context.close()
}
(async()=>{try{await sleep(500);const c=await chromium.launch({headless:true});for(const [w,h,t,n] of [[320,640,true,'small-phone'],[390,844,true,'phone'],[430,932,true,'large-phone'],[768,1024,true,'tablet'],[1440,900,false,'desktop']])await check(c,w,h,t,n);await c.close();const web=await webkit.launch();await check(web,390,844,true,'webkit-phone');await web.close()}catch(e){console.error(e);process.exitCode=1}finally{server.kill()}})();
