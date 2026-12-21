const { chromium, webkit } = require('playwright');
const { spawn } = require('node:child_process');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const server=spawn('python3',['-m','http.server','8123','--bind','127.0.0.1'],{stdio:'ignore'});
const url='http://127.0.0.1:8123/';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const browsers=[];
async function check(browser,width,height,touch,name){
 const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:touch?2:1,isMobile:touch,hasTouch:touch,reducedMotion:'reduce'});
 try{
  const page=await context.newPage();page.setDefaultTimeout(9000);page.setDefaultNavigationTimeout(15000);
  const errors=[],bad=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.url().startsWith(url)&&r.status()>=400)bad.push(r.status()+' '+r.url())});
  await page.goto(url,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>{const i=document.querySelector('.hero-back');return i.complete&&i.naturalWidth>0});await page.evaluate(()=>document.fonts.ready);
  const data=await page.evaluate(()=>({w:innerWidth,client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,title:document.querySelector('#hero-title').getBoundingClientRect().width,source:document.querySelector('.hero-back').currentSrc,overflow:[...document.querySelectorAll('main>section>.wrap,.shop-order-card,.sim-controls,.catalog-card,.feedback-card')].filter(e=>{const b=e.getBoundingClientRect();return b.width>0&&(b.left<-1||b.right>innerWidth+1)}).map(e=>e.className)}));
  assert(data.scroll<=data.client+1,'Page overflow '+JSON.stringify(data));assert(data.title<=data.w,'Hero title clipped');assert.deepEqual(data.overflow,[]);
  assert.equal(await page.locator('.menu-toggle').isVisible(),width<=1050);
  if(width<=650)assert(data.source.includes('hero-mobile.webp'));
  fs.mkdirSync('test-results',{recursive:true});await page.screenshot({path:'test-results/'+name+'.png'});
  if(width===390){
   const click=async sel=>{const el=page.locator(sel);await el.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await el.click()};
   await click('.menu-toggle');assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'),'true');
   await click('.top .links a[href="#sau-coi"]');assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'),'false');
   await click('.realm-next');assert.equal(await page.locator('.realm-feature-title').innerText(),'Ngạ Quỷ');
   await click('.catalog-card[data-group="resource"]');assert.equal(await page.locator('#modal-title').innerText(),'Phước');
   await click('.modal-close');assert(await page.locator('#card-dialog').isHidden());
   await click('#shop-plus');assert.match(await page.locator('#shop-total').innerText(),/700[.,]000/);
   await click('.sim-row[data-type="0"] button[data-delta="1"]');assert.equal(await page.locator('.sim-row[data-type="0"] .sim-count').innerText(),'1');
  }
  assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);console.log('PASS',name,width+'x'+height,JSON.stringify(data));
 }finally{await context.close()}
}
(async()=>{
 try{
  await sleep(500);const c=await chromium.launch({headless:true});browsers.push(c);
  for(const [w,h,t,n] of [[320,640,true,'small-phone'],[390,844,true,'phone'],[430,932,true,'large-phone'],[768,1024,true,'tablet'],[1024,768,true,'landscape-tablet'],[1440,900,false,'desktop']])await check(c,w,h,t,n);
  const wk=await webkit.launch();browsers.push(wk);await check(wk,390,844,true,'webkit-phone');
 }catch(e){console.error(e);process.exitCode=1}finally{for(const b of browsers)await b.close().catch(()=>{});server.kill()}
})();
